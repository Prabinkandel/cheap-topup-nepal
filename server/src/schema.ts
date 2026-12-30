import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  customerName: text("customer_name").notNull(),
  customerWhatsapp: text("customer_whatsapp").notNull(),
  customerEmail: text("customer_email"),
  paymentMethod: text("payment_method", {
    enum: ["esewa", "khalti", "fonepay", "imepay"],
  }).notNull(),
  itemsJson: text("items_json").notNull(),
  totalNpr: integer("total_npr").notNull(),
  status: text("status", {
    enum: ["pending", "payment_received", "processing", "completed", "cancelled"],
  })
    .notNull()
    .default("pending"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
