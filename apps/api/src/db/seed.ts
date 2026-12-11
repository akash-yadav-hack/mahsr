import "dotenv/config";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { hashPassword } from "better-auth/crypto";
import * as schema from "./schema";

dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "../../.env") });
dotenv.config({ path: path.resolve(process.cwd(), "../.env") });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://postgres:postgres@localhost:5432/mahsr_connect";

const pool = new Pool({ connectionString });
const db = drizzle(pool, { schema });

async function ensureAuthTables() {
  // Better Auth tables (keep in sync with src/db/schema.ts). Safe to run before/without Drizzle migrations.
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "users" (
      "id" text PRIMARY KEY NOT NULL,
      "name" text NOT NULL,
      "email" text NOT NULL,
      "email_verified" boolean DEFAULT false NOT NULL,
      "image" text,
      "role" text DEFAULT 'passenger' NOT NULL,
      "phone" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL,
      CONSTRAINT "users_email_unique" UNIQUE("email")
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "sessions" (
      "id" text PRIMARY KEY NOT NULL,
      "expires_at" timestamp NOT NULL,
      "token" text NOT NULL,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL,
      "ip_address" text,
      "user_agent" text,
      "user_id" text NOT NULL,
      CONSTRAINT "sessions_token_unique" UNIQUE("token")
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "accounts" (
      "id" text PRIMARY KEY NOT NULL,
      "account_id" text NOT NULL,
      "provider_id" text NOT NULL,
      "user_id" text NOT NULL,
      "access_token" text,
      "refresh_token" text,
      "id_token" text,
      "access_token_expires_at" timestamp,
      "refresh_token_expires_at" timestamp,
      "scope" text,
      "password" text,
      "created_at" timestamp DEFAULT now() NOT NULL,
      "updated_at" timestamp DEFAULT now() NOT NULL
    );
  `);
  await db.execute(sql`
    CREATE TABLE IF NOT EXISTS "verifications" (
      "id" text PRIMARY KEY NOT NULL,
      "identifier" text NOT NULL,
      "value" text NOT NULL,
      "expires_at" timestamp NOT NULL,
      "created_at" timestamp DEFAULT now(),
      "updated_at" timestamp DEFAULT now()
    );
  `);
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `);
  await db.execute(sql`
    DO $$ BEGIN
      ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk"
      FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
    EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  `);
}

async function seed() {
  console.log("Seeding MAHSR Connect database...");

  await ensureAuthTables();

  // Apply Drizzle migrations when present (no-op if folder missing/empty)
  try {
    await migrate(db, { migrationsFolder: path.resolve(__dirname, "../../drizzle") });
  } catch (err) {
    console.warn("Drizzle migrate skipped/failed (continuing with seed):", (err as Error).message);
  }

  // 1. Stations
  const stationData = [
    { code: "BKC", name: "Mumbai BKC", city: "Mumbai", state: "Maharashtra", latitude: 19.0655, longitude: 72.8687, sequenceOrder: 1 },
    { code: "THN", name: "Thane", city: "Thane", state: "Maharashtra", latitude: 19.2183, longitude: 72.9781, sequenceOrder: 2 },
    { code: "VPR", name: "Virar", city: "Virar", state: "Maharashtra", latitude: 19.4559, longitude: 72.8114, sequenceOrder: 3 },
    { code: "BIM", name: "Boisar", city: "Boisar", state: "Maharashtra", latitude: 19.7969, longitude: 72.7553, sequenceOrder: 4 },
    { code: "VAP", name: "Vapi", city: "Vapi", state: "Gujarat", latitude: 20.3718, longitude: 72.9044, sequenceOrder: 5 },
    { code: "BLM", name: "Bilimora", city: "Bilimora", state: "Gujarat", latitude: 20.7691, longitude: 72.9612, sequenceOrder: 6 },
    { code: "SUR", name: "Surat", city: "Surat", state: "Gujarat", latitude: 21.1702, longitude: 72.8311, sequenceOrder: 7 },
    { code: "BRC", name: "Bharuch", city: "Bharuch", state: "Gujarat", latitude: 21.7051, longitude: 72.9959, sequenceOrder: 8 },
    { code: "VDD", name: "Vadodara", city: "Vadodara", state: "Gujarat", latitude: 22.3072, longitude: 73.1812, sequenceOrder: 9 },
    { code: "ANA", name: "Anand", city: "Anand", state: "Gujarat", latitude: 22.5645, longitude: 72.9289, sequenceOrder: 10 },
    { code: "ADI", name: "Ahmedabad", city: "Ahmedabad", state: "Gujarat", latitude: 23.0225, longitude: 72.5714, sequenceOrder: 11 },
    { code: "SBR", name: "Sabarmati", city: "Ahmedabad", state: "Gujarat", latitude: 23.09, longitude: 72.59, sequenceOrder: 12 },
  ];

  const insertedStations = await db
    .insert(schema.stations)
    .values(stationData)
    .onConflictDoNothing()
    .returning();
  console.log(`  Stations: ${insertedStations.length} inserted`);

  // Look up stations by code for schedule references
  const allStations = await db.select().from(schema.stations);
  const stationByCode = Object.fromEntries(allStations.map((s) => [s.code, s]));

  // 2. Trains
  const trainData = [
    { trainNumber: "MAHSR-101", name: "Bullet Express", type: "Shinkansen E5", totalCoaches: 10, maxSpeedKmh: 320 },
    { trainNumber: "MAHSR-201", name: "Narmada Rapid", type: "Shinkansen E5", totalCoaches: 10, maxSpeedKmh: 320 },
    { trainNumber: "MAHSR-301", name: "Sabarmati Special", type: "Shinkansen E5", totalCoaches: 10, maxSpeedKmh: 320 },
  ];

  const insertedTrains = await db
    .insert(schema.trains)
    .values(trainData)
    .onConflictDoNothing()
    .returning();
  console.log(`  Trains: ${insertedTrains.length} inserted`);

  const allTrains = await db.select().from(schema.trains);

  // 3. Schedules
  const scheduleData = [
    { trainId: allTrains[0]!.id, originStationId: stationByCode["BKC"]!.id, destinationStationId: stationByCode["SBR"]!.id, departureTime: "06:00", arrivalTime: "08:10", baseFareInr: 3200, platformNumber: 1 },
    { trainId: allTrains[1]!.id, originStationId: stationByCode["BKC"]!.id, destinationStationId: stationByCode["SBR"]!.id, departureTime: "09:30", arrivalTime: "11:45", baseFareInr: 3200, platformNumber: 2 },
    { trainId: allTrains[2]!.id, originStationId: stationByCode["SBR"]!.id, destinationStationId: stationByCode["BKC"]!.id, departureTime: "14:00", arrivalTime: "16:10", baseFareInr: 3200, platformNumber: 3 },
  ];

  const insertedSchedules = await db
    .insert(schema.schedules)
    .values(scheduleData)
    .onConflictDoNothing()
    .returning();
  console.log(`  Schedules: ${insertedSchedules.length} inserted`);

  // 4. Coaches & Seats (for each train)
  for (const train of allTrains) {
    const coachConfigs = [
      { coachNumber: "C1", coachClass: "standard", totalSeats: 10 },
      { coachNumber: "C2", coachClass: "standard", totalSeats: 10 },
      { coachNumber: "B1", coachClass: "business", totalSeats: 8 },
      { coachNumber: "E1", coachClass: "executive", totalSeats: 6 },
    ];

    for (const config of coachConfigs) {
      const [coach] = await db
        .insert(schema.coaches)
        .values({ trainId: train.id, ...config })
        .onConflictDoNothing()
        .returning();

      if (coach) {
        const seatValues = Array.from({ length: config.totalSeats }, (_, i) => ({
          coachId: coach.id,
          seatNumber: `${config.coachNumber}-${String(i + 1).padStart(2, "0")}`,
          seatType: (i % 3 === 0 ? "window" : i % 3 === 1 ? "aisle" : "middle") as "window" | "aisle" | "middle",
          isAccessible: i < 2,
        }));
        await db.insert(schema.seats).values(seatValues).onConflictDoNothing();
      }
    }
  }
  console.log("  Coaches & seats created");

  // 5. Demo user (Better Auth compatible)
  // Better Auth stores the password hash in the `accounts` table (providerId=credential).
  const demoUserId = "demo-user-001";
  const demoEmail = "demo@mahsr.in";
  const demoPassword = "Demo@12345";
  const existing = await db.select().from(schema.users).where(sql`${schema.users.id} = ${demoUserId}`);
  if (existing.length === 0) {
    const passwordHash = await hashPassword(demoPassword);
    await db.insert(schema.users).values({
      id: demoUserId,
      name: "Demo Passenger",
      email: demoEmail,
      emailVerified: true,
      role: "passenger",
      phone: "+919876543210",
    }).onConflictDoNothing();
    await db.insert(schema.accounts).values({
      id: "demo-account-001",
      accountId: demoUserId,
      providerId: "credential",
      userId: demoUserId,
      password: passwordHash,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).onConflictDoNothing();
    console.log("  Demo user created (demo@mahsr.in / Demo@12345)");
  } else {
    console.log("  Demo user already exists");
  }

  // 6. Restaurants & Menu
  const restaurantData = [
    { name: "Shinkansen Bento", stationId: stationByCode["BKC"]?.id, cuisine: "Japanese & Indian Fusion", isOnboard: false, rating: 4.7 },
    { name: "Railway Refreshments", stationId: stationByCode["SUR"]?.id, cuisine: "Indian Snacks", isOnboard: false, rating: 4.3 },
    { name: "Onboard Pantry", stationId: null, cuisine: "Multi-cuisine", isOnboard: true, rating: 4.5 },
  ];

  const insertedRestaurants = await db
    .insert(schema.restaurants)
    .values(restaurantData)
    .onConflictDoNothing()
    .returning();
  console.log(`  Restaurants: ${insertedRestaurants.length} inserted`);

  const allRestaurants = await db.select().from(schema.restaurants);

  if (allRestaurants.length > 0) {
    const menuData = [
      { restaurantId: allRestaurants[0]!.id, name: "Veg Bento Box", description: "Rice, dal, sabzi, pickle & sweet", priceInr: 280, isVeg: true },
      { restaurantId: allRestaurants[0]!.id, name: "Chicken Katsu Curry", description: "Crispy chicken with Japanese curry & rice", priceInr: 420, isVeg: false },
      { restaurantId: allRestaurants[0]!.id, name: "Masala Chai", description: "Hot spiced Indian tea", priceInr: 60, isVeg: true },
      { restaurantId: allRestaurants[1]!.id, name: "Vada Pav Combo", description: "2 vada pavs with chutney", priceInr: 120, isVeg: true },
      { restaurantId: allRestaurants[1]!.id, name: "Samosa (2 pcs)", description: "Crispy potato samosas", priceInr: 80, isVeg: true },
      { restaurantId: allRestaurants[2]!.id, name: "Sandwich & Juice Combo", description: "Grilled sandwich with fresh juice", priceInr: 250, isVeg: true },
      { restaurantId: allRestaurants[2]!.id, name: "Biryani (Chicken)", description: "Hyderabadi-style chicken biryani", priceInr: 350, isVeg: false },
      { restaurantId: allRestaurants[2]!.id, name: "Bottled Water", description: "500ml packaged water", priceInr: 20, isVeg: true },
    ];
    await db.insert(schema.menuItems).values(menuData).onConflictDoNothing();
    console.log("  Menu items created");
  }

  console.log("Seed complete!");
  await pool.end();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});