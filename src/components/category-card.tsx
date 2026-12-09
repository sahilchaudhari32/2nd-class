"use client";

import Image from "next/image";
import Link from "next/link";

export const CategoryCard = ({
  icon,
  title,
  count,
  href,
  description,
}: {
  icon: string;
  title: string;
  count: string;
  href: string;
  description: string;
}) => {
  return (
    <div className="group bg-card rounded-lg p-6 border border-border/50 hover:shadow-md transition-shadow cursor-pointer">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <Image
            src={icon}
            alt={title}
            width={32}
            height={32}
            className="group-hover:text-primary transition-colors"
          />
          <span className="font-medium text-text">{title}</span>
        </div>
        <span className="text-xs text-secondary">{count}</span>
      </div>

      <p className="text-sm text-text/70 line-clamp-2">{description}</p>

      <Link
        href={href}
        className="mt-4 flex items-center gap-2 text-primary font-medium hover:underline transition-colors"
      >
        View all
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
        >
          <path d="M5 12h14M12 5l7 7-7 7" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </Link>
    </div>
  );
};

export default CategoryCard;
