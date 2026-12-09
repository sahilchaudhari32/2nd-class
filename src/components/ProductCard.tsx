import Link from "next/link";
import { Package } from "lucide-react";

export interface ListingItem {
  id: string;
  title: string;
  description?: string;
  price: number;
  condition: string;
  type: "SALE" | "FREE" | "EXCHANGE" | string;
  status?: string;
  location?: string;
  category?: string;
  sellerName?: string;
  sellerCity?: string;
  images?: string[];
}

export function ProductCard({ item }: { item: ListingItem }) {
  const imageUrl = item.images && item.images.length > 0 ? item.images[0] : null;

  const badgeClass =
    item.type === "FREE"
      ? "badge-free"
      : item.type === "EXCHANGE"
      ? "badge-exchange"
      : "badge-sale";

  return (
    <Link
      href={`/product/${item.id}`}
      className="card-base flex flex-col overflow-hidden group"
    >
      <div className="relative h-48 w-full bg-gray-100 flex items-center justify-center overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        ) : (
          <Package className="h-12 w-12 text-gray-400" />
        )}
        <span className={`absolute top-3 right-3 ${badgeClass}`}>
          {item.type}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-primary text-lg line-clamp-1 mb-1">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-sm text-text/70 line-clamp-2 mb-3">
              {item.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-border/50 mt-auto">
          <span className="font-bold text-primary">
            {item.type === "FREE" ? "Free" : `$${Number(item.price).toFixed(2)}`}
          </span>
          <span className="text-xs text-text/60">
            {item.condition.replace("_", " ")}
          </span>
        </div>
      </div>
    </Link>
  );
}
