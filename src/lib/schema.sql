-- 7C Second Chance Market - Normalized 3NF Relational Schema (SQLite / Better-SQLite3)

PRAGMA foreign_keys = ON;

-- 1. Universities
CREATE TABLE IF NOT EXISTS "University" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  city TEXT NOT NULL,
  domain TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Users
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  passwordHash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'STUDENT',
  isVerified INTEGER NOT NULL DEFAULT 1,
  isActive INTEGER NOT NULL DEFAULT 1,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_user_email" ON "User"(email);
CREATE INDEX IF NOT EXISTS "idx_user_role" ON "User"(role);

-- 3. UserProfiles (1-to-1 normalized user details)
CREATE TABLE IF NOT EXISTS "UserProfile" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT UNIQUE NOT NULL,
  universityId INTEGER,
  studentId TEXT,
  city TEXT,
  avatarUrl TEXT,
  bio TEXT,
  phone TEXT,
  contactPreferences TEXT DEFAULT 'In-app enquiry',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY (universityId) REFERENCES "University"(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "idx_userprofile_user" ON "UserProfile"(userId);
CREATE INDEX IF NOT EXISTS "idx_userprofile_university" ON "UserProfile"(universityId);

-- 4. Categories (Lookup)
CREATE TABLE IF NOT EXISTS "Category" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  icon TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. ListingTypes (Lookup: SALE, FREE, EXCHANGE)
CREATE TABLE IF NOT EXISTS "ListingType" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT
);

-- 6. ProductConditions (Lookup: BRAND_NEW, LIKE_NEW, GOOD, FAIR, NEEDS_REPAIR)
CREATE TABLE IF NOT EXISTS "ProductCondition" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT
);

-- 7. ListingStatuses (Lookup: AVAILABLE, RESERVED, SOLD, INACTIVE)
CREATE TABLE IF NOT EXISTS "ListingStatus" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

-- 8. ListingLocations
CREATE TABLE IF NOT EXISTS "ListingLocation" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  city TEXT NOT NULL,
  campus TEXT,
  building TEXT,
  meetingPreference TEXT
);

-- 9. Listings
CREATE TABLE IF NOT EXISTS "Listing" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL DEFAULT 0,
  originalPrice REAL,
  exchangeDetails TEXT,
  viewsCount INTEGER NOT NULL DEFAULT 0,
  featured INTEGER NOT NULL DEFAULT 0,
  sellerId TEXT NOT NULL,
  categoryId INTEGER NOT NULL,
  conditionId INTEGER NOT NULL,
  listingTypeId INTEGER NOT NULL,
  statusId INTEGER NOT NULL,
  locationId INTEGER,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (sellerId) REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY (categoryId) REFERENCES "Category"(id),
  FOREIGN KEY (conditionId) REFERENCES "ProductCondition"(id),
  FOREIGN KEY (listingTypeId) REFERENCES "ListingType"(id),
  FOREIGN KEY (statusId) REFERENCES "ListingStatus"(id),
  FOREIGN KEY (locationId) REFERENCES "ListingLocation"(id) ON DELETE SET NULL
);
CREATE INDEX IF NOT EXISTS "idx_listing_seller" ON "Listing"(sellerId);
CREATE INDEX IF NOT EXISTS "idx_listing_category" ON "Listing"(categoryId);
CREATE INDEX IF NOT EXISTS "idx_listing_status" ON "Listing"(statusId);
CREATE INDEX IF NOT EXISTS "idx_listing_type" ON "Listing"(listingTypeId);
CREATE INDEX IF NOT EXISTS "idx_listing_price" ON "Listing"(price);
CREATE INDEX IF NOT EXISTS "idx_listing_created" ON "Listing"(createdAt);

-- 10. ListingImages (1NF atomic images)
CREATE TABLE IF NOT EXISTS "ListingImage" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listingId INTEGER NOT NULL,
  url TEXT NOT NULL,
  altText TEXT,
  isPrimary INTEGER NOT NULL DEFAULT 0,
  orderIndex INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_listingimage_listing" ON "ListingImage"(listingId);

-- 11. Favorites (Junction table with composite uniqueness)
CREATE TABLE IF NOT EXISTS "Favorite" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL,
  listingId INTEGER NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(userId, listingId),
  FOREIGN KEY (userId) REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_favorite_user" ON "Favorite"(userId);
CREATE INDEX IF NOT EXISTS "idx_favorite_listing" ON "Favorite"(listingId);

-- 12. Enquiries
CREATE TABLE IF NOT EXISTS "Enquiry" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listingId INTEGER NOT NULL,
  buyerId TEXT NOT NULL,
  sellerId TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE,
  FOREIGN KEY (buyerId) REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY (sellerId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_enquiry_listing" ON "Enquiry"(listingId);
CREATE INDEX IF NOT EXISTS "idx_enquiry_buyer" ON "Enquiry"(buyerId);
CREATE INDEX IF NOT EXISTS "idx_enquiry_seller" ON "Enquiry"(sellerId);

-- 13. Offers
CREATE TABLE IF NOT EXISTS "Offer" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enquiryId INTEGER NOT NULL,
  listingId INTEGER NOT NULL,
  buyerId TEXT NOT NULL,
  offerPrice REAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING',
  sellerNote TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (enquiryId) REFERENCES "Enquiry"(id) ON DELETE CASCADE,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE,
  FOREIGN KEY (buyerId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_offer_enquiry" ON "Offer"(enquiryId);
CREATE INDEX IF NOT EXISTS "idx_offer_listing" ON "Offer"(listingId);
CREATE INDEX IF NOT EXISTS "idx_offer_buyer" ON "Offer"(buyerId);

-- 14. Notifications
CREATE TABLE IF NOT EXISTS "Notification" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  userId TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  isRead INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_notification_user" ON "Notification"(userId);
CREATE INDEX IF NOT EXISTS "idx_notification_read" ON "Notification"(isRead);

-- 15. Reports
CREATE TABLE IF NOT EXISTS "Report" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listingId INTEGER NOT NULL,
  reporterId TEXT NOT NULL,
  reason TEXT NOT NULL,
  details TEXT,
  status TEXT NOT NULL DEFAULT 'PENDING',
  adminNote TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE,
  FOREIGN KEY (reporterId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_report_listing" ON "Report"(listingId);
CREATE INDEX IF NOT EXISTS "idx_report_reporter" ON "Report"(reporterId);
CREATE INDEX IF NOT EXISTS "idx_report_status" ON "Report"(status);

-- 16. ListingStatusHistory
CREATE TABLE IF NOT EXISTS "ListingStatusHistory" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  listingId INTEGER NOT NULL,
  oldStatusId INTEGER,
  newStatusId INTEGER NOT NULL,
  changedById TEXT NOT NULL,
  reason TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (listingId) REFERENCES "Listing"(id) ON DELETE CASCADE,
  FOREIGN KEY (newStatusId) REFERENCES "ListingStatus"(id),
  FOREIGN KEY (changedById) REFERENCES "User"(id)
);
CREATE INDEX IF NOT EXISTS "idx_listing_history" ON "ListingStatusHistory"(listingId);

-- 17. EnquiryStatusHistory
CREATE TABLE IF NOT EXISTS "EnquiryStatusHistory" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  enquiryId INTEGER NOT NULL,
  oldStatus TEXT,
  newStatus TEXT NOT NULL,
  changedById TEXT NOT NULL,
  note TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (enquiryId) REFERENCES "Enquiry"(id) ON DELETE CASCADE,
  FOREIGN KEY (changedById) REFERENCES "User"(id)
);
CREATE INDEX IF NOT EXISTS "idx_enquiry_history" ON "EnquiryStatusHistory"(enquiryId);

-- 18. UserSessions
CREATE TABLE IF NOT EXISTS "UserSession" (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  sessionToken TEXT UNIQUE NOT NULL,
  expiresAt DATETIME NOT NULL,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (userId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_session_token" ON "UserSession"(sessionToken);

-- 19. PasswordResetTokens
CREATE TABLE IF NOT EXISTS "PasswordResetToken" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expiresAt DATETIME NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_pw_token" ON "PasswordResetToken"(token);

-- 20. EmailVerificationTokens
CREATE TABLE IF NOT EXISTS "EmailVerificationToken" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL,
  token TEXT UNIQUE NOT NULL,
  expiresAt DATETIME NOT NULL,
  used INTEGER NOT NULL DEFAULT 0,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "idx_verify_token" ON "EmailVerificationToken"(token);

-- 21. AdminActions
CREATE TABLE IF NOT EXISTS "AdminAction" (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  adminId TEXT NOT NULL,
  actionType TEXT NOT NULL,
  targetType TEXT NOT NULL,
  targetId TEXT NOT NULL,
  details TEXT,
  createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (adminId) REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "idx_admin_action" ON "AdminAction"(adminId);
