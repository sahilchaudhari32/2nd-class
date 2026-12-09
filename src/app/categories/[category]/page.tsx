"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export default function CategoryPage({ params }: CategoryPageProps) {
  const { category } = use(params);
  const [listings, setListings] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    search: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest" as "newest" | "price-low" | "price-high",
    page: 1,
    limit: 12,
  });

  useEffect(() => {
    fetchCategoryListings();
  }, [category, filters]);

  const fetchCategoryListings = async () => {
    try {
      const queryParams = new URLSearchParams({
        page: filters.page.toString(),
        limit: filters.limit.toString(),
        search: filters.search,
        sortBy: filters.sortBy,
      });

      if (filters.minPrice) queryParams.set("minPrice", filters.minPrice);
      if (filters.maxPrice) queryParams.set("maxPrice", filters.maxPrice);

      const response = await fetch(`/api/categories/${category}?${queryParams.toString()}`);
      const data = await response.json();
      setListings(data.listings || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error("Failed to fetch category listings:", error);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value, page: 1 });
  };

  const categoryNames: Record<string, string> = {
    books: "Books",
    electronics: "Electronics",
    furniture: "Furniture",
    stationery: "Stationery",
    appliances: "Appliances",
    clothing: "Clothing",
    sports: "Sports",
    other: "Other",
  };

  const title = categoryNames[category.toLowerCase()] || category;

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        
        {/* Page Header */}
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

        {/* Search and Filters */}
        <div className="bg-card rounded-lg p-5 mb-8 border border-border/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
            <input
              type="text"
              value={filters.search}
              onChange={handleFilterChange}
              name="search"
              placeholder="Search in this category..."
              className="border border-border/50 rounded p-2 sm:col-span-2 focus:border-primary transition-colors"
              aria-label="Search items"
            />
            <input
              type="number"
              value={filters.minPrice}
              onChange={handleFilterChange}
              name="minPrice"
              placeholder="Min price ($)"
              className="border border-border/50 rounded p-2 focus:border-primary transition-colors"
            />
            <input
              type="number"
              value={filters.maxPrice}
              onChange={handleFilterChange}
              name="maxPrice"
              placeholder="Max price ($)"
              className="border border-border/50 rounded p-2 focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.length === 0 && (
            <div className="col-span-full text-center py-16 bg-card rounded-lg border border-border/50">
              <p className="text-text/70 text-lg mb-2">No listings found in {title}.</p>
              <p className="text-text/50 text-sm">Check back later or try adjusting your price filters.</p>
            </div>
          )}

          {listings.map((listing) => (
            <Link
              key={listing.id}
              href={`/product/${listing.id}`}
              className="bg-card rounded-lg p-5 border border-border/50 hover:shadow-md transition-shadow cursor-pointer block"
            >
              {listing.images && listing.images.length > 0 ? (
                <div className="relative h-48 w-full mb-4 overflow-hidden rounded">
                  <Image
                    src={typeof listing.images[0] === "string" ? listing.images[0] : listing.images[0].url}
                    alt={listing.title}
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ) : (
                <div className="h-48 bg-secondary/10 rounded mb-4 flex items-center justify-center">
                  <svg className="h-8 w-8 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M10 20v-6h4v6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}

              <h3 className="font-semibold text-primary line-clamp-2">{listing.title}</h3>
              <p className="text-text/60 text-sm line-clamp-2 my-2">
                {listing.description?.substring(0, 75)}{listing.description?.length > 75 ? "..." : ""}
              </p>
              
              <div className="flex items-center gap-2 text-sm mt-2">
                {listing.type === "FREE" ? (
                  <span className="text-secondary font-semibold">Free</span>
                ) : listing.type === "EXCHANGE" ? (
                  <span className="text-accent font-semibold">Exchange</span>
                ) : (
                  <span className="text-primary font-semibold">${listing.price}</span>
                )}
                <span className="text-text/60 text-xs px-2 py-0.5 bg-gray-100 rounded">{listing.condition}</span>
              </div>
              
              <p className="text-xs text-text/60 mt-2">
                {listing.location || "Campus"} • {listing.sellerName || "Seller"}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
