"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Menu, X} from "lucide-react";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  const userName = session?.user?.name || session?.user?.email;

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-card/95 border-b border-border backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 py-3.5">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="p-1.5 rounded-lg bg-primary text-white">
              <img src="https://static.vecteezy.com/system/resources/thumbnails/008/420/941/small_2x/symbolic-code-market-logo-vector.jpg" alt="" />
            </div>
            <span className="font-bold text-primary text-lg tracking-tight">
              2nd-class
            </span>
            <span className="hidden sm:inline text-xs font-medium text-secondary bg-secondary/10 px-2 py-0.5 rounded-full">
              Campus Market
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center gap-2">
            <Link
              href="/"
              className="px-3 py-1.5 rounded-md text-sm font-medium text-text/80 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              Home
            </Link>
            <Link
              href="/marketplace"
              className="px-3 py-1.5 rounded-md text-sm font-medium text-text/80 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              Marketplace
            </Link>
            <Link
              href="/categories"
              className="px-3 py-1.5 rounded-md text-sm font-medium text-text/80 hover:text-primary hover:bg-primary/5 transition-colors"
            >
              Categories
            </Link>

            {userName ? (
              <div className="flex items-center gap-3 ml-3 pl-4 border-l border-border">
                <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                  {userName}
                </span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-sm font-medium text-muted hover:text-error transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 ml-3 pl-4 border-l border-border">
                <Link
                  href="/register"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Register
                </Link>
                <Link href="/login" className="btn-primary text-sm py-1.5 px-4">
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="sm:hidden p-2 rounded-md text-primary hover:bg-primary/5"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="mt-4 pt-4 border-t border-border flex flex-col gap-2 sm:hidden">
            <Link
              href="/"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-md text-base font-medium text-primary hover:bg-primary/5"
            >
              Home
            </Link>
            <Link
              href="/marketplace"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-md text-base font-medium text-text/80 hover:bg-primary/5"
            >
              Marketplace
            </Link>
            <Link
              href="/categories"
              onClick={() => setIsMenuOpen(false)}
              className="px-3 py-2 rounded-md text-base font-medium text-text/80 hover:bg-primary/5"
            >
              Categories
            </Link>
            {userName ? (
              <div className="flex items-center justify-between pt-3 mt-2 border-t border-border px-3">
                <span className="text-sm font-medium text-primary">{userName}</span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-sm font-medium text-error hover:underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pt-3 mt-2 border-t border-border px-3">
                <Link
                  href="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className="btn-outline text-sm py-1.5 px-4 flex-1"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="btn-primary text-sm py-1.5 px-4 flex-1"
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
