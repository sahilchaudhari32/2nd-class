import mongoose, { Document, model, Schema } from "mongoose";

// Helper to convert Prisma enum values to Mongoose schema
const createEnumSchema = (values: string[]) => {
  return {
    type: String,
    enum: values,
    required: true,
  };
};

// Interface for each model
interface ICollege extends Document {
  name: string;
  createdAt?: Date;
}

interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: string;
  collegeId?: mongoose.Types.ObjectId;
  city?: string;
  createdAt?: Date;
}

interface ICategory extends Document {
  name: string;
  description?: string;
}

interface IListing extends Document {
  title: string;
  description?: string;
  price: number;
  condition: string;
  type: string;
  status: string;
  location?: string;
  sellerId: mongoose.Types.ObjectId;
  categoryId?: mongoose.Types.ObjectId;
  createdAt?: Date;
  images?: string[];
}

interface IListingImage extends Document {
  listingId: mongoose.Types.ObjectId;
  url: string;
}

interface IFavorite extends Document {
  userId: mongoose.Types.ObjectId;
  listingId: mongoose.Types.ObjectId;
}

interface IEnquiry extends Document {
  listingId: mongoose.Types.ObjectId;
  buyerId: mongoose.Types.ObjectId;
  message?: string;
  offerPrice?: number;
  status: string;
  createdAt?: Date;
}

// College Schema
const CollegeSchema = new Schema<ICollege>(
  {
    name: { type: String, required: true, unique: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// User Schema
const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      enum: ["STUDENT", "ADMIN"],
      default: "STUDENT",
    },
    collegeId: { type: Schema.Types.ObjectId, ref: "College" },
    city: { type: String },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Category Schema
const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String },
  },
  { timestamps: true }
);

// Listing Schema
const ListingSchema = new Schema<IListing>(
  {
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    condition: {
      type: String,
      enum: ["BRAND_NEW", "LIKE_NEW", "GOOD", "FAIR", "NEEDS_REPAIR"],
      required: true,
    },
    type: {
      type: String,
      enum: ["SALE", "FREE", "EXCHANGE"],
      required: true,
    },
    status: {
      type: String,
      enum: ["AVAILABLE", "RESERVED", "SOLD", "INACTIVE"],
      default: "AVAILABLE",
    },
    location: { type: String },
    sellerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category" },
    images: [{ type: String }],
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Listing Image Schema
const ListingImageSchema = new Schema<IListingImage>(
  {
    listingId: { type: Schema.Types.ObjectId, required: true, ref: "Listing" },
    url: { type: String, required: true },
  },
  { timestamps: true }
);

// Favorite Schema
const FavoriteSchema = new Schema<IFavorite>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    listingId: { type: Schema.Types.ObjectId, required: true, ref: "Listing" },
  },
  { timestamps: true }
);
FavoriteSchema.index({ userId: 1, listingId: 1 }, { unique: true });

// Enquiry Schema
const EnquirySchema = new Schema<IEnquiry>(
  {
    listingId: { type: Schema.Types.ObjectId, required: true, ref: "Listing" },
    buyerId: { type: Schema.Types.ObjectId, required: true, ref: "User" },
    message: { type: String },
    offerPrice: { type: Number },
    status: {
      type: String,
      enum: ["Pending", "Responded", "Accepted", "Rejected"],
      default: "Pending",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Export models
export const College = model<ICollege>("College", CollegeSchema);
export const User = model<IUser>("User", UserSchema);
export const Category = model<ICategory>("Category", CategorySchema);
export const Listing = model<IListing>("Listing", ListingSchema);
export const ListingImage = model<IListingImage>("ListingImage", ListingImageSchema);
export const Favorite = model<IFavorite>("Favorite", FavoriteSchema);
export const Enquiry = model<IEnquiry>("Enquiry", EnquirySchema);

// Export types
export type TCollege = ICollege;
export type TUser = IUser;
export type TCategory = ICategory;
export type TListing = IListing;
export type TListingImage = IListingImage;
export type TFavorite = IFavorite;
export type TEnquiry = IEnquiry;