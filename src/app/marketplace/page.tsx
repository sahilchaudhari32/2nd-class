"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export default function MarketplacePage() {
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    condition: "",
    type: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest" as "newest" | "price-low" | "price-high",
    page: 1,
    limit: 10,
  });

  const [listings, setListings] = useState<any[]>([]);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchListings();
  }, [filters]);

  const fetchListings = async () => {
    try {
      const queryParams = new URLSearchParams({
        page: filters.page.toString(),
        limit: filters.limit.toString(),
        search: filters.search,
        condition: filters.condition,
        type: filters.type,
        sortBy: filters.sortBy,
      });

      if (filters.category) queryParams.set("category", filters.category);
      if (filters.minPrice) queryParams.set("minPrice", filters.minPrice);
      if (filters.maxPrice) queryParams.set("maxPrice", filters.maxPrice);

      const response = await fetch(`/api/listings?${queryParams.toString()}`);
      const data = await response.json();
      setListings(data.listings || []);
      setTotal(data.total || 0);
    } catch (error) {
      console.error("Failed to fetch listings:", error);
    }
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters({ ...filters, [name]: value, page: 1 });
  };

  return (
    <div className="min-h-screen p-4">
      <div className="max-w-7xl mx-auto">
        
        {/* Search and Filters Bar */}
        <div className="bg-card rounded-lg p-6 mb-8 border border-border/50">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            
            {/* Search Bar */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Search</label>
              <input
                type="text"
                value={filters.search}
                onChange={handleFilterChange}
                name="search"
                placeholder="Search items, titles..."
                className="w-full border border-border/50 rounded p-2 focus:border-primary transition-colors"
                aria-label="Search items"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Category</label>
              <select
                value={filters.category || ""}
                onChange={handleFilterChange}
                name="category"
                className="w-full border border-border/50 rounded p-2 focus:border-primary transition-colors bg-card"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                <option value="1">Books</option>
                <option value="2">Electronics</option>
                <option value="3">Furniture</option>
                <option value="4">Stationery</option>
                <option value="5">Appliances</option>
                <option value="6">Clothing</option>
                <option value="7">Sports</option>
                <option value="8">Other</option>
              </select>
            </div>

            {/* Condition Filter */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Condition</label>
              <select
                value={filters.condition || ""}
                onChange={handleFilterChange}
                name="condition"
                className="w-full border border-border/50 rounded p-2 focus:border-primary transition-colors bg-card"
                aria-label="Filter by condition"
              >
                <option value="">All Conditions</option>
                <option value="BRAND_NEW">Brand New</option>
                <option value="LIKE_NEW">Like New</option>
                <option value="GOOD">Good</option>
                <option value="FAIR">Fair</option>
                <option value="NEEDS_REPAIR">Needs Repair</option>
              </select>
            </div>

            {/* Type Filter */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Type</label>
              <select
                value={filters.type || ""}
                onChange={handleFilterChange}
                name="type"
                className="w-full border border-border/50 rounded p-2 focus:border-primary transition-colors bg-card"
                aria-label="Filter by listing type"
              >
                <option value="">All Types</option>
                <option value="SALE">For Sale</option>
                <option value="FREE">Free</option>
                <option value="EXCHANGE">Exchange</option>
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Price Range</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  value={filters.minPrice || ""}
                  onChange={handleFilterChange}
                  name="minPrice"
                  placeholder="Min"
                  className="border border-border/50 rounded p-2 flex-1 focus:border-primary transition-colors w-full"
                />
                <input
                  type="number"
                  value={filters.maxPrice || ""}
                  onChange={handleFilterChange}
                  name="maxPrice"
                  placeholder="Max"
                  className="border border-border/50 rounded p-2 flex-1 focus:border-primary transition-colors w-full"
                />
              </div>
            </div>

            {/* Sort By */}
            <div>
              <label className="text-sm font-medium text-text/80 mb-1">Sort</label>
              <select
                value={filters.sortBy}
                onChange={handleFilterChange}
                name="sortBy"
                className="w-full border border-border/50 rounded p-2 focus:border-primary transition-colors bg-card"
                aria-label="Sort by"
              >
                <option value="newest">Newest First</option>
                <option value="price-low">Price Low to High</option>
                <option value="price-high">Price High to Low</option>
              </select>
            </div>

          </div>
        </div>

        {/* Listings Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {listings.length === 0 && (
            <div className="col-span-full text-center py-12">
              <p className="text-text/60 mb-4">No listings match your filters.</p>
              <button
                onClick={() => setFilters({ ...filters, search: "", category: "", condition: "", type: "", minPrice: "", maxPrice: "", page: 1 })}
                className="mt-4 bg-primary text-white px-6 py-2 rounded hover:bg-secondary transition-colors"
              >
                Clear All Filters
              </button>
            </div>
          )}

          {listings.map((listing) => (
            <Link
              key={listing.id}
              href={`/product/${listing.id}`}
              className="bg-card rounded-lg p-5 border border-border/50 hover:shadow-md transition-shadow cursor-pointer block"
            >
              {/* Image */}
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
                  <svg
                    className="h-8 w-8 text-primary"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path d="M10 20v-6h4v6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}

              {/* Details */}
              <div>
                <h3 className="font-medium text-primary line-clamp-2">{listing.title}</h3>
                <p className="text-text/60 text-sm line-clamp-2 mb-2">{listing.description?.substring(0, 80)}{listing.description?.length > 80 ? "..." : ""}</p>
                
                {/* Price and Type */}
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
                
                {/* Location and Seller */}
                <p className="text-xs text-text/60 mt-2">
                  {listing.location || "Campus"} • {listing.sellerName || "Seller"}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        {total > filters.limit && (
          <div className="mt-8 flex justify-center">
            <button
              onClick={() => setFilters({ ...filters, page: filters.page > 1 ? filters.page - 1 : 1 })}
              className="mr-2 bg-primary text-white px-4 py-2 rounded hover:bg-secondary transition-colors"
              disabled={filters.page <= 1}
            >
              Previous
            </button>
            <button
              onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
              className="bg-primary text-white px-4 py-2 rounded hover:bg-secondary transition-colors"
              disabled={filters.page * filters.limit >= total}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
