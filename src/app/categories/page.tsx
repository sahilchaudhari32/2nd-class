import CategoryCard from "@/components/category-card";
import Link from "next/link";

export default function CategoriesPage() {
  const categories = [
    {
      title: "Books",
      count: "850",
      href: "/categories/books",
      description: "Textbooks, novels, and study materials",
      icon: "/book.svg",
    },
    {
      title: "Electronics",
      count: "320",
      href: "/categories/electronics",
      description: "Phones, laptops, and gadgets",
      icon: "/electronics.svg",
    },
    {
      title: "Furniture",
      count: "180",
      href: "/categories/furniture",
      description: "Chairs, tables, and dorm essentials",
      icon: "/furniture.svg",
    },
    {
      title: "Stationery",
      count: "450",
      href: "/categories/stationery",
      description: "Pens, notebooks, and supplies",
      icon: "/stationery.svg",
    },
    {
      title: "Appliances",
      count: "120",
      href: "/categories/appliances",
      description: "Mini fridges, kettles, and microwaves",
      icon: "/window.svg",
    },
    {
      title: "Clothing",
      count: "290",
      href: "/categories/clothing",
      description: "Jackets, campus merch, and everyday wear",
      icon: "/globe.svg",
    },
    {
      title: "Sports",
      count: "95",
      href: "/categories/sports",
      description: "Cycles, gym gear, and sports equipment",
      icon: "/file.svg",
    },
    {
      title: "Other",
      count: "210",
      href: "/categories/other",
      description: "Everything else for campus life",
      icon: "/window.svg",
    },
  ];

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="font-bold text-4xl text-primary mb-3">Browse Categories</h1>
          <p className="text-text/70 text-lg max-w-xl mx-auto">
            Find items by category or check out what your campus peers are offering.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
          {categories.map((c) => (
            <CategoryCard
              key={c.title}
              title={c.title}
              count={c.count}
              href={c.href}
              description={c.description}
              icon={c.icon}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
