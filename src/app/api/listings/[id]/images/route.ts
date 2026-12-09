export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const listingId = parseInt(id);
    const images = db.getListingImages(listingId) as any[];
    return NextResponse.json({ images: images.map((img: any) => img.url) });
  } catch (error) {
    console.error("Error fetching listing images:", error);
    return NextResponse.json({ images: [] });
  }
}
