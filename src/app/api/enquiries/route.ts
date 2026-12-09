export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/auth";
import { connectDB } from "@/lib/mongodb";
import { Enquiry, User } from "@/models";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const listingId = searchParams.get("listingId");

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json({ enquiries: [] });
    }

    await connectDB();

    const items = await Enquiry.find({ listingId })
      .populate("buyerId", "name email")
      .sort({ createdAt: -1 })
      .lean();

    const enquiries = items.map((item) => {
      const buyer = item.buyerId as unknown as { name?: string; email?: string } | null;
      return {
        id: item._id.toString(),
        listingId: item.listingId.toString(),
        buyerName: buyer?.name || "Student",
        message: item.message,
        offerPrice: item.offerPrice,
        status: item.status,
        createdAt: item.createdAt,
      };
    });

    return NextResponse.json({ enquiries });
  } catch (error) {
    console.error("Error fetching enquiries:", error);
    return NextResponse.json(
      { error: "Failed to fetch enquiries" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { listingId, message, offerPrice } = body;

    if (!listingId || !mongoose.Types.ObjectId.isValid(listingId)) {
      return NextResponse.json(
        { error: "Valid listing ID is required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Resolve buyer from NextAuth session
    let buyerId = (session?.user as { id?: string } | undefined)?.id;
    if (!buyerId && session?.user?.email) {
      const user = await User.findOne({ email: session.user.email }).lean();
      buyerId = user?._id.toString();
    }

    if (!buyerId || !mongoose.Types.ObjectId.isValid(buyerId)) {
      return NextResponse.json(
        { error: "Please log in to send an enquiry" },
        { status: 401 }
      );
    }

    const enquiry = await Enquiry.create({
      listingId,
      buyerId,
      message: message ? String(message).trim() : "",
      offerPrice: offerPrice !== undefined && offerPrice !== "" ? Number(offerPrice) : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        enquiryId: enquiry._id.toString(),
        message: "Enquiry sent successfully",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating enquiry:", error);
    return NextResponse.json(
      { error: "Failed to create enquiry" },
      { status: 500 }
    );
  }
}
