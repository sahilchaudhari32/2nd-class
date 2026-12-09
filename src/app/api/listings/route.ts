export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth";
import { connectDB } from "@/lib/mongodb";
import { Listing } from "@/models";

export async function GET(request: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const search = searchParams.get("search")?.trim() || "";
    const category = searchParams.get("category")?.trim().toLowerCase() || "";
    const condition = searchParams.get("condition")?.trim() || "";
    const type = searchParams.get("type")?.trim() || "";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sortBy = searchParams.get("sortBy") || "newest";

    // Build MongoDB filter
    const filter: Record<string, unknown> = { status: "AVAILABLE" };

    if (category) filter.category = category;
    if (condition) filter.condition = condition;
    if (type) filter.type = type;

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (minPrice || maxPrice) {
      const priceFilter: Record<string, number> = {};
      if (minPrice && !isNaN(Number(minPrice))) priceFilter.$gte = Number(minPrice);
      if (maxPrice && !isNaN(Number(maxPrice))) priceFilter.$lte = Number(maxPrice);
      if (Object.keys(priceFilter).length > 0) {
        filter.price = priceFilter;
      }
    }

    // Build sort option
    let sort: Record<string, 1 | -1> = { createdAt: -1 };
    if (sortBy === "price-low") sort = { price: 1 };
    if (sortBy === "price-high") sort = { price: -1 };

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Listing.find(filter)
        .populate("sellerId", "name city")
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Listing.countDocuments(filter),
    ]);

    const listings = items.map((item) => {
      const seller = item.sellerId as unknown as { _id?: unknown; name?: string; city?: string } | null;
      return {
        id: item._id.toString(),
        title: item.title,
        description: item.description,
        price: item.price,
        condition: item.condition,
        type: item.type,
        status: item.status,
        location: item.location,
        category: item.category,
        sellerName: seller?.name || "Student",
        sellerCity: seller?.city || "",
        images: item.images || [],
        createdAt: item.createdAt,
      };
    });

    return NextResponse.json({
      listings,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const sellerId = (session?.user as { id?: string } | undefined)?.id;

    if (!sellerId) {
      return NextResponse.json({ error: "Please log in to create a listing" }, { status: 401 });
    }

    const body = await request.json();
    const { title, description, price, condition, type, location, category, images } = body;

    if (!title || !condition || !category) {
      return NextResponse.json(
        { error: "Title, condition, and category are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const listing = await Listing.create({
      title: String(title).trim(),
      description: description ? String(description).trim() : "",
      price: type === "FREE" ? 0 : Number(price) || 0,
      condition,
      type: type || "SALE",
      location: location ? String(location).trim() : "",
      category: String(category).trim().toLowerCase(),
      sellerId,
      images: Array.isArray(images) ? images : [],
    });

    return NextResponse.json(
      { success: true, id: listing._id.toString(), listing },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating listing:", error);
    return NextResponse.json(
      { error: "Failed to create listing" },
      { status: 500 }
    );
  }
}
