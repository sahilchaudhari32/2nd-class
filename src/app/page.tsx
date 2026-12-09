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
    <div className="flex flex-col items-center py-12 px-6">
      {/* Hero Section */}
      <section className="w-full max-w-6xl text-center mb-16 py-14 px-8 rounded-2xl bg-gradient-to-br from-primary/5 via-card to-secondary/5 border border-border shadow-sm">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-secondary bg-secondary/10 px-3.5 py-1 rounded-full mb-4">
          Campus Second-Hand Marketplace
        </span>
        <h1 className="font-bold text-4xl sm:text-5xl text-primary mb-4 tracking-tight">
          Give Your Things a Second Chance
        </h1>
        <p className="text-muted text-lg sm:text-xl mb-8 max-w-2xl mx-auto">
          Buy, sell, give away, or exchange second-hand items within your
          college community. Simple, local, and student-friendly.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
          <Link href="/marketplace" className="btn-primary">
            Browse Marketplace
          </Link>
          <Link href="/categories" className="btn-outline">
            Explore Categories
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-6 border-t border-border/70 text-sm text-muted">
          <div>
            <strong className="text-primary block">Student Community</strong>
            Verified campus peers
          </div>
          <div>
            <strong className="text-primary block">Zero Platform Fees</strong>
            Meet and trade locally
          </div>
          <div>
            <strong className="text-primary block">Buy, Free &amp; Exchange</strong>
            Flexible listing options
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="w-full max-w-6xl mb-16">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-bold text-2xl text-primary">Categories</h2>
            <p className="text-sm text-muted">Find what you need by category</p>
          </div>
          <Link href="/categories" className="text-sm font-medium text-primary hover:underline">
            All categories →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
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
          <div>
            <h2 className="font-bold text-2xl text-primary">Recent Listings</h2>
            <p className="text-sm text-muted">Freshly added items from students</p>
          </div>
          <Link href="/marketplace" className="text-sm font-medium text-primary hover:underline">
            View all →
          </Link>
        </div>

        {recentListings.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center text-muted">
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
