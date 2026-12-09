import Image from "next/image";
import CategoryCard from "@/components/category-card";

export default function Home() {
  return (
    <main className="flex flex-col flex-1 items-center justify-center py-24 px-6">
      <div className="w-full max-w-5xl text-center">
        <Image
          src="/window.svg"
          alt="2nd-class logo"
          width={80}
          height={80}
          className="mb-8 dark:invert"
          priority
        />

        <h1 className="font-bold text-4xl sm:text-5xl text-primary mb-4">
          Give Your Things a Second Chance
        </h1>

        <p className="text-text/70 text-lg sm:text-xl mb-12 max-w-2xl mx-auto">
          A student-driven marketplace to buy, sell, give away, or exchange second-hand
          items within your college community. Find great deals, clear space, and meet
          fellow students locally.
        </p>
      </div>

      {/* Categories Section */}
      <div className="w-full max-w-6xl grid grid-cols-2 gap-6 md:grid-cols-4 py-12 bg-card">
        <CategoryCard
          icon="/book.svg"
          title="Books"
          count="850"
          href="/categories/books"
          description="Textbooks, novels, and study materials"
        />
        <CategoryCard
          icon="/electronics.svg"
          title="Electronics"
          count="320"
          href="/categories/electronics"
          description="Phones, laptops, and gadgets"
        />
        <CategoryCard
          icon="/furniture.svg"
          title="Furniture"
          count="180"
          href="/categories/furniture"
          description="Chairs, tables, and dorm essentials"
        />
        <CategoryCard
          icon="/stationery.svg"
          title="Stationery"
          count="450"
          href="/categories/stationery"
          description="Pens, notebooks, and supplies"
        />
        <CategoryCard
          icon="/appliances.svg"
          title="Appliances"
          count="120"
          href="/categories/appliances"
          description="Small appliances and kitchen items"
        />
        <CategoryCard
          icon="/clothing.svg"
          title="Clothing"
          count="260"
          href="/categories/clothing"
          description="Coats, shoes, and accessories"
        />
        <CategoryCard
          icon="/sports.svg"
          title="Sports"
          count="150"
          href="/categories/sports"
          description="Equipment and gear for every game"
        />
        <CategoryCard
          icon="/other.svg"
          title="Other"
          count="530"
          href="/categories/other"
          description="Miscellaneous items"
        />
      </div>

      {/* Featured section */}
      <div className="w-full max-w-6xl mt-12">
        <h2 className="font-bold text-3xl text-primary mb-6">Recent Listings</h2>
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3">
          {/* Sample listings - will be populated by API */}
          <div className="bg-card rounded-lg p-6 hover:shadow-md transition-shadow">
            <Image
              src="/file.svg"
              alt="Sample item"
              width={200}
              height={150}
              className="object-cover rounded mb-4 h-48"
            />
            <div>
              <h3 className="font-medium text-primary mb-1">Used Physics Textbook</h3>
              <p className="text-text/60 text-sm">$15.00</p>
            </div>
          </div>
          <div className="bg-card rounded-lg p-6 hover:shadow-md transition-shadow">
            <Image
              src="/file.svg"
              alt="Sample item"
              width={200}
              height={150}
              className="object-cover rounded mb-4 h-48"
            />
            <div>
              <h3 className="font-medium text-primary mb-1">Bluetooth Headphones</h3>
              <p className="text-text/60 text-sm">$25.00</p>
            </div>
          </div>
          <div className="bg-card rounded-lg p-6 hover:shadow-md transition-shadow">
            <Image
              src="/file.svg"
              alt="Sample item"
              width={200}
              height={150}
              className="object-cover rounded mb-4 h-48"
            />
            <div>
              <h3 className="font-medium text-primary mb-1">Cycling Bike</h3>
              <p className="text-text/60 text-sm">$45.00</p>
            </div>
          </div>
        </div>
      </div>

      {/* Free items section */}
      <div className="w-full max-w-6xl mt-12 py-8 bg-primary/5 text-primary">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-bold text-2xl mb-4">Free Items</h2>
          <p className="text-text/70 mb-6">
            Everyone deserves a second chance. Give your items away for free.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <svg
                className="h-6 w-6 text-primary"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M10 20v-6h4v6h5v-8h3L12 3L2 12h3v8H10z" />
              </svg>
              <span className="text-text/80">Old Monitor</span>
            </div>
            <div className="flex items-center gap-3">
              <svg
                className="h-6 w-6 text-primary"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M10 20v-6h4v6h5v-8h3L12 3L2 12h3v8H10z" />
              </svg>
              <span className="text-text/80">Books Collection</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

interface CategoryCardProps {
  icon: string;
  title: string;
  count: string;
  href: string;
  description: string;
}