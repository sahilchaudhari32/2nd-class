"use client";

import { use, useState, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Package, MapPin, User as UserIcon } from "lucide-react";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

interface ListingDetail {
  id: string;
  title: string;
  description?: string;
  price: number;
  condition: string;
  type: string;
  status: string;
  location?: string;
  category?: string;
  sellerName?: string;
  sellerCity?: string;
  images: string[];
}

interface EnquiryItem {
  id: string;
  buyerName: string;
  message?: string;
  offerPrice?: number;
  createdAt: string;
}

export default function ProductDetailPage({ params }: ProductPageProps) {
  const { id } = use(params);
  const { data: session } = useSession();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>("");
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [message, setMessage] = useState("");
  const [offerPrice, setOfferPrice] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const refreshEnquiries = async () => {
    try {
      const res = await fetch(`/api/enquiries?listingId=${id}`);
      const data = await res.json();
      setEnquiries(data.enquiries || []);
    } catch (err) {
      console.error("Error refreshing enquiries:", err);
    }
  };

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      fetch(`/api/listings/${id}`).then(async (res) => ({
        ok: res.ok,
        data: await res.json(),
      })),
      fetch(`/api/enquiries?listingId=${id}`).then((res) => res.json()),
    ])
      .then(([listingRes, enquiriesRes]) => {
        if (cancelled) return;
        if (!listingRes.ok || !listingRes.data.listing) {
          setError(listingRes.data.error || "Listing not found");
          return;
        }
        setListing(listingRes.data.listing);
        const imgs = listingRes.data.listing.images || [];
        if (imgs.length > 0) setSelectedImage(imgs[0]);
        setEnquiries(enquiriesRes.enquiries || []);
      })
      .catch((err) => {
        console.error("Error loading product:", err);
        if (!cancelled) setError("Failed to load product details");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleSendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user) {
      showNotification("Please log in to contact the seller.");
      return;
    }

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: id,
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
        await refreshEnquiries();
      } else {
        showNotification(data.error || "Failed to send enquiry");
      }
    } catch {
      showNotification("Failed to send enquiry.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-text/60">
        Loading product...
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6">
        <p className="text-lg text-error mb-4">{error || "Listing not found"}</p>
        <Link href="/marketplace" className="btn-primary">
          Back to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-6">
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-primary text-white px-4 py-3 rounded-lg shadow-lg text-sm">
          {toast}
        </div>
      )}

      <div className="max-w-5xl mx-auto">
        <Link href="/marketplace" className="text-sm text-secondary hover:underline mb-6 inline-block">
          ← Back to Marketplace
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 card-base p-6">
          {/* Image Gallery */}
          <div>
            <div className="h-80 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden mb-3">
              {selectedImage ? (
                <img
                  src={selectedImage}
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Package className="h-16 w-16 text-gray-400" />
              )}
            </div>

            {listing.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {listing.images.map((img) => (
                  <button
                    key={img}
                    onClick={() => setSelectedImage(img)}
                    className={`h-16 w-16 rounded border overflow-hidden ${
                      selectedImage === img ? "border-primary border-2" : "border-border"
                    }`}
                  >
                    <img src={img} alt="Thumbnail" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="badge-sale">{listing.type}</span>
                <span className="badge-status badge-available">{listing.status}</span>
              </div>

              <h1 className="text-3xl font-bold text-primary mb-2">{listing.title}</h1>
              <p className="text-2xl font-bold text-secondary mb-4">
                {listing.type === "FREE" ? "Free" : `$${Number(listing.price).toFixed(2)}`}
              </p>

              <p className="text-text/80 mb-6 whitespace-pre-line">
                {listing.description || "No description provided."}
              </p>

              <div className="space-y-2 text-sm text-text/70 border-t border-border/50 pt-4">
                <div>
                  <strong>Condition:</strong> {listing.condition.replace("_", " ")}
                </div>
                {listing.category && (
                  <div className="capitalize">
                    <strong>Category:</strong> {listing.category}
                  </div>
                )}
                <div className="flex items-center gap-1.5">
                  <UserIcon className="h-4 w-4" />
                  <span>Seller: {listing.sellerName || "Student"}</span>
                </div>
                {(listing.location || listing.sellerCity) && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    <span>{listing.location || listing.sellerCity}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-border/50">
              <button
                onClick={() => setShowContactModal(true)}
                className="btn-primary w-full"
              >
                Contact Seller / Make Offer
              </button>
            </div>
          </div>
        </div>

        {/* Enquiries Section */}
        <div className="mt-10 card-base p-6">
          <h2 className="text-xl font-bold text-primary mb-4">
            Enquiries ({enquiries.length})
          </h2>
          {enquiries.length === 0 ? (
            <p className="text-sm text-text/60">No enquiries yet.</p>
          ) : (
            <div className="space-y-3">
              {enquiries.map((enq) => (
                <div key={enq.id} className="p-3 rounded bg-background border border-border/50">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="font-medium text-primary">{enq.buyerName}</span>
                    {enq.offerPrice !== undefined && (
                      <span className="text-secondary font-semibold">
                        Offer: ${Number(enq.offerPrice).toFixed(2)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-text/80">{enq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Contact Seller Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-card rounded-lg max-w-md w-full p-6 shadow-xl">
            <h3 className="text-xl font-bold text-primary mb-4">Contact Seller</h3>
            <form onSubmit={handleSendEnquiry} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Message</label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Is this still available?"
                  className="w-full border border-border/50 rounded p-2.5 focus:border-primary outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  Offer Price (optional)
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="e.g. 20.00"
                  className="w-full border border-border/50 rounded p-2.5 focus:border-primary outline-none"
                />
              </div>
              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setShowContactModal(false)}
                  className="btn-outline"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Send Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
