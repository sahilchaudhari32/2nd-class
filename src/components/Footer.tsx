import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-auto">
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary">2nd-class</span>
          <span className="text-xs text-muted">
            · Student Second-Hand Marketplace
          </span>
        </div>

        <div className="flex items-center gap-6 text-sm text-muted">
          <Link href="/marketplace" className="hover:text-primary transition-colors">
            Marketplace
          </Link>
          <Link href="/categories" className="hover:text-primary transition-colors">
            Categories
          </Link>
          <Link href="/login" className="hover:text-primary transition-colors">
            Login
          </Link>
          <Link href="/register" className="hover:text-primary transition-colors">
            Register
          </Link>
        </div>
      </div>
    </footer>
  );
}
