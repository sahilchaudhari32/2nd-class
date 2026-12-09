export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Listing } from "@/models";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const { category } = await params;
    const categorySlug = decodeURIComponent(category).toLowerCase().trim();

    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "12", 10)));
    const search = searchParams.get("search")?.trim() || "";
    const minPrice = searchParams.get("minPrice");
    const maxPrice = searchParams.get("maxPrice");
    const sortBy = searchParams.get("sortBy") || "newest";

    const filter: Record<string, unknown> = {
      status: "AVAILABLE",
      category: categorySlug,
    };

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
      const seller = item.sellerId as unknown as { name?: string; city?: string } | null;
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
      category: categorySlug,
      listings,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching category listings:", error);
    return NextResponse.json(
      { error: "Failed to fetch category listings" },
      { status: 500 }
    );
  }
}
