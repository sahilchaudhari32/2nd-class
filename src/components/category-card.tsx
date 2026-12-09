import Link from "next/link";
import {
  BookOpen,
  Laptop,
  Armchair,
  PenTool,
  Microwave,
  Shirt,
  Dumbbell,
  Package,
  ArrowRight,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  books: BookOpen,
  electronics: Laptop,
  furniture: Armchair,
  stationery: PenTool,
  appliances: Microwave,
  clothing: Shirt,
  sports: Dumbbell,
  other: Package,
};

interface CategoryCardProps {
  title: string;
  count: number | string;
  href: string;
  description: string;
}

export function CategoryCard({
  title,
  count,
  href,
  description,
}: CategoryCardProps) {
  const Icon = ICON_MAP[title.toLowerCase()] || Package;

  return (
    <Link
      href={href}
      className="card-base group p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-md bg-primary/10 text-primary">
              <Icon className="h-5 w-5" />
            </div>
            <span className="font-semibold text-primary">{title}</span>
          </div>
          <span className="text-xs font-medium text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">
            {count}
          </span>
        </div>

        <p className="text-sm text-text/70 line-clamp-2">{description}</p>
      </div>

      <div className="mt-4 flex items-center gap-1.5 text-sm text-primary font-medium group-hover:underline">
        View all
        <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
      </div>
    </Link>
  );
}

export default CategoryCard;
