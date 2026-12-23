import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const products = sqliteTable("products", {
  id: text("id").primaryKey(),
  nameEn: text("name_en").notNull(),
  nameTe: text("name_te").notNull(),
  category: text("category").notNull(),
  unit: text("unit").notNull(),
  emoji: text("emoji").notNull().default("🛒"),
  imageUrl: text("image_url"),
  imagePublicId: text("image_public_id"),
  imageVersion: integer("image_version"),
  imageAltTe: text("image_alt_te").notNull().default(""),
  imageAltEn: text("image_alt_en").notNull().default(""),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull().default(""),
  updatedAt: text("updated_at").notNull().default(""),
});
export const admins = sqliteTable("admins", {
  id: text("id").primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  hashIterations: integer("hash_iterations").notNull().default(100000),
  active: integer("active", { mode: "boolean" }).notNull().default(true),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  village: text("village").notNull().default(""),
  mode: text("mode", { enum: ["retail", "wholesale"] }).notNull(),
  notes: text("notes").notNull().default(""),
  status: text("status", {
    enum: ["new", "confirmed", "packed", "completed", "cancelled"],
  })
    .notNull()
    .default("new"),
  createdAt: text("created_at").notNull(),
});
export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id),
  productId: text("product_id").notNull(),
  nameEn: text("name_en").notNull(),
  nameTe: text("name_te").notNull(),
  quantity: real("quantity").notNull(),
  unit: text("unit").notNull(),
  price: real("price"),
});
