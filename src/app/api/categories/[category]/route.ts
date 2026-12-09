export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ category: string }> }) {
  try {
    const { category } = await params;
    const catLower = category.toLowerCase();

    const categories = db.getCategories() as any[];
    const matchedCategory = categories.find((c: any) => c.name.toLowerCase() === catLower);

    if (!matchedCategory) {
      return NextResponse.json(
        { error: "Invalid category" },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search") || "";
    const minPrice = searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined;
    const sortBy = (searchParams.get("sortBy") as "newest" | "price-low" | "price-high") || "newest";

    const listings = db.getListings({
      categoryId: matchedCategory.id,
      page,
      limit,
      search,
      minPrice,
      maxPrice,
      sortBy,
      status: "AVAILABLE",
    }) as any[];

    const total = db.countListings({
      categoryId: matchedCategory.id,
      search,
      minPrice,
      maxPrice,
      status: "AVAILABLE",
    });

    const formattedListings = listings.map((l: any) => {
      const images = db.getListingImages(l.id) as any[];
      return {
        ...l,
        images: images.map((img: any) => img.url),
      };
    });

    return NextResponse.json({
      category: matchedCategory,
      listings: formattedListings,
      total,
    });
  } catch (error) {
    console.error("Error fetching category listings:", error);
    return NextResponse.json(
      { error: "Failed to fetch category listings" },
      { status: 500 }
    );
  }
}
