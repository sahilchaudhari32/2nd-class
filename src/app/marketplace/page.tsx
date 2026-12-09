"use client";

import { useState, useEffect } from "react";
import { FilterBar, type MarketplaceFilters } from "@/components/FilterBar";
import { ProductCard, type ListingItem } from "@/components/ProductCard";

export default function MarketplacePage() {
  const [filters, setFilters] = useState<MarketplaceFilters>({
    search: "",
    category: "",
    condition: "",
    type: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "newest",
  });
  const [page, setPage] = useState(1);
  const [listings, setListings] = useState<ListingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const limit = 12;

  useEffect(() => {
    let cancelled = false;

    const queryParams = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sortBy: filters.sortBy,
    });

    if (filters.search) queryParams.set("search", filters.search);
    if (filters.category) queryParams.set("category", filters.category);
    if (filters.condition) queryParams.set("condition", filters.condition);
    if (filters.type) queryParams.set("type", filters.type);
    if (filters.minPrice) queryParams.set("minPrice", filters.minPrice);
    if (filters.maxPrice) queryParams.set("maxPrice", filters.maxPrice);

    fetch(`/api/listings?${queryParams.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled) {
          setListings(data.listings || []);
          setTotal(data.total || 0);
        }
      })
      .catch((error) => {
        console.error("Failed to fetch listings:", error);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [filters, page]);

  const handleFilterChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="min-h-screen py-10 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="font-bold text-3xl text-primary mb-2">Marketplace</h1>
          <p className="text-text/70">
            Showing {listings.length} of {total} available items
          </p>
        </div>

        <FilterBar filters={filters} onChange={handleFilterChange} />

        {loading ? (
          <div className="text-center py-16 text-text/60">Loading listings...</div>
        ) : listings.length === 0 ? (
          <div className="card-base p-12 text-center">
            <p className="text-lg text-text/70 mb-2">No matching listings found.</p>
            <p className="text-sm text-text/50">Try clearing some filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-outline disabled:opacity-50"
            >
              Previous
            </button>
            <span className="text-sm text-text/70">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn-outline disabled:opacity-50"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
