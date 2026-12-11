import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  doublePrecision,
  jsonb,
  serial,
} from "drizzle-orm/pg-core";

// ==========================================
// 1. Better Auth Tables
// ==========================================

export const users = pgTable("users", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  role: text("role").notNull().default("passenger"), // passenger | staff | admin
  phone: text("phone"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
});

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at"),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const verifications = pgTable("verifications", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// ==========================================
// 2. Corridor, Trains & Schedules
// ==========================================

export const stations = pgTable("stations", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(), // e.g., BKC, THN, VPR, SUR, BRC, ADI
  name: text("name").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  sequenceOrder: integer("sequence_order").notNull(),
  platformsCount: integer("platforms_count").notNull().default(4),
});

export const trains = pgTable("trains", {
  id: serial("id").primaryKey(),
  trainNumber: text("train_number").notNull().unique(), // e.g., MAHSR-101
  name: text("name").notNull(),
  type: text("type").notNull().default("Shinkansen E5"), // Express | Rapid | Standard
  totalCoaches: integer("total_coaches").notNull().default(10),
  maxSpeedKmh: integer("max_speed_kmh").notNull().default(320),
  status: text("status").notNull().default("active"),
});

export const schedules = pgTable("schedules", {
  id: serial("id").primaryKey(),
  trainId: integer("train_id")
    .notNull()
    .references(() => trains.id, { onDelete: "cascade" }),
  originStationId: integer("origin_station_id")
    .notNull()
    .references(() => stations.id),
  destinationStationId: integer("destination_station_id")
    .notNull()
    .references(() => stations.id),
  departureTime: text("departure_time").notNull(), // HH:mm
  arrivalTime: text("arrival_time").notNull(), // HH:mm
  baseFareInr: integer("base_fare_inr").notNull(),
  platformNumber: integer("platform_number").notNull().default(1),
  status: text("status").notNull().default("on_time"), // on_time | delayed | departed | arrived
  delayMinutes: integer("delay_minutes").notNull().default(0),
});

export const coaches = pgTable("coaches", {
  id: serial("id").primaryKey(),
  trainId: integer("train_id")
    .notNull()
    .references(() => trains.id, { onDelete: "cascade" }),
  coachNumber: text("coach_number").notNull(), // e.g., C1, C2, E1
  coachClass: text("coach_class").notNull().default("standard"), // standard | business | executive
  totalSeats: integer("total_seats").notNull().default(55),
});

export const seats = pgTable("seats", {
  id: serial("id").primaryKey(),
  coachId: integer("coach_id")
    .notNull()
    .references(() => coaches.id, { onDelete: "cascade" }),
  seatNumber: text("seat_number").notNull(), // e.g., 1A, 1B
  seatType: text("seat_type").notNull().default("window"), // window | aisle | middle
  isAccessible: boolean("is_accessible").notNull().default(false),
});

// ==========================================
// 3. Bookings & Digital Pass
// ==========================================

export const bookings = pgTable("bookings", {
  id: serial("id").primaryKey(),
  pnr: text("pnr").notNull().unique(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  scheduleId: integer("schedule_id")
    .notNull()
    .references(() => schedules.id),
  coachId: integer("coach_id")
    .notNull()
    .references(() => coaches.id),
  seatId: integer("seat_id")
    .notNull()
    .references(() => seats.id),
  journeyDate: text("journey_date").notNull(), // YYYY-MM-DD
  passengerName: text("passenger_name").notNull(),
  passengerAge: integer("passenger_age").notNull(),
  farePaidInr: integer("fare_paid_inr").notNull(),
  status: text("status").notNull().default("confirmed"), // confirmed | cancelled | completed
  qrPayload: text("qr_payload").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ==========================================
// 4. Food Ordering
// ==========================================

export const restaurants = pgTable("restaurants", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  stationId: integer("station_id").references(() => stations.id),
  cuisine: text("cuisine").notNull(),
  isOnboard: boolean("is_onboard").notNull().default(false),
  rating: doublePrecision("rating").notNull().default(4.5),
});

export const menuItems = pgTable("menu_items", {
  id: serial("id").primaryKey(),
  restaurantId: integer("restaurant_id")
    .notNull()
    .references(() => restaurants.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  priceInr: integer("price_inr").notNull(),
  isVeg: boolean("is_veg").notNull().default(true),
  isAvailable: boolean("is_available").notNull().default(true),
});

export const foodOrders = pgTable("food_orders", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  bookingId: integer("booking_id")
    .notNull()
    .references(() => bookings.id, { onDelete: "cascade" }),
  restaurantId: integer("restaurant_id")
    .notNull()
    .references(() => restaurants.id),
  items: jsonb("items").notNull(), // Array of { menuItemId, name, quantity, priceInr }
  totalInr: integer("total_inr").notNull(),
  coachNumber: text("coach_number").notNull(),
  seatNumber: text("seat_number").notNull(),
  status: text("status").notNull().default("placed"), // placed | preparing | out_for_delivery | delivered | cancelled
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

// ==========================================
// 5. Passenger Assistance & Notifications
// ==========================================

export const assistanceRequests = pgTable("assistance_requests", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  bookingId: integer("booking_id").references(() => bookings.id),
  stationId: integer("station_id").references(() => stations.id),
  type: text("type").notNull(), // wheelchair | senior_citizen | staff_support | emergency
  notes: text("notes"),
  status: text("status").notNull().default("requested"), // requested | assigned | in_progress | completed
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  message: text("message").notNull(),
  type: text("type").notNull().default("info"), // info | alert | delay | platform | order | assistance
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
