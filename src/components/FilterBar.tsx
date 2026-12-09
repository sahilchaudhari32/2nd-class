"use client";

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
    <div className="bg-card rounded-lg p-6 mb-8 border border-border/50">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-sm font-medium text-text/80 mb-1">
            Search
          </label>
          <input
            type="text"
            name="search"
            value={filters.search}
            onChange={handleChange}
            placeholder="Search items..."
            className="w-full border border-border/50 rounded p-2 focus:border-primary outline-none"
          />
        </div>

        {showCategory && (
          <div>
            <label className="block text-sm font-medium text-text/80 mb-1">
              Category
            </label>
            <select
              name="category"
              value={filters.category}
              onChange={handleChange}
              className="w-full border border-border/50 rounded p-2 bg-card focus:border-primary outline-none capitalize"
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
          <label className="block text-sm font-medium text-text/80 mb-1">
            Condition
          </label>
          <select
            name="condition"
            value={filters.condition}
            onChange={handleChange}
            className="w-full border border-border/50 rounded p-2 bg-card focus:border-primary outline-none"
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
          <label className="block text-sm font-medium text-text/80 mb-1">
            Type
          </label>
          <select
            name="type"
            value={filters.type}
            onChange={handleChange}
            className="w-full border border-border/50 rounded p-2 bg-card focus:border-primary outline-none"
          >
            <option value="">All Types</option>
            <option value="SALE">For Sale</option>
            <option value="FREE">Free</option>
            <option value="EXCHANGE">Exchange</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-text/80 mb-1">
            Min Price ($)
          </label>
          <input
            type="number"
            name="minPrice"
            value={filters.minPrice}
            onChange={handleChange}
            placeholder="0"
            min="0"
            className="w-full border border-border/50 rounded p-2 focus:border-primary outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text/80 mb-1">
            Max Price ($)
          </label>
          <input
            type="number"
            name="maxPrice"
            value={filters.maxPrice}
            onChange={handleChange}
            placeholder="Any"
            min="0"
            className="w-full border border-border/50 rounded p-2 focus:border-primary outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-text/80 mb-1">
            Sort By
          </label>
          <select
            name="sortBy"
            value={filters.sortBy}
            onChange={handleChange}
            className="w-full border border-border/50 rounded p-2 bg-card focus:border-primary outline-none"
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
