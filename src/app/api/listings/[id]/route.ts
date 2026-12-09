export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Listing } from "@/models";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid listing ID" }, { status: 400 });
    }

    await connectDB();

    const item = await Listing.findById(id)
      .populate("sellerId", "name city college")
      .lean();

    if (!item) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    const seller = item.sellerId as unknown as {
      _id?: { toString(): string };
      name?: string;
      city?: string;
      college?: string;
    } | null;

    return NextResponse.json({
      listing: {
        id: item._id.toString(),
        title: item.title,
        description: item.description,
        price: item.price,
        condition: item.condition,
        type: item.type,
        status: item.status,
        location: item.location,
        category: item.category,
        sellerId: seller?._id?.toString() || "",
        sellerName: seller?.name || "Student",
        sellerCity: seller?.city || "",
        sellerCollege: seller?.college || "",
        images: item.images || [],
        createdAt: item.createdAt,
      },
    });
  } catch (error) {
    console.error("Error fetching listing:", error);
    return NextResponse.json(
      { error: "Failed to fetch listing" },
      { status: 500 }
    );
  }
}
