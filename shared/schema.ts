
import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

export const items = pgTable("items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  validityStartDate: timestamp("validity_start_date").defaultNow().notNull(),
  validityEndDate: timestamp("validity_end_date").notNull(),
  quantity: text("quantity"), // Optional quantity or notes
  isNotified: boolean("is_notified").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const notificationEmails = pgTable("notification_emails", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertItemSchema = createInsertSchema(items, {
  validityStartDate: z.coerce.date(),
  validityEndDate: z.coerce.date(),
}).omit({ 
  id: true, 
  createdAt: true,
  isNotified: true 
});

export const insertNotificationEmailSchema = createInsertSchema(notificationEmails, {
  email: z.string().email(),
}).omit({
  id: true,
  createdAt: true,
});

export const selectItemSchema = createSelectSchema(items);
export const selectNotificationEmailSchema = createSelectSchema(notificationEmails);

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;
export type NotificationEmail = typeof notificationEmails.$inferSelect;
export type InsertNotificationEmail = z.infer<typeof insertNotificationEmailSchema>;

export type CreateItemRequest = InsertItem;
export type UpdateItemRequest = Partial<InsertItem>;

// For CSV Import stats
export interface ImportStats {
  total: number;
  success: number;
  failed: number;
  errors?: string[];
}
