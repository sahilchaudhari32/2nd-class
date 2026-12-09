"use client";

import { use, useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { ProductCard, type ListingItem } from "@/components/ProductCard";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { category } = use(params);
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const fetchCategoryListings = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({ limit: "12" });
      if (search) queryParams.set("search", search);
      if (minPrice) queryParams.set("minPrice", minPrice);
      if (maxPrice) queryParams.set("maxPrice", maxPrice);

      const response = await fetch(`/api/categories/${category}?${queryParams.toString()}`);
      const data = await response.json();
      setListings(data.listings || []);
    } catch (error) {
      console.error("Failed to fetch category listings:", error);
    } finally {
      setLoading(false);
    }
  }, [category, search, minPrice, maxPrice]);

  useEffect(() => {
    fetchCategoryListings();
  }, [fetchCategoryListings]);

  const title = category.charAt(0).toUpperCase() + category.slice(1);

  return (
    <div className="min-h-screen py-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link href="/marketplace" className="text-sm text-secondary hover:underline mb-2 inline-block">
            ← Back to Marketplace
          </Link>
          <h1 className="font-bold text-3xl sm:text-4xl text-primary mb-2">
            {title}
          </h1>
          <p className="text-text/70">
            Browse all {title.toLowerCase()} available for sale, exchange, or free.
          </p>
        </div>

        {/* Search & Price Filters */}
        <div className="bg-card rounded-lg p-5 mb-8 border border-border/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search in ${title}...`}
              className="border border-border/50 rounded p-2 sm:col-span-2 focus:border-primary outline-none"
            />
            <input
              type="number"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              placeholder="Min price ($)"
              min="0"
              className="border border-border/50 rounded p-2 focus:border-primary outline-none"
            />
            <input
              type="number"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="Max price ($)"
              min="0"
              className="border border-border/50 rounded p-2 focus:border-primary outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-16 text-text/60">Loading {title.toLowerCase()}...</div>
        ) : listings.length === 0 ? (
          <div className="card-base p-16 text-center">
            <p className="text-text/70 text-lg mb-2">No listings found in {title}.</p>
            <p className="text-text/50 text-sm">Check back later or adjust your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
