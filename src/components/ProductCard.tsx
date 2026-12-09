import Link from "next/link";
import { Package, MapPin } from "lucide-react";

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
      <div className="relative h-52 w-full bg-background flex items-center justify-center overflow-hidden border-b border-border/60">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted/60">
            <Package className="h-10 w-10" />
            <span className="text-xs">No image</span>
          </div>
        )}
        <span className={`absolute top-3 right-3 ${badgeClass}`}>
          {item.type}
        </span>
        {item.category && (
          <span className="absolute bottom-3 left-3 bg-card/90 backdrop-blur-sm text-primary text-xs font-medium px-2.5 py-0.5 rounded-full border border-border/60 capitalize">
            {item.category}
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-semibold text-primary text-lg line-clamp-1 mb-1.5 group-hover:text-secondary transition-colors">
            {item.title}
          </h3>
          {item.description && (
            <p className="text-sm text-muted line-clamp-2 mb-4">
              {item.description}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-border/70 mt-auto">
          <div className="flex items-center justify-between">
            <span className="text-lg font-bold text-primary">
              {item.type === "FREE" ? "Free" : `$${Number(item.price).toFixed(2)}`}
            </span>
            <span className="text-xs font-medium text-muted bg-background px-2 py-0.5 rounded">
              {item.condition.replace("_", " ")}
            </span>
          </div>

          {(item.location || item.sellerCity) && (
            <div className="flex items-center gap-1 text-xs text-muted mt-2">
              <MapPin className="h-3.5 w-3.5" />
              <span className="truncate">{item.location || item.sellerCity}</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
