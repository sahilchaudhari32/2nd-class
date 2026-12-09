"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<string | null>(null);

  // Check auth status on mount
  useEffect(() => {
    // Check if user is logged in by checking localStorage or session
    const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (storedUser) {
      setUser(storedUser);
    }
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);

  const signOut = () => {
    // Clear auth session
    if (typeof window !== "undefined") {
      localStorage.removeItem("user");
      sessionStorage.removeItem("authjs.session");
    }
    setUser(null);
    // In a real app, use authjs signOut
    const href = "/login";
    window.location.href = href;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card border-b border-border/50 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between flex-col sm:flex-row">
          {/* Brand */}
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="font-semibold text-primary text-lg tracking-wide"
            >
              2nd-class
            </Link>
            <span className="text-xs text-secondary capitalize">Student Marketplace</span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden sm:block items-center gap-8">
            <Link href="/" className="text-text">Home</Link>
            <Link href="/marketplace" className="text-text">Marketplace</Link>
            <Link href="/categories" className="text-text">Categories</Link>
            
            {/* Auth actions */}
            {user ? (
              <div className="flex items-center gap-2">
                <span className="text-sm text-text/80">{user}</span>
                <button
                  onClick={signOut}
                  className="text-sm text-primary hover:underline"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <>
                <Link href="/register" className="text-sm text-primary hover:underline">Register</Link>
                <Link href="/login" className="text-sm text-primary hover:underline">Login</Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="sm:hidden p-2 text-primary hover:text-secondary"
            aria-label="Open menu"
          >
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="mt-8 flex flex-col gap-6 sm:flex-row sm:items-center">
            <Link href="/" className="text-lg text-primary">Home</Link>
            <Link href="/marketplace" className="text-lg text-secondary">Marketplace</Link>
            <Link href="/categories" className="text-lg text-secondary">Categories</Link>
            {user ? (
              <>
                <span className="text-sm text-text/80">{user}</span>
                <button
                  onClick={signOut}
                  className="text-sm text-primary hover:underline"
                >
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link href="/register" className="text-sm text-primary hover:underline">Register</Link>
                <Link href="/login" className="text-sm text-primary hover:underline">Login</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};