import mongoose, { Schema, Document, Model } from "mongoose";

export type ListingCondition =
  | "BRAND_NEW"
  | "LIKE_NEW"
  | "GOOD"
  | "FAIR"
  | "NEEDS_REPAIR";

export type ListingType = "SALE" | "FREE" | "EXCHANGE";
export type ListingStatus = "AVAILABLE" | "RESERVED" | "SOLD" | "INACTIVE";

export interface IListing extends Document {
  title: string;
  description?: string;
  price: number;
  condition: ListingCondition;
  type: ListingType;
  status: ListingStatus;
  location?: string;
  category: string;
  sellerId: mongoose.Types.ObjectId;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ListingSchema = new Schema<IListing>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    price: { type: Number, required: true, min: 0, default: 0 },
    condition: {
      type: String,
      enum: ["BRAND_NEW", "LIKE_NEW", "GOOD", "FAIR", "NEEDS_REPAIR"],
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "FREE", "EXCHANGE"],
      default: "SALE",
    },
    status: {
      type: String,
      enum: ["AVAILABLE", "RESERVED", "SOLD", "INACTIVE"],
      default: "AVAILABLE",
    },
    location: { type: String, trim: true, default: "" },
    category: { type: String, required: true, lowercase: true, trim: true },
    sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    images: [{ type: String }],
  },
  { timestamps: true }
);

// Indexes for fast filtering and sorting
ListingSchema.index({ status: 1, category: 1, createdAt: -1 });
ListingSchema.index({ status: 1, price: 1 });

export const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", ListingSchema);
