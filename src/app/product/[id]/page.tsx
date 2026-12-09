"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = use(params);
  const [listing, setListing] = useState<any>(null);
  const [images, setImages] = useState<string[]>([]);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [enquiries, setEnquiries] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [message, setMessage] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const showNotification = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProductDetails = async () => {
    try {
      const listingId = parseInt(id);
      const response = await fetch(`/api/listings/${listingId}`);
      const data = await response.json();

      if (!response.ok || !data.listing) {
        setError("Listing not found");
        return;
      }

      setListing(data.listing);
      const imgs = data.listing.images || [];
      setImages(imgs);
      if (imgs.length > 0) {
        setSelectedImage(imgs[0]);
      }

      // Fetch enquiries
      const enquiriesResponse = await fetch(`/api/enquiries?listingId=${listingId}`);
      const enquiriesData = await enquiriesResponse.json();
      setEnquiries(enquiriesData.enquiries || []);
    } catch (err: any) {
      setError("Failed to load product details");
      console.error("Error:", err);
    }
  };

  const handleToggleFavorite = async () => {
    const user = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (!user) {
      showNotification("Please log in to save favorites.");
      return;
    }

    try {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user, listingId: id }),
      });
      const data = await res.json();
      if (data.success) {
        setIsFavorite(data.action === "added");
        showNotification(data.action === "added" ? "Saved to favorites!" : "Removed from favorites.");
      }
    } catch (e) {
      showNotification("Failed to update favorites.");
    }
  };

  const handleSendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (!user) {
      showNotification("Please log in to contact the seller.");
      return;
    }

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: id,
          buyerId: user,
          message,
          offerPrice: offerPrice ? parseFloat(offerPrice) : undefined,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        showNotification("Enquiry sent to seller!");
        setShowContactModal(false);
        setMessage("");
        setOfferPrice("");
        // Refresh enquiries
        fetchProductDetails();
      } else {
        showNotification(data.error || "Failed to send enquiry");
      }
    } catch (e) {
      showNotification("Failed to send enquiry.");
    }
  };

  if (error) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-card border border-border/50 rounded-lg text-center shadow-sm">
        <h2 className="text-2xl font-bold text-primary mb-3">Item Not Found</h2>
        <p className="text-text/70 mb-6">{error}</p>
        <Link href="/marketplace" className="bg-primary text-white px-6 py-2 rounded hover:bg-secondary transition-colors inline-block">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="max-w-6xl mx-auto p-12 text-center text-text/60">
        Loading product details...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-primary text-white px-6 py-3 rounded-lg shadow-lg">
          {toast}
        </div>
      )}

      <div className="mb-6">
        <Link href="/marketplace" className="text-sm text-secondary hover:underline">
          ← Back to Marketplace
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image Gallery */}
        <div>
          <div className="relative h-96 w-full rounded-lg overflow-hidden bg-secondary/10 border border-border/50">
            {selectedImage ? (
              <Image
                src={selectedImage}
                alt={listing.title}
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="h-full flex items-center justify-center">
                <svg className="h-16 w-16 text-primary/40" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M10 20v-6h4v6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`relative h-20 w-20 flex-shrink-0 rounded-md overflow-hidden border-2 transition-colors ${
                    selectedImage === img ? "border-primary" : "border-border/50 hover:border-secondary"
                  }`}
                >
                  <Image src={img} alt="Thumbnail" fill className="object-cover" unoptimized />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details Section */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-secondary px-2.5 py-1 bg-secondary/10 rounded-full">
              {listing.categoryName || "Marketplace"}
            </span>
            <span className="text-xs text-text/60 px-2 py-0.5 bg-gray-100 rounded">
              {listing.condition}
            </span>
          </div>

          <h1 className="font-bold text-3xl sm:text-4xl text-primary mb-3">{listing.title}</h1>

          <div className="text-3xl font-bold text-primary mb-6">
            {listing.type === "FREE" ? (
              <span className="text-secondary">Free</span>
            ) : listing.type === "EXCHANGE" ? (
              <span className="text-accent">Exchange</span>
            ) : (
              `$${listing.price}`
            )}
          </div>

          <p className="text-text/75 leading-relaxed mb-6 whitespace-pre-line">
            {listing.description || "No description provided."}
          </p>
          
          {/* Specs */}
          <div className="grid grid-cols-2 gap-4 p-4 bg-card rounded-lg border border-border/50 mb-8">
            <div>
              <p className="text-xs text-text/50 uppercase font-semibold">Location</p>
              <p className="font-medium text-text mt-0.5">{listing.location || "Campus"}</p>
            </div>
            <div>
              <p className="text-xs text-text/50 uppercase font-semibold">Seller</p>
              <p className="font-medium text-text mt-0.5">{listing.sellerName || "Fellow Student"}</p>
            </div>
            <div>
              <p className="text-xs text-text/50 uppercase font-semibold">Listing Type</p>
              <p className="font-medium text-text mt-0.5">
                {listing.type === "FREE" ? "Free Giveaway" : listing.type === "EXCHANGE" ? "Item Exchange" : "Direct Sale"}
              </p>
            </div>
            <div>
              <p className="text-xs text-text/50 uppercase font-semibold">Status</p>
              <p className="font-medium text-text mt-0.5">{listing.status}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleToggleFavorite}
              className={`flex-1 py-3 px-4 rounded-lg font-medium border transition-colors ${
                isFavorite
                  ? "bg-accent text-white border-accent"
                  : "border-primary text-primary hover:bg-primary/5"
              }`}
            >
              {isFavorite ? "★ Saved in Favorites" : "☆ Save to Favorites"}
            </button>
            <button
              onClick={() => setShowContactModal(true)}
              className="flex-1 bg-primary text-white py-3 px-4 rounded-lg font-medium hover:bg-secondary transition-colors"
            >
              Contact Seller
            </button>
          </div>

          {/* Contact Seller Modal */}
          {showContactModal && (
            <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
              <div className="bg-card rounded-xl max-w-lg w-full p-6 shadow-xl border border-border/50">
                <h3 className="font-bold text-xl text-primary mb-2">Send an Enquiry</h3>
                <p className="text-sm text-text/70 mb-4">
                  Send a message or offer to {listing.sellerName || "the seller"} for &quot;{listing.title}&quot;.
                </p>

                <form onSubmit={handleSendEnquiry} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-text mb-1">Your Message</label>
                    <textarea
                      rows={3}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Hi, is this still available? Can we meet on campus?"
                      className="w-full border border-border/50 rounded-lg p-3 text-sm focus:border-primary transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-text mb-1">Offer Price (Optional, $)</label>
                    <input
                      type="number"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      placeholder={listing.price?.toString()}
                      className="w-full border border-border/50 rounded-lg p-3 text-sm focus:border-primary transition-colors"
                    />
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowContactModal(false)}
                      className="px-4 py-2 border border-border/50 rounded-lg text-sm text-text/70 hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-secondary transition-colors"
                    >
                      Send Message
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Enquiries Section */}
          <div className="mt-10 pt-8 border-t border-border/50">
            <h2 className="font-semibold text-lg text-primary mb-3">Community Activity</h2>
            {enquiries.length === 0 ? (
              <p className="text-text/60 text-sm">No enquiries yet. Be the first to ask!</p>
            ) : (
              <div className="space-y-3">
                {enquiries.map((eq: any) => (
                  <div key={eq.id} className="p-3 bg-card rounded-lg border border-border/50 text-sm">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-medium text-text">{eq.buyerName || "Student"}</span>
                      <span className="text-xs px-2 py-0.5 rounded bg-secondary/10 text-secondary">{eq.status}</span>
                    </div>
                    <p className="text-text/80">{eq.message || "Sent an enquiry"}</p>
                    {eq.offerPrice !== null && eq.offerPrice !== undefined && (
                      <p className="text-xs text-accent font-semibold mt-1">Offer: ${eq.offerPrice}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
