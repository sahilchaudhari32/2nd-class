import Database from "better-sqlite3";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import { runSeed } from "./seed";

const dbPath = path.join(process.cwd(), "dev.db");

// Singleton connection to SQLite with WAL mode & foreign keys enabled
let sqliteInstance: any = null;

function getDb(): any {
  if (!sqliteInstance) {
    sqliteInstance = new Database(dbPath, { timeout: 15000 });
    try { sqliteInstance.pragma("journal_mode = WAL"); } catch (_) {}
    try { sqliteInstance.pragma("foreign_keys = ON"); } catch (_) {}
  }
  return sqliteInstance;
}

export interface ListingFilterOptions {
  categorySlug?: string | null;
  categoryId?: number | null;
  condition?: string | null;
  type?: string | null;
  status?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  search?: string | null;
  city?: string | null;
  sortBy?: "newest" | "price-low" | "price-high" | "views" | "relevance";
  page?: number;
  limit?: number;
}

export const db = {
  getRawDb: () => getDb(),
  prepare: (sql: string) => getDb().prepare(sql),

  getListingImages: (listingId: number) => {
    return getDb().prepare("SELECT id, url, altText, isPrimary, orderIndex FROM ListingImage WHERE listingId = ? ORDER BY isPrimary DESC, orderIndex ASC").all(listingId);
  },

  countListings: (filters?: any) => {
    let sql = "SELECT COUNT(*) as count FROM Listing L WHERE statusId = 1";
    const params: any[] = [];
    if (filters?.categoryId) {
      sql += " AND L.categoryId = ?";
      params.push(filters.categoryId);
    }
    const res = getDb().prepare(sql).get(...params) as any;
    return res ? res.count : 0;
  },

  getEnquiriesByListing: (listingId: number) => {
    const sql = `
      SELECT E.*, U.name as buyerName, U.email as buyerEmail,
             O.id as offerId, O.offerPrice, O.status as offerStatus
      FROM Enquiry E
      JOIN User U ON E.buyerId = U.id
      LEFT JOIN Offer O ON E.id = O.enquiryId
      WHERE E.listingId = ?
      ORDER BY E.createdAt DESC
    `;
    return getDb().prepare(sql).all(listingId);
  },

  // ==========================================
  // Universities & Categories
  // ==========================================
  getUniversities: () => {
    return getDb().prepare("SELECT * FROM University ORDER BY name ASC").all();
  },

  getCategories: () => {
    const sql = `
      SELECT C.*, COUNT(L.id) as listingCount
      FROM Category C
      LEFT JOIN Listing L ON C.id = L.categoryId AND L.statusId = 1
      GROUP BY C.id
      ORDER BY C.name ASC
    `;
    return getDb().prepare(sql).all();
  },

  getCategoryBySlug: (slug: string) => {
    return getDb().prepare("SELECT * FROM Category WHERE slug = ?").get(slug) as any;
  },

  // ==========================================
  // Users & Profiles
  // ==========================================
  getUserByEmail: (email: string) => {
    const sql = `
      SELECT U.*, P.universityId, P.city, P.avatarUrl, P.bio, P.phone, P.contactPreferences,
             UN.name as universityName
      FROM User U
      LEFT JOIN UserProfile P ON U.id = P.userId
      LEFT JOIN University UN ON P.universityId = UN.id
      WHERE LOWER(U.email) = LOWER(?)
    `;
    return getDb().prepare(sql).get(email) as any;
  },

  getUserById: (id: string) => {
    const sql = `
      SELECT U.id, U.name, U.email, U.role, U.isVerified, U.isActive, U.createdAt,
             P.universityId, P.city, P.avatarUrl, P.bio, P.phone, P.contactPreferences,
             UN.name as universityName
      FROM User U
      LEFT JOIN UserProfile P ON U.id = P.userId
      LEFT JOIN University UN ON P.universityId = UN.id
      WHERE U.id = ?
    `;
    return getDb().prepare(sql).get(id) as any;
  },

  createUser: (data: {
    name: string;
    email: string;
    passwordHash: string;
    universityId?: number | null;
    city?: string;
    studentId?: string;
  }) => {
    const d = getDb();
    const userId = uuidv4();

    const insertUser = d.prepare(`
      INSERT INTO User (id, name, email, passwordHash, role, isVerified, isActive)
      VALUES (?, ?, ?, ?, 'STUDENT', 1, 1)
    `);
    const insertProfile = d.prepare(`
      INSERT INTO UserProfile (userId, universityId, city, studentId, avatarUrl)
      VALUES (?, ?, ?, ?, ?)
    `);

    const avatar = `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150`;

    const tx = d.transaction(() => {
      insertUser.run(userId, data.name, data.email, data.passwordHash);
      insertProfile.run(userId, data.universityId || null, data.city || "Campus City", data.studentId || null, avatar);
    });
    tx();

    return userId;
  },

  updateUserProfile: (userId: string, data: {
    name?: string;
    city?: string;
    bio?: string;
    phone?: string;
    contactPreferences?: string;
    avatarUrl?: string;
  }) => {
    const d = getDb();
    const tx = d.transaction(() => {
      if (data.name) {
        d.prepare("UPDATE User SET name = ?, updatedAt = datetime('now') WHERE id = ?").run(data.name, userId);
      }
      d.prepare(`
        UPDATE UserProfile
        SET city = COALESCE(?, city),
            bio = COALESCE(?, bio),
            phone = COALESCE(?, phone),
            contactPreferences = COALESCE(?, contactPreferences),
            avatarUrl = COALESCE(?, avatarUrl),
            updatedAt = datetime('now')
        WHERE userId = ?
      `).run(data.city ?? null, data.bio ?? null, data.phone ?? null, data.contactPreferences ?? null, data.avatarUrl ?? null, userId);
    });
    tx();
  },

  getAllUsers: () => {
    const sql = `
      SELECT U.id, U.name, U.email, U.role, U.isActive, U.createdAt,
             P.city, UN.name as universityName,
             (SELECT COUNT(*) FROM Listing WHERE sellerId = U.id) as listingsCount
      FROM User U
      LEFT JOIN UserProfile P ON U.id = P.userId
      LEFT JOIN University UN ON P.universityId = UN.id
      ORDER BY U.createdAt DESC
    `;
    return getDb().prepare(sql).all();
  },

  toggleUserActiveStatus: (userId: string, active: boolean, adminId: string) => {
    const d = getDb();
    d.prepare("UPDATE User SET isActive = ?, updatedAt = datetime('now') WHERE id = ?").run(active ? 1 : 0, userId);
    db.logAdminAction(adminId, active ? "ACTIVATE_USER" : "SUSPEND_USER", "USER", userId, `User active state set to ${active}`);
  },

  // ==========================================
  // Listings
  // ==========================================
  getListings: (filters?: ListingFilterOptions) => {
    let whereClauses: string[] = ["1=1"];
    const params: any[] = [];

    // Filter by category
    if (filters?.categoryId) {
      whereClauses.push("L.categoryId = ?");
      params.push(filters.categoryId);
    } else if (filters?.categorySlug) {
      whereClauses.push("C.slug = ?");
      params.push(filters.categorySlug);
    }

    // Filter by condition
    if (filters?.condition) {
      whereClauses.push("PC.code = ?");
      params.push(filters.condition.toUpperCase());
    }

    // Filter by listing type
    if (filters?.type) {
      whereClauses.push("LT.code = ?");
      params.push(filters.type.toUpperCase());
    }

    // Filter by status (default to AVAILABLE for normal marketplace searches)
    if (filters?.status) {
      whereClauses.push("LS.code = ?");
      params.push(filters.status.toUpperCase());
    } else {
      whereClauses.push("LS.code = 'AVAILABLE'");
    }

    // Price range
    if (typeof filters?.minPrice === "number" && !isNaN(filters.minPrice)) {
      whereClauses.push("L.price >= ?");
      params.push(filters.minPrice);
    }
    if (typeof filters?.maxPrice === "number" && !isNaN(filters.maxPrice)) {
      whereClauses.push("L.price <= ?");
      params.push(filters.maxPrice);
    }

    // City / Location
    if (filters?.city) {
      whereClauses.push("LOC.city LIKE ?");
      params.push(`%${filters.city}%`);
    }

    // Search query across title, description, category name, city
    if (filters?.search && filters.search.trim()) {
      const q = `%${filters.search.trim()}%`;
      whereClauses.push("(L.title LIKE ? OR L.description LIKE ? OR C.name LIKE ? OR LOC.city LIKE ?)");
      params.push(q, q, q, q);
    }

    // Sorting
    let orderBy = "L.createdAt DESC";
    if (filters?.sortBy === "price-low") {
      orderBy = "L.price ASC, L.createdAt DESC";
    } else if (filters?.sortBy === "price-high") {
      orderBy = "L.price DESC, L.createdAt DESC";
    } else if (filters?.sortBy === "views") {
      orderBy = "L.viewsCount DESC, L.createdAt DESC";
    }

    const page = Math.max(1, filters?.page || 1);
    const limit = Math.max(1, Math.min(100, filters?.limit || 12));
    const offset = (page - 1) * limit;

    const countSql = `
      SELECT COUNT(*) as total
      FROM Listing L
      JOIN Category C ON L.categoryId = C.id
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN ListingStatus LS ON L.statusId = LS.id
      LEFT JOIN ListingLocation LOC ON L.locationId = LOC.id
      WHERE ${whereClauses.join(" AND ")}
    `;
    const countRes = getDb().prepare(countSql).get(...params) as { total: number };
    const total = countRes ? countRes.total : 0;

    const dataSql = `
      SELECT L.id, L.title, L.description, L.price, L.originalPrice, L.exchangeDetails,
             L.viewsCount, L.featured, L.createdAt, L.sellerId,
             C.id as categoryId, C.name as categoryName, C.slug as categorySlug,
             PC.code as conditionCode, PC.name as conditionName,
             LT.code as typeCode, LT.name as typeName,
             LS.code as statusCode, LS.name as statusName,
             LOC.city as locationCity, LOC.campus as locationCampus, LOC.meetingPreference,
             U.name as sellerName,
             (SELECT url FROM ListingImage WHERE listingId = L.id ORDER BY isPrimary DESC, orderIndex ASC LIMIT 1) as primaryImage
      FROM Listing L
      JOIN User U ON L.sellerId = U.id
      JOIN Category C ON L.categoryId = C.id
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN ListingStatus LS ON L.statusId = LS.id
      LEFT JOIN ListingLocation LOC ON L.locationId = LOC.id
      WHERE ${whereClauses.join(" AND ")}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `;

    const items = getDb().prepare(dataSql).all(...params, limit, offset);

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },

  getListingById: (id: number) => {
    const sql = `
      SELECT L.id, L.title, L.description, L.price, L.originalPrice, L.exchangeDetails,
             L.viewsCount, L.featured, L.createdAt, L.updatedAt, L.sellerId,
             C.id as categoryId, C.name as categoryName, C.slug as categorySlug,
             PC.code as conditionCode, PC.name as conditionName,
             LT.code as typeCode, LT.name as typeName,
             LS.code as statusCode, LS.name as statusName,
             LOC.id as locationId, LOC.city as locationCity, LOC.campus as locationCampus,
             LOC.building as locationBuilding, LOC.meetingPreference,
             U.name as sellerName, U.email as sellerEmail, U.createdAt as sellerCreatedAt,
             P.avatarUrl as sellerAvatar, P.bio as sellerBio, P.contactPreferences as sellerContactPrefs,
             UN.name as sellerUniversity
      FROM Listing L
      JOIN User U ON L.sellerId = U.id
      LEFT JOIN UserProfile P ON U.id = P.userId
      LEFT JOIN University UN ON P.universityId = UN.id
      JOIN Category C ON L.categoryId = C.id
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN ListingStatus LS ON L.statusId = LS.id
      LEFT JOIN ListingLocation LOC ON L.locationId = LOC.id
      WHERE L.id = ?
    `;
    const item = getDb().prepare(sql).get(id) as any;
    if (!item) return null;

    // Attach all images
    const images = getDb().prepare(`
      SELECT id, url, altText, isPrimary, orderIndex
      FROM ListingImage
      WHERE listingId = ?
      ORDER BY isPrimary DESC, orderIndex ASC
    `).all(id);

    return { ...item, images };
  },

  createListing: (data: {
    title: string;
    description: string;
    price: number;
    originalPrice?: number | null;
    exchangeDetails?: string | null;
    categoryId: number;
    conditionCode: string;
    typeCode: string;
    city: string;
    campus?: string | null;
    meetingPreference?: string | null;
    images: string[];
    sellerId: string;
  }) => {
    const d = getDb();

    // Resolve IDs
    const cond = d.prepare("SELECT id FROM ProductCondition WHERE code = ?").get(data.conditionCode.toUpperCase()) as any;
    const lType = d.prepare("SELECT id FROM ListingType WHERE code = ?").get(data.typeCode.toUpperCase()) as any;
    const availStatus = d.prepare("SELECT id FROM ListingStatus WHERE code = 'AVAILABLE'").get() as any;

    if (!cond || !lType || !availStatus) {
      throw new Error("Invalid condition, type, or status configuration");
    }

    let listingId = 0;
    const tx = d.transaction(() => {
      // 1. Insert Location
      const locRes = d.prepare(`
        INSERT INTO ListingLocation (city, campus, meetingPreference)
        VALUES (?, ?, ?)
      `).run(data.city, data.campus || null, data.meetingPreference || "Campus commons");
      const locationId = Number(locRes.lastInsertRowid);

      // 2. Insert Listing
      const finalPrice = data.typeCode.toUpperCase() === "FREE" ? 0 : data.price;
      const listRes = d.prepare(`
        INSERT INTO Listing (
          title, description, price, originalPrice, exchangeDetails,
          sellerId, categoryId, conditionId, listingTypeId, statusId, locationId
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        data.title, data.description, finalPrice, data.originalPrice || null,
        data.exchangeDetails || null, data.sellerId, data.categoryId,
        cond.id, lType.id, availStatus.id, locationId
      );
      listingId = Number(listRes.lastInsertRowid);

      // 3. Insert Images
      const insertImg = d.prepare(`
        INSERT INTO ListingImage (listingId, url, altText, isPrimary, orderIndex)
        VALUES (?, ?, ?, ?, ?)
      `);
      for (let i = 0; i < data.images.length; i++) {
        insertImg.run(listingId, data.images[i], `${data.title} - photo ${i + 1}`, i === 0 ? 1 : 0, i);
      }

      // 4. Audit History
      d.prepare(`
        INSERT INTO ListingStatusHistory (listingId, newStatusId, changedById, reason)
        VALUES (?, ?, ?, 'Created listing')
      `).run(listingId, availStatus.id, data.sellerId);
    });

    tx();
    return listingId;
  },

  updateListing: (id: number, sellerId: string, data: {
    title?: string;
    description?: string;
    price?: number;
    originalPrice?: number | null;
    exchangeDetails?: string | null;
    categoryId?: number;
    conditionCode?: string;
    typeCode?: string;
    status?: string;
  }) => {
    const d = getDb();
    const existing = d.prepare("SELECT * FROM Listing WHERE id = ?").get(id) as any;
    if (!existing) throw new Error("Listing not found");
    if (existing.sellerId !== sellerId) {
      // check if admin
      const user = d.prepare("SELECT role FROM User WHERE id = ?").get(sellerId) as any;
      if (user?.role !== "ADMIN") throw new Error("Unauthorized to edit this listing");
    }

    let statusId = existing.statusId;
    if (data.status) {
      const s = d.prepare("SELECT id FROM ListingStatus WHERE code = ?").get(data.status.toUpperCase()) as any;
      if (s) statusId = s.id;
    }

    let condId = existing.conditionId;
    if (data.conditionCode) {
      const c = d.prepare("SELECT id FROM ProductCondition WHERE code = ?").get(data.conditionCode.toUpperCase()) as any;
      if (c) condId = c.id;
    }

    let typeId = existing.listingTypeId;
    if (data.typeCode) {
      const t = d.prepare("SELECT id FROM ListingType WHERE code = ?").get(data.typeCode.toUpperCase()) as any;
      if (t) typeId = t.id;
    }

    const tx = d.transaction(() => {
      d.prepare(`
        UPDATE Listing
        SET title = COALESCE(?, title),
            description = COALESCE(?, description),
            price = COALESCE(?, price),
            originalPrice = COALESCE(?, originalPrice),
            exchangeDetails = COALESCE(?, exchangeDetails),
            categoryId = COALESCE(?, categoryId),
            conditionId = ?,
            listingTypeId = ?,
            statusId = ?,
            updatedAt = datetime('now')
        WHERE id = ?
      `).run(
        data.title ?? null, data.description ?? null, data.price ?? null,
        data.originalPrice ?? null, data.exchangeDetails ?? null,
        data.categoryId ?? null, condId, typeId, statusId, id
      );

      if (statusId !== existing.statusId) {
        d.prepare(`
          INSERT INTO ListingStatusHistory (listingId, oldStatusId, newStatusId, changedById, reason)
          VALUES (?, ?, ?, ?, 'Status updated')
        `).run(id, existing.statusId, statusId, sellerId);
      }
    });

    tx();
  },

  deleteListing: (id: number, userId: string, isAdmin: boolean = false) => {
    const d = getDb();
    const existing = d.prepare("SELECT sellerId FROM Listing WHERE id = ?").get(id) as any;
    if (!existing) return false;
    if (existing.sellerId !== userId && !isAdmin) {
      throw new Error("Unauthorized to delete listing");
    }
    d.prepare("DELETE FROM Listing WHERE id = ?").run(id);
    if (isAdmin) {
      db.logAdminAction(userId, "REMOVE_LISTING", "LISTING", String(id), "Removed by admin moderation");
    }
    return true;
  },

  incrementViews: (listingId: number) => {
    try {
      getDb().prepare("UPDATE Listing SET viewsCount = viewsCount + 1 WHERE id = ?").run(listingId);
    } catch (_) {}
  },

  getSimilarListings: (listingId: number, categoryId: number, limit: number = 4) => {
    const sql = `
      SELECT L.id, L.title, L.price, L.originalPrice, L.createdAt,
             PC.name as conditionName, LT.code as typeCode, LT.name as typeName,
             C.name as categoryName,
             (SELECT url FROM ListingImage WHERE listingId = L.id ORDER BY isPrimary DESC, orderIndex ASC LIMIT 1) as primaryImage
      FROM Listing L
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN Category C ON L.categoryId = C.id
      WHERE L.categoryId = ? AND L.id != ? AND L.statusId = 1
      ORDER BY RANDOM()
      LIMIT ?
    `;
    return getDb().prepare(sql).all(categoryId, listingId, limit);
  },

  getListingsBySeller: (sellerId: string) => {
    const sql = `
      SELECT L.id, L.title, L.price, L.createdAt, L.viewsCount,
             PC.name as conditionName, LT.code as typeCode,
             LS.code as statusCode, LS.name as statusName,
             C.name as categoryName,
             (SELECT url FROM ListingImage WHERE listingId = L.id ORDER BY isPrimary DESC LIMIT 1) as primaryImage
      FROM Listing L
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN ListingStatus LS ON L.statusId = LS.id
      JOIN Category C ON L.categoryId = C.id
      WHERE L.sellerId = ?
      ORDER BY L.createdAt DESC
    `;
    return getDb().prepare(sql).all(sellerId);
  },

  // ==========================================
  // Favorites
  // ==========================================
  getFavorites: (userId: string) => {
    const sql = `
      SELECT F.id as favoriteId, F.createdAt as favoritedAt,
             L.id, L.title, L.price, L.originalPrice, L.createdAt,
             PC.name as conditionName, LT.code as typeCode, LT.name as typeName,
             LS.code as statusCode, LS.name as statusName,
             C.name as categoryName, LOC.city as locationCity,
             (SELECT url FROM ListingImage WHERE listingId = L.id ORDER BY isPrimary DESC LIMIT 1) as primaryImage
      FROM Favorite F
      JOIN Listing L ON F.listingId = L.id
      JOIN ProductCondition PC ON L.conditionId = PC.id
      JOIN ListingType LT ON L.listingTypeId = LT.id
      JOIN ListingStatus LS ON L.statusId = LS.id
      JOIN Category C ON L.categoryId = C.id
      LEFT JOIN ListingLocation LOC ON L.locationId = LOC.id
      WHERE F.userId = ?
      ORDER BY F.createdAt DESC
    `;
    return getDb().prepare(sql).all(userId);
  },

  isFavorite: (userId: string, listingId: number) => {
    const row = getDb().prepare("SELECT id FROM Favorite WHERE userId = ? AND listingId = ?").get(userId, listingId);
    return !!row;
  },

  toggleFavorite: (userId: string, listingId: number) => {
    const d = getDb();
    const existing = d.prepare("SELECT id FROM Favorite WHERE userId = ? AND listingId = ?").get(userId, listingId);
    if (existing) {
      d.prepare("DELETE FROM Favorite WHERE userId = ? AND listingId = ?").run(userId, listingId);
      return false; // removed
    } else {
      d.prepare("INSERT INTO Favorite (userId, listingId) VALUES (?, ?)").run(userId, listingId);
      return true; // added
    }
  },

  // ==========================================
  // Enquiries & Offers
  // ==========================================
  createEnquiry: (data: {
    listingId: number;
    buyerId: string;
    message: string;
    offerPrice?: number | null;
  }) => {
    const d = getDb();
    const listing = d.prepare("SELECT sellerId, title FROM Listing WHERE id = ?").get(data.listingId) as any;
    if (!listing) throw new Error("Listing does not exist");
    if (listing.sellerId === data.buyerId) {
      throw new Error("You cannot submit an enquiry for your own listing");
    }

    let enquiryId = 0;
    const tx = d.transaction(() => {
      const enqRes = d.prepare(`
        INSERT INTO Enquiry (listingId, buyerId, sellerId, message, status)
        VALUES (?, ?, ?, ?, 'PENDING')
      `).run(data.listingId, data.buyerId, listing.sellerId, data.message);
      enquiryId = Number(enqRes.lastInsertRowid);

      // If an offer price is specified, insert into Offer entity
      if (typeof data.offerPrice === "number" && data.offerPrice > 0) {
        d.prepare(`
          INSERT INTO Offer (enquiryId, listingId, buyerId, offerPrice, status)
          VALUES (?, ?, ?, ?, 'PENDING')
        `).run(enquiryId, data.listingId, data.buyerId, data.offerPrice);
      }

      // Track status history
      d.prepare(`
        INSERT INTO EnquiryStatusHistory (enquiryId, oldStatus, newStatus, changedById, note)
        VALUES (?, NULL, 'PENDING', ?, 'Buyer sent initial enquiry')
      `).run(enquiryId, data.buyerId);

      // Create notification for seller
      d.prepare(`
        INSERT INTO Notification (userId, type, title, message, link)
        VALUES (?, 'ENQUIRY_RECEIVED', 'New Enquiry on Your Listing', ?, '/dashboard?tab=enquiries')
      `).run(listing.sellerId, `A student asked about "${listing.title}"`);
    });

    tx();
    return enquiryId;
  },

  getReceivedEnquiries: (sellerId: string) => {
    const sql = `
      SELECT E.*, L.title as listingTitle, L.price as listingPrice,
             U.name as buyerName, U.email as buyerEmail,
             P.avatarUrl as buyerAvatar,
             O.id as offerId, O.offerPrice, O.status as offerStatus, O.sellerNote
      FROM Enquiry E
      JOIN Listing L ON E.listingId = L.id
      JOIN User U ON E.buyerId = U.id
      LEFT JOIN UserProfile P ON U.id = P.userId
      LEFT JOIN Offer O ON E.id = O.enquiryId
      WHERE E.sellerId = ?
      ORDER BY E.createdAt DESC
    `;
    return getDb().prepare(sql).all(sellerId);
  },

  getSentEnquiries: (buyerId: string) => {
    const sql = `
      SELECT E.*, L.title as listingTitle, L.price as listingPrice,
             U.name as sellerName,
             O.id as offerId, O.offerPrice, O.status as offerStatus, O.sellerNote
      FROM Enquiry E
      JOIN Listing L ON E.listingId = L.id
      JOIN User U ON E.sellerId = U.id
      LEFT JOIN Offer O ON E.id = O.enquiryId
      WHERE E.buyerId = ?
      ORDER BY E.createdAt DESC
    `;
    return getDb().prepare(sql).all(buyerId);
  },

  updateEnquiryStatus: (enquiryId: number, status: string, sellerId: string, note?: string) => {
    const d = getDb();
    const existing = d.prepare("SELECT * FROM Enquiry WHERE id = ?").get(enquiryId) as any;
    if (!existing) throw new Error("Enquiry not found");
    if (existing.sellerId !== sellerId && existing.buyerId !== sellerId) {
      throw new Error("Unauthorized");
    }

    const tx = d.transaction(() => {
      d.prepare("UPDATE Enquiry SET status = ?, updatedAt = datetime('now') WHERE id = ?").run(status, enquiryId);
      d.prepare(`
        INSERT INTO EnquiryStatusHistory (enquiryId, oldStatus, newStatus, changedById, note)
        VALUES (?, ?, ?, ?, ?)
      `).run(enquiryId, existing.status, status, sellerId, note || null);

      // Notify the other party
      const notifyUserId = existing.sellerId === sellerId ? existing.buyerId : existing.sellerId;
      d.prepare(`
        INSERT INTO Notification (userId, type, title, message, link)
        VALUES (?, 'ENQUIRY_UPDATE', 'Enquiry Status Updated', ?, '/dashboard?tab=sent-enquiries')
      `).run(notifyUserId, `Your enquiry status was updated to ${status}`);
    });
    tx();
  },

  acceptOffer: (offerId: number, sellerId: string) => {
    const d = getDb();
    const offer = d.prepare(`
      SELECT O.*, L.sellerId, L.title as listingTitle
      FROM Offer O
      JOIN Listing L ON O.listingId = L.id
      WHERE O.id = ?
    `).get(offerId) as any;

    if (!offer) throw new Error("Offer not found");
    if (offer.sellerId !== sellerId) throw new Error("Unauthorized to accept this offer");

    const reservedStatus = d.prepare("SELECT id FROM ListingStatus WHERE code = 'RESERVED'").get() as any;

    const tx = d.transaction(() => {
      // 1. Mark offer accepted
      d.prepare("UPDATE Offer SET status = 'ACCEPTED', updatedAt = datetime('now') WHERE id = ?").run(offerId);

      // 2. Mark parent enquiry accepted
      d.prepare("UPDATE Enquiry SET status = 'ACCEPTED', updatedAt = datetime('now') WHERE id = ?").run(offer.enquiryId);

      // 3. Update listing status to RESERVED
      if (reservedStatus) {
        d.prepare("UPDATE Listing SET statusId = ?, updatedAt = datetime('now') WHERE id = ?").run(reservedStatus.id, offer.listingId);
        d.prepare(`
          INSERT INTO ListingStatusHistory (listingId, newStatusId, changedById, reason)
          VALUES (?, ?, ?, 'Offer accepted from buyer')
        `).run(offer.listingId, reservedStatus.id, sellerId);
      }

      // 4. Notify buyer
      d.prepare(`
        INSERT INTO Notification (userId, type, title, message, link)
        VALUES (?, 'OFFER_ACCEPTED', 'Offer Accepted!', ?, '/dashboard?tab=sent-enquiries')
      `).run(offer.buyerId, `Your offer of $${offer.offerPrice} for "${offer.listingTitle}" was accepted by the seller!`);
    });

    tx();
  },

  rejectOffer: (offerId: number, sellerId: string, note?: string) => {
    const d = getDb();
    const offer = d.prepare(`
      SELECT O.*, L.sellerId, L.title as listingTitle
      FROM Offer O
      JOIN Listing L ON O.listingId = L.id
      WHERE O.id = ?
    `).get(offerId) as any;

    if (!offer) throw new Error("Offer not found");
    if (offer.sellerId !== sellerId) throw new Error("Unauthorized");

    const tx = d.transaction(() => {
      d.prepare("UPDATE Offer SET status = 'REJECTED', sellerNote = ?, updatedAt = datetime('now') WHERE id = ?").run(note || "Offer declined", offerId);
      d.prepare("UPDATE Enquiry SET status = 'REJECTED', updatedAt = datetime('now') WHERE id = ?").run(offer.enquiryId);
      d.prepare(`
        INSERT INTO Notification (userId, type, title, message, link)
        VALUES (?, 'OFFER_REJECTED', 'Offer Declined', ?, '/dashboard?tab=sent-enquiries')
      `).run(offer.buyerId, `Your offer for "${offer.listingTitle}" was declined.`);
    });
    tx();
  },

  // ==========================================
  // Notifications
  // ==========================================
  getUserNotifications: (userId: string) => {
    return getDb().prepare(`
      SELECT * FROM Notification
      WHERE userId = ?
      ORDER BY createdAt DESC
      LIMIT 50
    `).all(userId);
  },

  getUnreadNotificationCount: (userId: string) => {
    const res = getDb().prepare("SELECT COUNT(*) as cnt FROM Notification WHERE userId = ? AND isRead = 0").get(userId) as any;
    return res ? res.cnt : 0;
  },

  markNotificationAsRead: (id: number, userId: string) => {
    getDb().prepare("UPDATE Notification SET isRead = 1 WHERE id = ? AND userId = ?").run(id, userId);
  },

  markAllNotificationsAsRead: (userId: string) => {
    getDb().prepare("UPDATE Notification SET isRead = 1 WHERE userId = ?").run(userId);
  },

  // ==========================================
  // Reports & Moderation
  // ==========================================
  createReport: (data: {
    listingId: number;
    reporterId: string;
    reason: string;
    details?: string;
  }) => {
    const d = getDb();
    d.prepare(`
      INSERT INTO Report (listingId, reporterId, reason, details, status)
      VALUES (?, ?, ?, ?, 'PENDING')
    `).run(data.listingId, data.reporterId, data.reason, data.details || null);
  },

  getReports: (status?: string) => {
    let sql = `
      SELECT R.*, L.title as listingTitle, L.price as listingPrice,
             U.name as reporterName, U.email as reporterEmail
      FROM Report R
      JOIN Listing L ON R.listingId = L.id
      JOIN User U ON R.reporterId = U.id
    `;
    if (status) {
      sql += " WHERE R.status = ? ORDER BY R.createdAt DESC";
      return getDb().prepare(sql).all(status);
    }
    sql += " ORDER BY R.createdAt DESC";
    return getDb().prepare(sql).all();
  },

  updateReportStatus: (reportId: number, status: "RESOLVED" | "DISMISSED", adminId: string, adminNote?: string) => {
    const d = getDb();
    d.prepare(`
      UPDATE Report
      SET status = ?, adminNote = ?, updatedAt = datetime('now')
      WHERE id = ?
    `).run(status, adminNote || null, reportId);

    db.logAdminAction(adminId, status === "RESOLVED" ? "RESOLVE_REPORT" : "DISMISS_REPORT", "REPORT", String(reportId), adminNote);
  },

  logAdminAction: (adminId: string, actionType: string, targetType: string, targetId: string, details?: string) => {
    try {
      getDb().prepare(`
        INSERT INTO AdminAction (adminId, actionType, targetType, targetId, details)
        VALUES (?, ?, ?, ?, ?)
      `).run(adminId, actionType, targetType, targetId, details || null);
    } catch (_) {}
  },

  getAdminActions: (limit: number = 20) => {
    const sql = `
      SELECT A.*, U.name as adminName
      FROM AdminAction A
      JOIN User U ON A.adminId = U.id
      ORDER BY A.createdAt DESC
      LIMIT ?
    `;
    return getDb().prepare(sql).all(limit);
  },

  // ==========================================
  // Dashboard Metrics
  // ==========================================
  getStudentDashboardStats: (userId: string) => {
    const d = getDb();
    const activeListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE sellerId = ? AND statusId = 1").get(userId) as any)?.c || 0;
    const reservedListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE sellerId = ? AND statusId = 2").get(userId) as any)?.c || 0;
    const soldListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE sellerId = ? AND statusId = 3").get(userId) as any)?.c || 0;
    const receivedEnquiries = (d.prepare("SELECT COUNT(*) as c FROM Enquiry WHERE sellerId = ?").get(userId) as any)?.c || 0;
    const sentEnquiries = (d.prepare("SELECT COUNT(*) as c FROM Enquiry WHERE buyerId = ?").get(userId) as any)?.c || 0;
    const favorites = (d.prepare("SELECT COUNT(*) as c FROM Favorite WHERE userId = ?").get(userId) as any)?.c || 0;
    const unreadNotifications = (d.prepare("SELECT COUNT(*) as c FROM Notification WHERE userId = ? AND isRead = 0").get(userId) as any)?.c || 0;

    return {
      activeListings,
      reservedListings,
      soldListings,
      receivedEnquiries,
      sentEnquiries,
      favorites,
      unreadNotifications,
    };
  },

  getAdminDashboardStats: () => {
    const d = getDb();
    const totalUsers = (d.prepare("SELECT COUNT(*) as c FROM User").get() as any)?.c || 0;
    const totalListings = (d.prepare("SELECT COUNT(*) as c FROM Listing").get() as any)?.c || 0;
    const activeListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE statusId = 1").get() as any)?.c || 0;
    const reservedListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE statusId = 2").get() as any)?.c || 0;
    const soldListings = (d.prepare("SELECT COUNT(*) as c FROM Listing WHERE statusId = 3").get() as any)?.c || 0;
    const pendingReports = (d.prepare("SELECT COUNT(*) as c FROM Report WHERE status = 'PENDING'").get() as any)?.c || 0;
    const totalEnquiries = (d.prepare("SELECT COUNT(*) as c FROM Enquiry").get() as any)?.c || 0;

    return {
      totalUsers,
      totalListings,
      activeListings,
      reservedListings,
      soldListings,
      pendingReports,
      totalEnquiries,
    };
  },
};
