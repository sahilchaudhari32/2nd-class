export const dynamic = "force-dynamic";

import CategoryCard from "@/components/category-card";
import { connectDB } from "@/lib/mongodb";
import { Listing } from "@/models";

const CATEGORIES = [
  { title: "Books", slug: "books", description: "Textbooks, novels, and study materials" },
  { title: "Electronics", slug: "electronics", description: "Phones, laptops, and gadgets" },
  { title: "Furniture", slug: "furniture", description: "Chairs, tables, and dorm essentials" },
  { title: "Stationery", slug: "stationery", description: "Pens, notebooks, and supplies" },
  { title: "Appliances", slug: "appliances", description: "Mini fridges, kettles, and microwaves" },
  { title: "Clothing", slug: "clothing", description: "Jackets, campus merch, and everyday wear" },
  { title: "Sports", slug: "sports", description: "Cycles, gym gear, and sports equipment" },
  { title: "Other", slug: "other", description: "Everything else for campus life" },
];

export default async function CategoriesPage() {
  const countMap = new Map<string, number>();

  try {
    await connectDB();
    const counts = await Listing.aggregate([
      { $match: { status: "AVAILABLE" } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]);
    for (const row of counts) {
      if (row._id) countMap.set(String(row._id).toLowerCase(), row.count);
    }
  } catch (error) {
    console.error("Failed to load category counts:", error);
  }

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="font-bold text-4xl text-primary mb-3">
            Browse Categories
          </h1>
          <p className="text-text/70 text-lg max-w-xl mx-auto">
            Find items by category or check out what your campus peers are offering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <CategoryCard
              key={cat.slug}
              title={cat.title}
              count={countMap.get(cat.slug) || 0}
              href={`/categories/${cat.slug}`}
              description={cat.description}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
