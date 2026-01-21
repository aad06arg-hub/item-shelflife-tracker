
import { db } from "./db";
import { items, notificationEmails, type InsertItem, type Item, type NotificationEmail, type InsertNotificationEmail } from "@shared/schema";
import { eq, desc, asc, sql } from "drizzle-orm";

export interface IStorage {
  getItems(): Promise<Item[]>;
  getItem(id: number): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  createItems(itemsList: InsertItem[]): Promise<Item[]>;
  updateItem(id: number, updates: Partial<InsertItem>): Promise<Item>;
  deleteItem(id: number): Promise<void>;
  getExpiringItems(daysThreshold: number): Promise<Item[]>;
  
  // Email management
  getEmails(): Promise<NotificationEmail[]>;
  createEmail(email: InsertNotificationEmail): Promise<NotificationEmail>;
  deleteEmail(id: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getItems(): Promise<Item[]> {
    // Order by validity end date ascending (soonest first)
    return await db.select().from(items).orderBy(asc(items.validityEndDate));
  }

  async getItem(id: number): Promise<Item | undefined> {
    const [item] = await db.select().from(items).where(eq(items.id, id));
    return item;
  }

  async createItem(insertItem: InsertItem): Promise<Item> {
    const [item] = await db.insert(items).values(insertItem).returning();
    return item;
  }

  async createItems(itemsList: InsertItem[]): Promise<Item[]> {
    if (itemsList.length === 0) return [];
    return await db.insert(items).values(itemsList).returning();
  }

  async updateItem(id: number, updates: Partial<InsertItem>): Promise<Item> {
    const [updated] = await db.update(items)
      .set(updates)
      .where(eq(items.id, id))
      .returning();
    return updated;
  }

  async deleteItem(id: number): Promise<void> {
    await db.delete(items).where(eq(items.id, id));
  }

  async getExpiringItems(daysThreshold: number): Promise<Item[]> {
    // Simple query to get items expiring in the next X days
    const thresholdDate = new Date();
    thresholdDate.setDate(thresholdDate.getDate() + daysThreshold);
    
    return await db.select()
      .from(items)
      .where(sql`${items.validityEndDate} > NOW() AND ${items.validityEndDate} <= ${thresholdDate.toISOString()}`)
      .orderBy(asc(items.validityEndDate));
  }

  // Email management implementations
  async getEmails(): Promise<NotificationEmail[]> {
    return await db.select().from(notificationEmails).orderBy(desc(notificationEmails.createdAt));
  }

  async createEmail(insertEmail: InsertNotificationEmail): Promise<NotificationEmail> {
    const [email] = await db.insert(notificationEmails).values(insertEmail).returning();
    return email;
  }

  async deleteEmail(id: number): Promise<void> {
    await db.delete(notificationEmails).where(eq(notificationEmails.id, id));
  }
}

export const storage = new DatabaseStorage();
