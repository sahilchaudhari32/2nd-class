export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

interface ListingFilters {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  condition?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "newest" | "price-low" | "price-high";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const filters: ListingFilters = {
      page: parseInt(searchParams.get("page") || "1"),
      limit: parseInt(searchParams.get("limit") || "10"),
      search: searchParams.get("search") || "",
      category: searchParams.get("category") || "",
      condition: searchParams.get("condition") || "",
      type: searchParams.get("type") || "",
      minPrice: searchParams.get("minPrice") ? parseFloat(searchParams.get("minPrice")!) : undefined,
      maxPrice: searchParams.get("maxPrice") ? parseFloat(searchParams.get("maxPrice")!) : undefined,
      sortBy: (searchParams.get("sortBy") as "newest" | "price-low" | "price-high") || "newest",
    };

    // Build WHERE clause
    let whereClause = "L.status = 'AVAILABLE'";
    const params: any[] = [];

    if (filters.category) {
      whereClause += " AND L.categoryId = ?";
      params.push(Number(filters.category));
    }
    if (filters.condition) {
      whereClause += " AND L.condition = ?";
      params.push(filters.condition);
    }
    if (filters.type) {
      whereClause += " AND L.type = ?";
      params.push(filters.type);
    }
    if (filters.search) {
      whereClause += " AND (L.title LIKE ? OR L.description LIKE ?)";
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }
    if (filters.minPrice !== undefined && !isNaN(filters.minPrice)) {
      whereClause += " AND L.price >= ?";
      params.push(filters.minPrice);
    }
    if (filters.maxPrice !== undefined && !isNaN(filters.maxPrice)) {
      whereClause += " AND L.price <= ?";
      params.push(filters.maxPrice);
    }

    let orderBy = "L.createdAt DESC";
    if (filters.sortBy === "price-low") {
      orderBy = "L.price ASC";
    } else if (filters.sortBy === "price-high") {
      orderBy = "L.price DESC";
    }

    // Get total count
    const countRow = db.prepare(`SELECT COUNT(*) as count FROM Listing L WHERE ${whereClause}`).get(...params) as { count: number };
    const total = countRow?.count || 0;

    // Get listings with pagination
    const limit = filters.limit || 10;
    const offset = ((filters.page || 1) - 1) * limit;
    const listingsStmt = db.prepare(`
      SELECT L.*, U.name as sellerName, U.city as sellerCity, C.name as categoryName 
      FROM Listing L
      JOIN User U ON L.sellerId = U.id
      LEFT JOIN Category C ON L.categoryId = C.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `).all(...params, limit, offset) as any[];

    // Format the response
    const listings = listingsStmt.map((l: any) => {
      const images = db.getListingImages(l.id) as any[];
      return {
        id: l.id,
        title: l.title,
        description: l.description,
        price: l.price,
        condition: l.condition,
        type: l.type,
        status: l.status,
        location: l.location,
        sellerId: l.sellerId,
        categoryId: l.categoryId,
        sellerName: l.sellerName,
        sellerCity: l.sellerCity,
        categoryName: l.categoryName,
        images: images.map((img: any) => img.url),
      };
    });

    return NextResponse.json({ listings, total });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json(
      { error: "Failed to fetch listings" },
      { status: 500 }
    );
  }
}
