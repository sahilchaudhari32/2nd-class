"use client";

import { SlidersHorizontal } from "lucide-react";

export interface MarketplaceFilters {
  search: string;
  category: string;
  condition: string;
  type: string;
  minPrice: string;
  maxPrice: string;
  sortBy: "newest" | "price-low" | "price-high";
}

interface FilterBarProps {
  filters: MarketplaceFilters;
  onChange: (name: string, value: string) => void;
  showCategory?: boolean;
}

const CATEGORIES = [
  "books",
  "electronics",
  "furniture",
  "stationery",
  "appliances",
  "clothing",
  "sports",
  "other",
];

export function FilterBar({
  filters,
  onChange,
  showCategory = true,
}: FilterBarProps) {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    onChange(e.target.name, e.target.value);
  };

  return (
    <div className="bg-card rounded-xl p-6 mb-8 border border-border shadow-sm">
      <div className="flex items-center gap-2 text-primary font-semibold text-sm mb-4">
        <SlidersHorizontal className="h-4 w-4" />
        <span>Filter &amp; Sort</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Search
          </label>
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search items..."
            className="input-base"
          />
        </div>

        {showCategory && (
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
              Category
            </label>
            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="input-base capitalize"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Condition
          </label>
          <select
            name="condition"
            value={filters.condition}
            onChange={handleChange}
            className="input-base"
          >
            <option value="">All Conditions</option>
            <option value="BRAND_NEW">Brand New</option>
            <option value="LIKE_NEW">Like New</option>
            <option value="GOOD">Good</option>
            <option value="FAIR">Fair</option>
            <option value="NEEDS_REPAIR">Needs Repair</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Listing Type
          </label>
          <select
            name="type"
            value={filters.type}
            onChange={handleChange}
            className="input-base"
          >
            <option value="">All Types</option>
            <option value="SALE">For Sale</option>
            <option value="FREE">Free</option>
            <option value="EXCHANGE">Exchange</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Min Price ($)
          </label>
          <input
            type="number"
            name="minPrice"
            value={filters.minPrice}
            onChange={handleChange}
            placeholder="0"
            min="0"
            className="input-base"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Max Price ($)
          </label>
          <input
            type="number"
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handleChange}
            placeholder="Any"
            min="0"
            className="input-base"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-muted mb-1.5">
            Sort By
          </label>
          <select
            name="sortBy"
            value={filters.sortBy}
            onChange={handleChange}
            className="input-base"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );
}
