"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Menu, X } from "lucide-react";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session } = useSession();
  const userName = session?.user?.name || session?.user?.email;

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-card border-b border-border/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="font-semibold text-primary text-lg tracking-wide"
            >
              2nd-class
            </Link>
            <span className="text-xs text-secondary hidden sm:inline">
              Student Marketplace
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden sm:flex items-center gap-6">
            <Link href="/" className="text-sm hover:text-primary transition-colors">
              Home
            </Link>
            <Link href="/marketplace" className="text-sm hover:text-primary transition-colors">
              Marketplace
            </Link>
            <Link href="/categories" className="text-sm hover:text-primary transition-colors">
              Categories
            </Link>

            {userName ? (
              <div className="flex items-center gap-3 pl-4 border-l border-border/50">
                <span className="text-sm text-text/80">{userName}</span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-sm text-primary font-medium hover:underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 pl-4 border-l border-border/50">
                <Link href="/register" className="text-sm text-primary hover:underline">
                  Register
                </Link>
                <Link href="/login" className="btn-primary text-sm py-1.5 px-3">
                  Login
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="sm:hidden p-2 text-primary hover:text-secondary"
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="mt-4 pt-4 border-t border-border/50 flex flex-col gap-3 sm:hidden">
            <Link href="/" onClick={() => setIsMenuOpen(false)} className="text-base text-primary">
              Home
            </Link>
            <Link href="/marketplace" onClick={() => setIsMenuOpen(false)} className="text-base text-secondary">
              Marketplace
            </Link>
            <Link href="/categories" onClick={() => setIsMenuOpen(false)} className="text-base text-secondary">
              Categories
            </Link>
            {userName ? (
              <div className="flex items-center justify-between pt-2 border-t border-border/50">
                <span className="text-sm text-text/80">{userName}</span>
                <button
                  onClick={() => signOut({ callbackUrl: "/login" })}
                  className="text-sm text-primary font-medium hover:underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4 pt-2 border-t border-border/50">
                <Link href="/register" onClick={() => setIsMenuOpen(false)} className="text-sm text-primary hover:underline">
                  Register
                </Link>
                <Link href="/login" onClick={() => setIsMenuOpen(false)} className="text-sm text-primary font-medium hover:underline">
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
