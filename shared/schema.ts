
import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  quantity: text("quantity"), // Optional quantity or notes
  isNotified: boolean("is_notified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertItemSchema = createInsertSchema(items).omit({ 
  id: true, 
  createdAt: true,
  isNotified: true 
});

export const selectItemSchema = createSelectSchema(items);

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;

export type CreateItemRequest = InsertItem;
export type UpdateItemRequest = Partial<InsertItem>;

// For CSV Import stats
export interface ImportStats {
  total: number;
  success: number;
  failed: number;
  errors?: string[];
}
