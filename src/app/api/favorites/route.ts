export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ favorites: [] });
    }

    const favorites = db.getFavorites(userId);
    return NextResponse.json({ favorites });
  } catch (error) {
    console.error("Error fetching favorites:", error);
    return NextResponse.json(
      { error: "Failed to fetch favorites" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, listingId } = body;
    const listingIdNum = parseInt(listingId);

    if (!userId || !listingIdNum) {
      return NextResponse.json(
        { error: "User ID and Listing ID are required" },
        { status: 400 }
      );
    }

    // Toggle favorite
    const result = db.toggleFavorite(userId, listingIdNum);

    return NextResponse.json({
      success: true,
      action: result.action,
      favoriteId: result.favoriteId,
    });
  } catch (error: any) {
    console.error("Error toggling favorite:", error);
    return NextResponse.json(
      { error: error.message || "Failed to toggle favorite" },
      { status: 500 }
    );
  }
}
