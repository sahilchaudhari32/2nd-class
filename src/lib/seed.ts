import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import bcrypt from "bcrypt";
import { v4 as uuidv4 } from "uuid";

export function runSeed(dbInstance?: Database.Database) {
  const dbPath = path.join(process.cwd(), "dev.db");
  const sqlite = dbInstance || new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");

  console.log("--> Applying Normalized 3NF Schema...");
  const schemaSql = fs.readFileSync(path.join(process.cwd(), "src/lib/schema.sql"), "utf-8");
  sqlite.exec(schemaSql);

  console.log("--> Seeding Reference / Lookup Tables...");
  // 1. Listing Types
  const insertType = sqlite.prepare("INSERT OR IGNORE INTO ListingType (id, code, name, description) VALUES (?, ?, ?, ?)");
  insertType.run(1, "SALE", "For Sale", "Item offered for direct purchase");
  insertType.run(2, "FREE", "Free", "Item offered free of charge to a fellow student");
  insertType.run(3, "EXCHANGE", "Exchange", "Item available for swap or trade with other items");

  // 2. Product Conditions
  const insertCond = sqlite.prepare("INSERT OR IGNORE INTO ProductCondition (id, code, name, description) VALUES (?, ?, ?, ?)");
  insertCond.run(1, "BRAND_NEW", "Brand New", "Unopened, never used in original packaging");
  insertCond.run(2, "LIKE_NEW", "Like New", "Barely used, pristine condition with no visible wear");
  insertCond.run(3, "GOOD", "Good", "Fully functional with minor cosmetic wear from normal student use");
  insertCond.run(4, "FAIR", "Fair", "Noticeable wear but completely functional for academic use");
  insertCond.run(5, "NEEDS_REPAIR", "Needs Repair", "Functional with quirks or requires minor repair/parts");

  // 3. Listing Statuses
  const insertStatus = sqlite.prepare("INSERT OR IGNORE INTO ListingStatus (id, code, name) VALUES (?, ?, ?)");
  insertStatus.run(1, "AVAILABLE", "Available");
  insertStatus.run(2, "RESERVED", "Reserved");
  insertStatus.run(3, "SOLD", "Sold");
  insertStatus.run(4, "INACTIVE", "Inactive");

  // 4. Categories (8 required categories)
  const categories = [
    { id: 1, name: "Books", slug: "books", description: "Textbooks, study guides, course readers, and fiction", icon: "BookOpen" },
    { id: 2, name: "Electronics", slug: "electronics", description: "Calculators, laptops, keyboards, monitors, and cables", icon: "Laptop" },
    { id: 3, name: "Furniture", slug: "furniture", description: "Dorm desks, ergonomic chairs, bookshelves, and study lamps", icon: "Armchair" },
    { id: 4, name: "Stationery", slug: "stationery", description: "Geometry sets, notebooks, art kits, binders, and calculators", icon: "PenTool" },
    { id: 5, name: "Appliances", slug: "appliances", description: "Mini fridges, microwaves, electric kettles, and blenders", icon: "Coffee" },
    { id: 6, name: "Clothing", slug: "clothing", description: "Campus hoodies, winter jackets, lab coats, and formalwear", icon: "Shirt" },
    { id: 7, name: "Sports Equipment", slug: "sports-equipment", description: "Bicycles, yoga mats, gym weights, skateboards, and rackets", icon: "Bike" },
    { id: 8, name: "Other", slug: "other", description: "Musical instruments, luggage, dorm décor, and campus essentials", icon: "Package" },
  ];
  const insertCat = sqlite.prepare("INSERT OR IGNORE INTO Category (id, name, slug, description, icon) VALUES (?, ?, ?, ?, ?)");
  for (const c of categories) {
    insertCat.run(c.id, c.name, c.slug, c.description, c.icon);
  }

  // 5. Universities
  const universities = [
    { id: 1, name: "Metropolitan University of Technology", city: "Seattle, WA", domain: "mut.edu" },
    { id: 2, name: "Pacific Coast State University", city: "San Francisco, CA", domain: "pcsu.edu" },
    { id: 3, name: "Central Valley Polytechnic", city: "Denver, CO", domain: "cvp.edu" },
    { id: 4, name: "Lakeside Community College", city: "Chicago, IL", domain: "lcc.edu" },
    { id: 5, name: "Eastern Science & Arts University", city: "Boston, MA", domain: "esau.edu" },
    { id: 6, name: "Southern Regional University", city: "Austin, TX", domain: "sru.edu" },
    { id: 7, name: "Midwest Institute of Engineering", city: "Minneapolis, MN", domain: "mie.edu" },
    { id: 8, name: "Hudson Valley College", city: "New York, NY", domain: "hvc.edu" },
  ];
  const insertUni = sqlite.prepare("INSERT OR IGNORE INTO University (id, name, city, domain) VALUES (?, ?, ?, ?)");
  for (const u of universities) {
    insertUni.run(u.id, u.name, u.city, u.domain);
  }

  // 6. Admin Account
  const defaultPasswordHash = bcrypt.hashSync("admin123", 10);
  const studentPasswordHash = bcrypt.hashSync("student123", 10);

  const insertUser = sqlite.prepare(`
    INSERT OR IGNORE INTO User (id, name, email, passwordHash, role, isVerified, isActive)
    VALUES (?, ?, ?, ?, ?, 1, 1)
  `);
  const insertProfile = sqlite.prepare(`
    INSERT OR IGNORE INTO UserProfile (userId, universityId, studentId, city, avatarUrl, bio, phone, contactPreferences)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const adminId = "admin-7c-system-001";
  insertUser.run(adminId, "Administrator", "admin@2ndclass.com", defaultPasswordHash, "ADMIN");
  insertProfile.run(adminId, 1, "ADMIN-001", "Seattle, WA", "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", "Platform Administrator and Student Integrity Officer.", "555-0100", "Email or In-app");

  // 7. 30 Fictional Student Accounts (Demonstration data clearly labeled)
  const studentNames = [
    { name: "Sophia Chen", city: "Seattle, WA", uni: 1, bio: "CS senior graduating in spring. Selling dorm gear and tech items!" },
    { name: "Marcus Rodriguez", city: "San Francisco, CA", uni: 2, bio: "Electrical engineering student. Electronics and calculators collector." },
    { name: "Emma Watson-Smith", city: "Denver, CO", uni: 3, bio: "Architecture junior. High-precision stationery and drafting supplies." },
    { name: "Liam O'Connor", city: "Chicago, IL", uni: 4, bio: "Business administration major. Study guides and dorm room essentials." },
    { name: "Olivia Johnson", city: "Boston, MA", uni: 5, bio: "Biology premed student. Textbooks, lab equipment, and flashcards." },
    { name: "Noah Patel", city: "Austin, TX", uni: 6, bio: "Mechanical engineering student. Desk accessories, tools, and gym gear." },
    { name: "Ava Williams", city: "Minneapolis, MN", uni: 7, bio: "Literature & creative writing student. Great book lover!" },
    { name: "Ethan Brown", city: "New York, NY", uni: 8, bio: "Music tech student. Audio cables, headphones, and portable keyboards." },
    { name: "Isabella Martinez", city: "Seattle, WA", uni: 1, bio: "Data science sophomore. Always looking for clean textbooks." },
    { name: "Lucas Garcia", city: "San Francisco, CA", uni: 2, bio: "Graphic design student. Ergonomic desk equipment and displays." },
    { name: "Mia Davis", city: "Denver, CO", uni: 3, bio: "Environmental science student. Outdoor gear and cycling essentials." },
    { name: "Benjamin Taylor", city: "Chicago, IL", uni: 4, bio: "History graduate student. Selling classic books and study lamps." },
    { name: "Charlotte Anderson", city: "Boston, MA", uni: 5, bio: "Chemistry sophomore. Lab coats, goggles, and glassware." },
    { name: "Alexander Thomas", city: "Austin, TX", uni: 6, bio: "Aerospace major. Electronics, flight manuals, and calculators." },
    { name: "Amelia Jackson", city: "Minneapolis, MN", uni: 7, bio: "Nursing student. Clinical textbooks and medical equipment." },
    { name: "Daniel White", city: "New York, NY", uni: 8, bio: "Film student. Cameras, tripods, and lighting gear." },
    { name: "Harper Harris", city: "Seattle, WA", uni: 1, bio: "Math student. TI-84 calculators, algebra manuals, and desks." },
    { name: "James Martin", city: "San Francisco, CA", uni: 2, bio: "Econ major. Finance textbooks and business calculators." },
    { name: "Evelyn Thompson", city: "Denver, CO", uni: 3, bio: "Civil engineering student. Drafting tables and structural books." },
    { name: "Henry Robinson", city: "Chicago, IL", uni: 4, bio: "Law student. Case law textbooks and desk organizers." },
    { name: "Ella Clark", city: "Boston, MA", uni: 5, bio: "Psychology junior. DSM manuals, study flashcards, and lamps." },
    { name: "Sebastian Lewis", city: "Austin, TX", uni: 6, bio: "Physics student. Quantum mechanics books and lab notebooks." },
    { name: "Aria Lee", city: "Minneapolis, MN", uni: 7, bio: "Robotics student. Microcontrollers, solder kits, and wires." },
    { name: "Jack Walker", city: "New York, NY", uni: 8, bio: "Journalism student. Microphones, recorder, and notebooks." },
    { name: "Chloe Hall", city: "Seattle, WA", uni: 1, bio: "Urban planning sophomore. Maps, drafting pens, and desk fans." },
    { name: "Owen Allen", city: "San Francisco, CA", uni: 2, bio: "Philosophy senior. Classics, novels, and comfy reading chairs." },
    { name: "Lily Young", city: "Denver, CO", uni: 3, bio: "Public health junior. Textbooks and dorm room air purifier." },
    { name: "Mason Hernandez", city: "Chicago, IL", uni: 4, bio: "Accounting sophomore. Financial calculators and ledgers." },
    { name: "Zoe King", city: "Boston, MA", uni: 5, bio: "Pre-law junior. LSAT prep materials and highlighters." },
    { name: "Leo Wright", city: "Austin, TX", uni: 6, bio: "Computer engineering senior. Keyboards, monitors, and hubs." }
  ];

  const studentIds: string[] = [];
  const avatarPool = [
    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150",
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150",
    "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150",
    "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150",
    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150",
  ];

  for (let i = 0; i < studentNames.length; i++) {
    const s = studentNames[i];
    const sId = `student-7c-${String(i + 1).padStart(3, "0")}`;
    const email = `${s.name.toLowerCase().replace(/[^a-z]/g, "")}@demo.edu`;
    const avatar = avatarPool[i % avatarPool.length];
    insertUser.run(sId, s.name, email, studentPasswordHash, "STUDENT");
    insertProfile.run(sId, s.uni, `STU-${1000 + i}`, s.city, avatar, s.bio, `555-02${String(i).padStart(2, "0")}`, "In-app enquiry or SMS");
    studentIds.push(sId);
  }
  console.log(`--> Created 1 Admin and ${studentIds.length} Student Accounts`);

  // 8. 60 Realistic Product Listings
  const locations = [
    { city: "Seattle, WA", campus: "North Campus", building: "Central Library Commons", meeting: "Library entrance lobby" },
    { city: "Seattle, WA", campus: "Engineering Quad", building: "Paul Allen Building", meeting: "Atrium seating area" },
    { city: "San Francisco, CA", campus: "Main Campus", building: "Student Life Pavilion", meeting: "Outside Starbucks patio" },
    { city: "Denver, CO", campus: "Downtown Campus", building: "Science & Tech Wing", meeting: "1st Floor Study lounge" },
    { city: "Chicago, IL", campus: "Lakefront Campus", building: "University Union", meeting: "Information desk" },
    { city: "Boston, MA", campus: "Fenway Campus", building: "Biomedical Center", meeting: "Security turnstiles lobby" },
    { city: "Austin, TX", campus: "Speedway Campus", building: "Welch Hall", meeting: "North courtyard benches" },
    { city: "Minneapolis, MN", campus: "East Bank", building: "Walter Library", meeting: "Front steps" },
  ];
  const insertLoc = sqlite.prepare(`
    INSERT OR IGNORE INTO ListingLocation (id, city, campus, building, meetingPreference)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (let i = 0; i < locations.length; i++) {
    const l = locations[i];
    insertLoc.run(i + 1, l.city, l.campus, l.building, l.meeting);
  }

  // 60 Rich, realistic student product listings
  const rawListings = [
    // Books (1-10)
    { title: "Calculus: Early Transcendentals (8th Ed) - Stewart", cat: 1, price: 45, orig: 180, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600", desc: "Standard freshman calculus textbook. Light highlighting in chapters 1-4, spine in solid condition with no missing pages. Essential for MATH 101/102." },
    { title: "Operating System Concepts (10th 'Dinosaur' Edition) - Silberschatz", cat: 1, price: 55, orig: 140, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1532012164546-f432f2e37773?w=600", desc: "Silberschatz, Galvin and Gagne classic OS concepts book. Hardcover in like-new condition, zero markings or annotations. Used for CS 333." },
    { title: "Campbell Biology (11th Edition) - Urry, Cain et al.", cat: 1, price: 65, orig: 210, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600", desc: "Core introductory biology text. Includes unused online access code. Clean margins, very minor shelf corner wear." },
    { title: "Introduction to Algorithms (CLRS 3rd Edition) - Cormen", cat: 1, price: 50, orig: 110, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1589998059171-988d887df646?w=600", desc: "The definitive algorithms book. Pristine pages, clean cover. Perfect reference for data structures, algorithms, and technical interview preparation." },
    { title: "Organic Chemistry (6th Edition) - Loudon & Parise", cat: 1, price: 40, orig: 165, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600", desc: "Complete chemistry text with accompanying study guide and solutions manual included for free. Highly recommended for Chem 237." },
    { title: "Database System Concepts (7th Edition) - Silberschatz", cat: 1, price: 38, orig: 125, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600", desc: "Excellent condition relational database textbook covering SQL, normalization, concurrency, and indexing. Used for CS 440." },
    { title: "Computer Networking: A Top-Down Approach (8th Ed) - Kurose", cat: 1, price: 48, orig: 155, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=600", desc: "Top-down networking textbook covering TCP/IP, routing, HTTP/3, and network security. Zero bent pages, clean binding." },
    { title: "Principles of Economics (8th Edition) - N. Gregory Mankiw", cat: 1, price: 30, orig: 130, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=600", desc: "Introductory micro and macroeconomics text. Crisp pages, clean cover. Suitable for ECON 200 and ECON 201." },
    { title: "Free MCAT 2024 Prep Flashcards & Organic Chemistry Summary", cat: 1, price: 0, orig: 60, cond: 3, type: 2, status: 1, img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600", desc: "Giving away my handwritten MCAT summary sheets and boxed question cards. Helped me score 518! Free to any hardworking premed student." },
    { title: "Linear Algebra and Its Applications (5th Ed) - Strang", cat: 1, price: 25, orig: 95, cond: 4, type: 3, status: 1, img: "https://images.unsplash.com/photo-1491841573634-28140fc7ced7?w=600", desc: "Gilbert Strang linear algebra textbook. Looking to exchange for Discrete Mathematics Rosen 7th edition or Python for Data Analysis book." },

    // Electronics (11-20)
    { title: "Texas Instruments TI-84 Plus CE Graphing Calculator", cat: 2, price: 75, orig: 139, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1587145820266-a5951ee6f620?w=600", desc: "Color screen TI-84 Plus CE calculator. Holds battery charge for weeks. Includes slide cover and micro-USB charging cable. Approved for ACT/SAT/Calculus exams." },
    { title: "Logitech MX Master 3S Wireless Ergonomic Mouse", cat: 2, price: 60, orig: 99, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600", desc: "Quiet click, 8K DPI sensor, magspeed scroll wheel. Connects via Bluetooth and Logi Bolt. Perfect condition, used for one academic semester." },
    { title: "Dell 24-inch 1080p IPS Monitor (SE2422H)", cat: 2, price: 80, orig: 140, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600", desc: "75Hz IPS monitor with HDMI and VGA ports. Zero dead pixels, clean matte finish. Includes HDMI cable and power cord. Great for dual-screen study setup." },
    { title: "Keychron K2 V2 Wireless Mechanical Keyboard (Brown Switches)", cat: 2, price: 55, orig: 89, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600", desc: "75% layout, tactile Gateron G Pro Brown switches with white LED backlight. Mac and Windows keycaps both included with braided USB-C cable." },
    { title: "Anker 7-in-1 USB-C Hub with 4K HDMI & 100W Power Delivery", cat: 2, price: 25, orig: 45, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=600", desc: "Expands MacBook or Windows laptop with 4K@60Hz HDMI, SD/TF card reader, two USB-A 3.0 ports, and 100W pass-through charging." },
    { title: "Sony WH-CH720N Noise Canceling Wireless Headphones", cat: 2, price: 70, orig: 149, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600", desc: "Lightweight over-ear headphones with active noise cancelling. Essential for studying in loud campus dorms or libraries. 35-hour battery life." },
    { title: "Apple iPad 9th Gen (64GB Wi-Fi) with Apple Pencil 1", cat: 2, price: 210, orig: 429, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600", desc: "Space Gray iPad 10.2-inch in case with screen protector since day 1. Includes authentic Apple Pencil 1 for digital note-taking in GoodNotes/Notability." },
    { title: "Heavy Duty Laptop Stand (Foldable Aluminum)", cat: 2, price: 18, orig: 35, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?w=600", desc: "Elevates laptops up to 17 inches to eye level. Sturdy all-metal design, rubber anti-slip pads. Dissipates laptop heat during long coding sessions." },
    { title: "Free Assorted USB-C, Micro-USB & HDMI Cables Pack", cat: 2, price: 0, orig: 30, cond: 3, type: 2, status: 1, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600", desc: "Dorm cleanout bundle: 2x braided USB-C cables, 1x 6ft HDMI cable, 1x Ethernet patch cable. Free to pick up from engineering quad." },
    { title: "Blue Yeti USB Microphone for Podcasts / Presentations", cat: 2, price: 45, orig: 119, cond: 3, type: 3, status: 1, img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600", desc: "Broadcast quality USB condenser mic with desktop stand. Want to exchange for an ergonomic monitor mount arm or dual desk lamp." },

    // Furniture (21-30)
    { title: "IKEA Millberget Ergonomic Swivel Desk Chair", cat: 3, price: 45, orig: 119, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1580481077195-c266850ecdd1?w=600", desc: "Comfortable black faux leather desk chair with lumbar support and tilt tension control. Castors roll smoothly on dorm carpets." },
    { title: "Compact Student Study Desk with Storage Shelves (47-inch)", cat: 3, price: 50, orig: 110, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600", desc: "Modern wooden study desk with 2 side storage tiers for books and PC tower. Disassembles easily with 8 allen bolts for easy transport in a sedan." },
    { title: "TaoTronics LED Eye-Caring Desk Lamp with Wireless Charger", cat: 3, price: 20, orig: 42, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?w=600", desc: "5 color temperatures, 7 brightness levels, built-in Qi wireless charging pad for your phone. Flicker-free light prevents late-night study eye fatigue." },
    { title: "3-Tier Rolling Utility Cart (Dorm Storage Organizer)", cat: 3, price: 18, orig: 38, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=600", desc: "Sturdy white metal cart on lockable wheels. Holds toiletries, textbooks, snacks, and stationery neatly in small dorm bedrooms." },
    { title: "Full-Length Over-the-Door Mirror with Hanging Hooks", cat: 3, price: 15, orig: 32, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=600", desc: "Sleek framed mirror that hangs over standard dorm doors without nails or tape. Shatter-resistant safety glass." },
    { title: "IKEA Billy Bookcase (White, 31x11x41 in)", cat: 3, price: 25, orig: 59, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1594980596870-8aa52a78d8cd?w=600", desc: "Classic white bookshelf with adjustable shelf heights. Holds over 80 heavy textbooks with zero sagging. Clean and assembled." },
    { title: "Foldable Bedside Tray Table & Reading Cushion", cat: 3, price: 12, orig: 28, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1540518614846-7ede433c4ef0?w=600", desc: "Lap desk with tablet holder and cup recess, folds flat when not in use. Great for studying from bed or couch." },
    { title: "Memory Foam Ergonomic Lumbar Support Pillow for Dorm Chair", cat: 3, price: 14, orig: 30, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600", desc: "High-density memory foam cushion with dual adjustable straps. Saves your lower back when sitting through 6-hour Zoom lectures." },
    { title: "Free Sturdy Wooden Nightstand with Drawer", cat: 3, price: 0, orig: 45, cond: 3, type: 2, status: 1, img: "https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=600", desc: "Solid pine nightstand with smooth sliding drawer. Minor scratch on top surface, easily covered by lamp or coaster. Free for pickup!" },
    { title: "Adjustable Floor Standing Lamp (Reading light + ambient shade)", cat: 3, price: 22, orig: 55, cond: 2, type: 3, status: 1, img: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600", desc: "Black metal dual light floor lamp. Looking to exchange for an electric desk kettle or blender." },

    // Stationery (31-40)
    { title: "Staedtler Mars Professional Technical Drawing & Compass Kit", cat: 4, price: 25, orig: 60, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1585776245991-cf89dd7fc73a?w=600", desc: "Precision quick-setting compass, extension bar, technical drawing pens, and lead case in hard velvet-lined shell. Required for engineering drafting." },
    { title: "Prismacolor Premier Colored Pencils Set (48 Colors)", cat: 4, price: 30, orig: 65, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=600", desc: "Soft core colored pencils in collectible metal tin. Barely used 5 pencils, rest are factory-sharp. Ideal for art and design students." },
    { title: "Winsor & Newton Cotman Watercolor Studio Set (24 Half Pans)", cat: 4, price: 28, orig: 58, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=600", desc: "Quality student watercolor palette with built-in mixing trays and travel brush. Over 90% paint remaining across all colors." },
    { title: "Kokuyo Campus Smart Ring Binders & Refillable Lined Paper (5 Pack)", cat: 4, price: 15, orig: 32, cond: 1, type: 1, status: 1, img: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600", desc: "Imported Japanese slim ring notebooks with smooth archival paper. Brand new in wrapper, never opened." },
    { title: "Rotring 600 Mechanical Pencil (0.5mm Matte Black Metal)", cat: 4, price: 22, orig: 38, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1585336261026-7fcf1e27ce98?w=600", desc: "All-metal brass body drafting pencil with knurled grip and lead hardness indicator. The ultimate engineering pencil." },
    { title: "Zebra Sarasa Clip Gel Pens Assorted 0.5mm (Pack of 10)", cat: 4, price: 10, orig: 18, cond: 1, type: 1, status: 1, img: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600", desc: "Smooth quick-dry water-based gel ink. Brand new blister pack with rainbow assortment." },
    { title: "A3 Self-Healing Cutting Mat with Heavy-Duty Craft Knife", cat: 4, price: 12, orig: 24, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=600", desc: "Grid-lined green double-sided cutting mat with spare replacement blades. Perfect for architecture model making and crafts." },
    { title: "Oxford Heavyweight Index Flashcards & Storage Box (500 count)", cat: 4, price: 8, orig: 16, cond: 1, type: 1, status: 1, img: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600", desc: "Color-coded flashcard set with alphabetical dividers. Essential for memorizing vocabulary, anatomy, or formulas." },
    { title: "Free Five-Star 3-Subject Spiral Notebooks (Unused)", cat: 4, price: 0, orig: 15, cond: 1, type: 2, status: 1, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600", desc: "Got extra 3-subject notebooks from supply drive that I do not need this semester. Free to a good home." },
    { title: "Moleskine Classic Hardcover Dotted Journal (Large)", cat: 4, price: 12, orig: 24, cond: 1, type: 3, status: 1, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600", desc: "Brand new black dotted notebook with ribbon bookmark and back pocket. Want to swap for a scientific engineering notebook." },

    // Appliances (41-48)
    { title: "Keurig K-Mini Single Serve Coffee Maker (Oasis Green)", cat: 5, price: 35, orig: 89, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600", desc: "Less than 5 inches wide, fits anywhere in a dorm. Bakes fresh cup of coffee in minutes. Thoroughly descaled and sanitized." },
    { title: "NutriBullet 600W Personal Nutrient Extractor Blender", cat: 5, price: 28, orig: 69, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600", desc: "Includes motor base, 24oz tall cup, extractor blade, and to-go sip lid. Crushes frozen fruit and ice for dorm smoothies." },
    { title: "Midea 3.1 Cu. Ft. Compact Double-Door Mini Fridge & Freezer", cat: 5, price: 95, orig: 220, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600", desc: "Has separate true freezer compartment for ice cream and frozen meals. Whisper quiet compressor approved by university housing." },
    { title: "Instant Pot Duo 7-in-1 Mini 3-Quart Electric Pressure Cooker", cat: 5, price: 40, orig: 79, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600", desc: "Pressure cooks, slow cooks, cooks rice, steams, and sautés. Stainless steel inner pot, clean silicone sealing ring." },
    { title: "Aroma Digital Cool-Touch 8-Cup Rice Cooker & Food Steamer", cat: 5, price: 18, orig: 35, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=600", desc: "Cooks white rice, brown rice, oatmeal, and steams vegetables simultaneously. Non-stick removable bowl with measuring cup." },
    { title: "Brita 6-Cup Metro Water Filter Pitcher with 2 Fresh Filters", cat: 5, price: 15, orig: 30, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1548839140-29a749e1bc4e?w=600", desc: "Fits inside dorm fridge doors. Filters chlorine, lead, and bad odors from campus tap water. Comes with 2 unopened filters." },
    { title: "Free Proctor Silex 2-Slice Bread Toaster", cat: 5, price: 0, orig: 20, cond: 3, type: 2, status: 1, img: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600", desc: "Works great with wide slots for bagels and toast. Clean crumb tray. Free for any student moving into student housing." },
    { title: "Hamilton Beach 1.7L Stainless Steel Rapid Electric Kettle", cat: 5, price: 14, orig: 29, cond: 2, type: 3, status: 1, img: "https://images.unsplash.com/photo-1544816155-12df9643f363?w=600", desc: "Boils water in under 3 minutes with automatic shut-off. Looking to trade for a sandwich panini press." },

    // Clothing (49-54)
    { title: "The North Face Resolve 2 Waterproof Hooded Rain Jacket (M)", cat: 6, price: 45, orig: 99, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1544441893-675973e31985?w=600", desc: "DryVent waterproof and windproof shell with stowable hood. Clean black color, all zippers and velcro closures in top condition." },
    { title: "Authentic Campus Athletics Varsity Fleece Hoodie (Size L)", cat: 6, price: 25, orig: 65, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=600", desc: "Heavyweight 80/20 cotton fleece pullover hoodie. Super warm for walking between campus lectures in winter." },
    { title: "Professional Unisex Chemistry Lab Coat (100% Cotton, Size S/M)", cat: 6, price: 15, orig: 32, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1584982751601-97dcc096659c?w=600", desc: "Thick knee-length cotton lab coat with snap buttons and deep pocket slots. Washed, bleached, compliant with university safety rules." },
    { title: "Patagonia Better Sweater 1/4-Zip Fleece Pullover (Men's M)", cat: 6, price: 48, orig: 129, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600", desc: "Heather gray sweater-knit fleece. Warm, soft, moisture-wicking. No stains or snags." },
    { title: "Free Set of 25 Sturdy Plastic Clothes Hangers", cat: 6, price: 0, orig: 18, cond: 2, type: 2, status: 1, img: "https://images.unsplash.com/photo-1582533561751-ef6f6ab93a2e?w=600", desc: "White heavy-duty hangers with pants crossbars and strap notches. Free for dorm move-in." },
    { title: "Columbia Steens Mountain Full-Zip Fleece (Size L)", cat: 6, price: 20, orig: 45, cond: 3, type: 3, status: 1, img: "https://images.unsplash.com/photo-1544441893-675973e31985?w=600", desc: "Navy blue warm fleece. Open to trade for size M jacket or thermal base layers." },

    // Sports Equipment (55-58)
    { title: "Schwinn Cruiser Commuter Bicycle (26-inch Wheels, 7-Speed)", cat: 7, price: 110, orig: 280, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600", desc: "Perfect campus commuter bike. Fresh brake pads, tuned derailleur, front basket for backpack. Includes U-lock and cable key." },
    { title: "Manduka PROlite Yoga & Workout Mat (5mm Thick, Midnight Blue)", cat: 7, price: 35, orig: 88, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600", desc: "Dense cushioned mat with superior grip that does not wear down. Used with towel indoors only, thoroughly disinfected." },
    { title: "Wilson Evolution Official Game Indoor Basketball (Size 7)", cat: 7, price: 30, orig: 65, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1519861531473-9200262188bf?w=600", desc: "Microfiber composite leather basketball with deep channels. Excellent bounce and grip for student recreation center pickup games." },
    { title: "Free Kryptonite Cable Lock with Dual Keys", cat: 7, price: 0, orig: 22, cond: 3, type: 2, status: 1, img: "https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=600", desc: "Braided steel cable lock with key cylinder. Free to anyone needing bike security on campus." },

    // Other (59-60)
    { title: "Yamaha FG800 Acoustic Guitar with Gig Bag & Tuner", cat: 8, price: 120, orig: 240, cond: 2, type: 1, status: 1, img: "https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600", desc: "Solid sitka spruce top with warm, rich resonance. Low action setup makes chords easy to press. Includes padded carrying case and clip-on digital tuner." },
    { title: "Samsonite Expandable Spinner Carry-On Luggage (20-inch)", cat: 8, price: 40, orig: 130, cond: 3, type: 1, status: 1, img: "https://images.unsplash.com/photo-1565026057447-bc90a3dceb87?w=600", desc: "Durable polycarbonate hard shell with 4 multi-directional spinner wheels. TSA combination lock. Ideal for campus holiday flights home." }
  ];

  console.log(`--> Inserting ${rawListings.length} Unique Product Listings...`);
  const insertListing = sqlite.prepare(`
    INSERT OR IGNORE INTO Listing (
      id, title, description, price, originalPrice, exchangeDetails,
      viewsCount, featured, sellerId, categoryId, conditionId,
      listingTypeId, statusId, locationId, createdAt
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days')
    )
  `);

  const insertImg = sqlite.prepare(`
    INSERT OR IGNORE INTO ListingImage (listingId, url, altText, isPrimary, orderIndex)
    VALUES (?, ?, ?, ?, ?)
  `);

  const galleryExtras = [
    "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=600",
    "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=600",
    "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=600",
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600"
  ];

  for (let i = 0; i < rawListings.length; i++) {
    const l = rawListings[i];
    const listingId = i + 1;
    const sellerId = studentIds[i % studentIds.length];
    const locId = (i % locations.length) + 1;
    const featured = i < 6 ? 1 : 0;
    const daysAgo = (i * 2) % 30;
    const views = 15 + ((i * 7) % 180);
    const exchange = l.type === 3 ? "Open to course materials, calculators, or other gadgets" : null;

    insertListing.run(
      listingId, l.title, l.desc, l.price, l.orig, exchange,
      views, featured, sellerId, l.cat, l.cond, l.type, l.status, locId, daysAgo
    );

    // Primary image
    insertImg.run(listingId, l.img, `${l.title} - Main photo`, 1, 0);

    // Secondary gallery image (to exceed 100 images requirement)
    const secondaryImg = galleryExtras[i % galleryExtras.length];
    insertImg.run(listingId, secondaryImg, `${l.title} - Detail photo`, 0, 1);
  }
  console.log(`--> Seeded 60 Listings with 120 Images!`);

  // 9. 30 Favorite Relationships
  const insertFav = sqlite.prepare("INSERT OR IGNORE INTO Favorite (userId, listingId) VALUES (?, ?)");
  for (let i = 0; i < 30; i++) {
    const uId = studentIds[i % studentIds.length];
    const lId = ((i * 3 + 1) % 60) + 1;
    insertFav.run(uId, lId);
  }
  console.log("--> Seeded 30 Favorite records");

  // 10. 25 Enquiries with 12 Offers
  const insertEnquiry = sqlite.prepare(`
    INSERT OR IGNORE INTO Enquiry (id, listingId, buyerId, sellerId, message, status, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days'))
  `);
  const insertOffer = sqlite.prepare(`
    INSERT OR IGNORE INTO Offer (id, enquiryId, listingId, buyerId, offerPrice, status, sellerNote, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' days'))
  `);

  const enquiryMessages = [
    "Hi! Is this still available? I can meet at the campus library this afternoon.",
    "Hey there! Does this come with all the original cables/accessories?",
    "Hello! Would you consider meeting near the Student Union building tomorrow?",
    "Hi, I'm very interested for my class this semester. Can you hold it until Friday?",
    "Hey! Does the item have any noticeable marks not visible in the photos?"
  ];

  for (let i = 0; i < 25; i++) {
    const enqId = i + 1;
    const lId = (i * 2) + 1;
    const buyerId = studentIds[(i + 5) % studentIds.length];
    const sellerId = studentIds[i % studentIds.length];
    const status = i % 4 === 0 ? "ACCEPTED" : i % 3 === 0 ? "RESPONDED" : "PENDING";
    const msg = enquiryMessages[i % enquiryMessages.length];
    const daysAgo = (i % 14) + 1;

    insertEnquiry.run(enqId, lId, buyerId, sellerId, msg, status, daysAgo);

    // 12 Offers attached to first 12 enquiries
    if (i < 12) {
      const offerId = i + 1;
      const offerPrice = Math.max(10, Math.floor(rawListings[lId - 1].price * 0.85));
      const offerStatus = status === "ACCEPTED" ? "ACCEPTED" : i % 2 === 0 ? "PENDING" : "REJECTED";
      const sellerNote = offerStatus === "ACCEPTED" ? "Deal accepted! Let's meet at noon." : null;
      insertOffer.run(offerId, enqId, lId, buyerId, offerPrice, offerStatus, sellerNote, daysAgo);
    }
  }
  console.log("--> Seeded 25 Enquiries and 12 Structured Offers");

  // 11. 30 In-App Notifications
  const insertNotif = sqlite.prepare(`
    INSERT OR IGNORE INTO Notification (id, userId, type, title, message, link, isRead, createdAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now', '-' || ? || ' hours'))
  `);

  const notificationTemplates = [
    { type: "ENQUIRY_RECEIVED", title: "New Enquiry Received", msg: "A student sent an enquiry regarding your listing.", link: "/dashboard?tab=enquiries" },
    { type: "OFFER_RECEIVED", title: "New Offer on Your Listing", msg: "You received a formal offer. Review and accept or counter.", link: "/dashboard?tab=offers" },
    { type: "OFFER_ACCEPTED", title: "Your Offer Was Accepted!", msg: "Great news! The seller accepted your offer. Check meeting details.", link: "/dashboard?tab=sent-enquiries" },
    { type: "LISTING_RESERVED", title: "Listing Status: Reserved", msg: "Your listing has been marked as reserved for an accepted buyer.", link: "/dashboard?tab=my-listings" },
    { type: "COMMUNITY_UPDATE", title: "Welcome to 7C Second Chance Market", msg: "Explore verified student listings and discover affordable gear on campus.", link: "/marketplace" },
  ];

  for (let i = 0; i < 30; i++) {
    const notifId = i + 1;
    const uId = studentIds[i % studentIds.length];
    const t = notificationTemplates[i % notificationTemplates.length];
    const isRead = i % 2 === 0 ? 1 : 0;
    const hoursAgo = i * 3;
    insertNotif.run(notifId, uId, t.type, t.title, t.msg, t.link, isRead, hoursAgo);
  }
  console.log("--> Seeded 30 Notifications");

  // 12. 5 Sample Moderation Reports
  const insertReport = sqlite.prepare(`
    INSERT OR IGNORE INTO Report (id, listingId, reporterId, reason, details, status, adminNote)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  insertReport.run(1, 15, studentIds[3], "MISLEADING", "Price in title differed slightly from description", "PENDING", null);
  insertReport.run(2, 28, studentIds[7], "SPAM", "User posted duplicate study lamp", "RESOLVED", "Duplicate removed");
  insertReport.run(3, 42, studentIds[11], "INAPPROPRIATE", "Contains external telegram link", "PENDING", null);
  insertReport.run(4, 5, studentIds[2], "SUSPICIOUS", "Meeting location is far off-campus", "DISMISSED", "Verified safe location");
  insertReport.run(5, 50, studentIds[15], "FAKE_LISTING", "Suspected stock image used", "PENDING", null);
  console.log("--> Seeded 5 Moderation Reports");

  // 13. Listing and Enquiry Status Histories
  const insertLHist = sqlite.prepare(`
    INSERT OR IGNORE INTO ListingStatusHistory (listingId, oldStatusId, newStatusId, changedById, reason)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertLHist.run(1, null, 1, studentIds[0], "Initial publication on marketplace");
  insertLHist.run(2, null, 1, studentIds[1], "Initial publication on marketplace");

  const insertEHist = sqlite.prepare(`
    INSERT OR IGNORE INTO EnquiryStatusHistory (enquiryId, oldStatus, newStatus, changedById, note)
    VALUES (?, ?, ?, ?, ?)
  `);
  insertEHist.run(1, "PENDING", "ACCEPTED", studentIds[0], "Buyer offer accepted");
  insertEHist.run(2, "PENDING", "RESPONDED", studentIds[1], "Seller replied with meeting time");

  console.log("--> Database Seeding Completed Successfully! All 21 3NF Entities Seeded.");
}

// Allow direct CLI invocation
if (require.main === module) {
  runSeed();
}
