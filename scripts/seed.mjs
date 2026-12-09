import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import bcrypt from "bcrypt";

const CATEGORIES = [
  {
    name: "Books",
    slug: "books",
    description: "Textbooks, reference guides, competitive exam prep, and novels",
  },
  {
    name: "Electronics",
    slug: "electronics",
    description: "Laptops, monitors, headphones, calculators, cables, and accessories",
  },
  {
    name: "Furniture",
    slug: "furniture",
    description: "Study desks, chairs, bookshelves, mattresses, and room storage",
  },
  {
    name: "Stationery",
    slug: "stationery",
    description: "Drawing boards, lab notebooks, binders, pens, and art supplies",
  },
  {
    name: "Appliances",
    slug: "appliances",
    description: "Electric kettles, mini-fridges, desk lamps, fans, and irons",
  },
  {
    name: "Clothing",
    slug: "clothing",
    description: "Hoodies, winter jackets, lab coats, formals, and footwear",
  },
  {
    name: "Sports",
    slug: "sports",
    description: "Badminton rackets, cricket gear, cycles, yoga mats, and dumbbells",
  },
  {
    name: "Other",
    slug: "other",
    description: "Backpacks, room decor, musical instruments, and miscellaneous campus gear",
  },
];

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["STUDENT", "ADMIN"], default: "STUDENT" },
    college: { type: String, trim: true, default: "" },
    city: { type: String, trim: true, default: "Campus City" },
  },
  { timestamps: true }
);

const ListingSchema = new mongoose.Schema(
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
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    images: [{ type: String }],
  },
  { timestamps: true }
);

const Category = mongoose.models.Category || mongoose.model("Category", CategorySchema);
const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Listing = mongoose.models.Listing || mongoose.model("Listing", ListingSchema);

async function main() {
  const mongoURI = process.env.MONGODB_URI;
  if (!mongoURI) {
    throw new Error("MONGODB_URI is not set. Run with: node --env-file=.env scripts/seed.mjs");
  }

  const rootDir = process.cwd();
  const usersData = JSON.parse(
    fs.readFileSync(path.join(rootDir, "data", "users.json"), "utf-8")
  );
  const listingsData = JSON.parse(
    fs.readFileSync(path.join(rootDir, "data", "listings.json"), "utf-8")
  );

  await mongoose.connect(mongoURI, { bufferCommands: false });
  console.log("Connected to MongoDB");

  // 1. Seed Categories (idempotent upsert by slug)
  const catOps = CATEGORIES.map((cat) => ({
    updateOne: {
      filter: { slug: cat.slug },
      update: { $set: { name: cat.name, description: cat.description } },
      upsert: true,
    },
  }));
  const catRes = await Category.bulkWrite(catOps);
  console.log(
    `Categories: ${catRes.upsertedCount} inserted, ${catRes.modifiedCount} updated (total ${CATEGORIES.length})`
  );

  // 2. Seed Users (idempotent upsert by email)
  const defaultPasswordHash = await bcrypt.hash("Student@123", 10);
  const userOps = usersData.map((u) => ({
    updateOne: {
      filter: { email: String(u.email).toLowerCase().trim() },
      update: {
        $setOnInsert: {
          name: String(u.name).trim(),
          email: String(u.email).toLowerCase().trim(),
          passwordHash: defaultPasswordHash,
          role: u.role === "ADMIN" ? "ADMIN" : "STUDENT",
          college: u.college ? String(u.college).trim() : "",
          city: u.city ? String(u.city).trim() : "Campus City",
        },
      },
      upsert: true,
    },
  }));
  const userRes = await User.bulkWrite(userOps);
  console.log(
    `Users: ${userRes.upsertedCount} inserted, ${usersData.length - userRes.upsertedCount} already existed`
  );

  // Build email -> ObjectId map
  const emails = usersData.map((u) => String(u.email).toLowerCase().trim());
  const dbUsers = await User.find({ email: { $in: emails } }, { _id: 1, email: 1 }).lean();
  const userMap = new Map(dbUsers.map((u) => [u.email, u._id]));
  const fallbackSellerId = dbUsers[0]?._id;
  if (!fallbackSellerId) {
    throw new Error("No users found in database after seeding users.");
  }

  // 3. Seed Listings (idempotent upsert by title + sellerId + category)
  const listingOps = listingsData.map((item) => {
    const sellerEmail = String(item.sellerEmail || "").toLowerCase().trim();
    const sellerId = userMap.get(sellerEmail) || fallbackSellerId;
    const category = String(item.category || "other").toLowerCase().trim();
    const type = ["SALE", "FREE", "EXCHANGE"].includes(item.type) ? item.type : "SALE";
    const status = ["AVAILABLE", "RESERVED", "SOLD", "INACTIVE"].includes(item.status)
      ? item.status
      : "AVAILABLE";
    const condition = ["BRAND_NEW", "LIKE_NEW", "GOOD", "FAIR", "NEEDS_REPAIR"].includes(
      item.condition
    )
      ? item.condition
      : "GOOD";

    return {
      updateOne: {
        filter: {
          title: String(item.title).trim(),
          sellerId,
          category,
        },
        update: {
          $setOnInsert: {
            title: String(item.title).trim(),
            description: item.description ? String(item.description).trim() : "",
            price: type === "FREE" ? 0 : Math.max(0, Number(item.price) || 0),
            condition,
            type,
            status,
            location: item.location ? String(item.location).trim() : "",
            category,
            sellerId,
            images: Array.isArray(item.images) ? item.images : [],
          },
        },
        upsert: true,
      },
    };
  });

  const BATCH_SIZE = 250;
  let insertedListings = 0;
  for (let i = 0; i < listingOps.length; i += BATCH_SIZE) {
    const batch = listingOps.slice(i, i + BATCH_SIZE);
    const res = await Listing.bulkWrite(batch);
    insertedListings += res.upsertedCount;
  }

  console.log(
    `Listings: ${insertedListings} inserted, ${listingsData.length - insertedListings} already existed`
  );

  await mongoose.disconnect();
  console.log("Seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
