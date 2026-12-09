import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";

export const metadata: Metadata = {
  title: "2nd-class - Student Second-Hand Marketplace",
  description: "A student second-hand marketplace for buying, selling, and exchanging items within your college community.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="min-h-screen"
    >
      <body className="min-h-flex flex flex-col bg-background font-sans">
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="py-8 bg-secondary text-text/60 text-center">
          <span className="text-xs">
            2nd-class · Student Second-Hand Marketplace
          </span>
        </footer>
      </body>
    </html>
  );
}