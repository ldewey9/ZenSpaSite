import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json } from "drizzle-orm/pg-core";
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
