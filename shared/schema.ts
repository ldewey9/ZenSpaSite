import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json, timestamp, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const services = pgTable("services", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  shortDescription: text("short_description"),
  longDescription: text("long_description"),
  category: text("category").notNull(),
  subcategory: text("subcategory"),
  duration: integer("duration"),
  serviceCode: text("service_code"),
  featured: text("featured").default("false"),
  price: integer("price"),
  specialOffer: text("special_offer"),
  image: text("image"),
  benefits: json("benefits").$type<string[]>().default([]),
  bookingUrl: text("booking_url"),
});

export const specialOffers = pgTable("special_offers", {
  id: varchar("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  originalPrice: integer("original_price"),
  discountPrice: integer("discount_price"),
  discountPercentage: integer("discount_percentage"),
  conditions: text("conditions"),
  validUntil: text("valid_until"),
  featured: text("featured").default("false"),
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
});

export const insertSpecialOfferSchema = createInsertSchema(specialOffers).omit({
  id: true,
});

export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;
export type InsertSpecialOffer = z.infer<typeof insertSpecialOfferSchema>;
export type SpecialOffer = typeof specialOffers.$inferSelect;

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: json("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Update users table for Replit Auth compatibility
export const authUsers = pgTable("auth_users", {
  id: varchar("id").primaryKey(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof authUsers.$inferInsert;
export type AuthUser = typeof authUsers.$inferSelect;

// Booking Cart Schema
export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  serviceId: varchar("service_id").notNull(),
  quantity: integer("quantity").default(1),
  addedAt: text("added_at").default(sql`NOW()`),
});

// Appointments Schema for Dynamics 365 sync
export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  dynamicsId: text("dynamics_id"), // Dynamics 365 appointment ID
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  customerPhone: text("customer_phone"),
  services: json("services").$type<{serviceId: string, title: string, price: number, duration: number}[]>(),
  appointmentDateTime: text("appointment_date_time").notNull(),
  totalAmount: integer("total_amount").notNull(),
  status: text("status").default("pending"), // pending, confirmed, cancelled
  notes: text("notes"),
  createdAt: text("created_at").default(sql`NOW()`),
  syncedToDynamics: text("synced_to_dynamics").default("false"),
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  addedAt: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  createdAt: true,
  dynamicsId: true,
  syncedToDynamics: true,
});

export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;
