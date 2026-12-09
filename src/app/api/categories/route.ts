export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Category, Listing } from "@/models";

export async function GET() {
  try {
    await connectDB();

    const [categories, counts] = await Promise.all([
      Category.find().sort({ name: 1 }).lean(),
      Listing.aggregate([
        { $match: { status: "AVAILABLE" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map<string, number>();
    for (const row of counts) {
      if (row._id) countMap.set(String(row._id).toLowerCase(), row.count);
    }

    const result = categories.map((cat) => ({
      id: cat._id.toString(),
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      count: countMap.get(cat.slug.toLowerCase()) || 0,
    }));

    return NextResponse.json({ categories: result });
  } catch (error) {
    console.error("Error fetching categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}
