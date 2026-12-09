export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const listingIdParam = searchParams.get("listingId");

    if (!listingIdParam) {
      return NextResponse.json({ enquiries: [] });
    }

    const listingId = parseInt(listingIdParam);
    const enquiries = db.getEnquiriesByListing(listingId);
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
    const body = await request.json();
    const { buyerId, message, offerPrice } = body;
    const listingId = parseInt(body.listingId);

    // Validate required fields
    if (!buyerId || !listingId) {
      return NextResponse.json(
        { error: "Buyer ID and listing ID are required" },
        { status: 400 }
      );
    }

    // Create enquiry
    const enquiryId = db.createEnquiry({
      listingId,
      buyerId,
      message,
      offerPrice: offerPrice ? parseFloat(offerPrice) : undefined,
    });

    return NextResponse.json(
      { success: true, enquiryId, message: "Enquiry sent successfully" },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating enquiry:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create enquiry" },
      { status: 500 }
    );
  }
}
