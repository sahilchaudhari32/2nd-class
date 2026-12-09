export const dynamic = "force-dynamic";

import Link from "next/link";
import CategoryCard from "@/components/category-card";
import { ProductCard, type ListingItem } from "@/components/ProductCard";
import { connectDB } from "@/lib/mongodb";
import { Listing } from "@/models";

const DEFAULT_CATEGORIES = [
  { title: "Books", slug: "books", description: "Textbooks, novels, and study materials" },
  { title: "Electronics", slug: "electronics", description: "Phones, laptops, and gadgets" },
  { title: "Furniture", slug: "furniture", description: "Chairs, tables, and dorm essentials" },
  { title: "Stationery", slug: "stationery", description: "Pens, notebooks, and supplies" },
  { title: "Appliances", slug: "appliances", description: "Small appliances and kitchen items" },
  { title: "Clothing", slug: "clothing", description: "Coats, shoes, and accessories" },
  { title: "Sports", slug: "sports", description: "Equipment and gear for every game" },
  { title: "Other", slug: "other", description: "Miscellaneous campus items" },
];

export default async function Home() {
  let recentListings: ListingItem[] = [];
  const categoryCounts = new Map<string, number>();

  try {
    await connectDB();

    const [items, counts] = await Promise.all([
      Listing.find({ status: "AVAILABLE" })
        .sort({ createdAt: -1 })
        .limit(6)
        .lean(),
      Listing.aggregate([
        { $match: { status: "AVAILABLE" } },
        { $group: { _id: "$category", count: { $sum: 1 } } },
      ]),
    ]);

    for (const row of counts) {
      if (row._id) categoryCounts.set(String(row._id).toLowerCase(), row.count);
    }

    recentListings = items.map((item) => ({
      id: item._id.toString(),
      title: item.title,
      description: item.description,
      price: item.price,
      condition: item.condition,
      type: item.type,
      status: item.status,
      location: item.location,
      category: item.category,
      images: item.images || [],
    }));
  } catch (error) {
    console.error("Failed to load home page data:", error);
  }

  return (
    <div className="flex flex-col items-center py-16 px-6">
      {/* Hero Section */}
      <section className="w-full max-w-4xl text-center mb-16 py-10 px-6 rounded-2xl bg-card border border-border/60 shadow-sm">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-secondary bg-secondary/10 px-3 py-1 rounded-full mb-4">
          Campus Second-Hand Marketplace
        </span>
        <h1 className="font-bold text-4xl sm:text-5xl text-primary mb-4 tracking-tight">
          Give Your Things a Second Chance
        </h1>
        <p className="text-text/70 text-lg sm:text-xl mb-8 max-w-2xl mx-auto">
          A student-driven marketplace to buy, sell, give away, or exchange
          second-hand items within your college community.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/marketplace" className="btn-primary">
            Browse Marketplace
          </Link>
          <Link href="/categories" className="btn-outline">
            Explore Categories
          </Link>
        </div>
      </section>

      {/* Categories Section */}
      <section className="w-full max-w-6xl mb-16">
        <h2 className="font-bold text-2xl text-primary mb-6">Categories</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {DEFAULT_CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.slug}
              title={cat.title}
              count={categoryCounts.get(cat.slug) || 0}
              href={`/categories/${cat.slug}`}
              description={cat.description}
            />
          ))}
        </div>
      </section>

      {/* Recent Listings Section */}
      <section className="w-full max-w-6xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-bold text-2xl text-primary">Recent Listings</h2>
          <Link href="/marketplace" className="text-sm text-primary hover:underline">
            View all →
          </Link>
        </div>

        {recentListings.length === 0 ? (
          <div className="card-base p-10 text-center text-text/60">
            No listings in MongoDB yet. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentListings.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
