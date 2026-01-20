
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import { parse } from "csv-parse";
import { Readable } from "stream";

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.items.list.path, async (req, res) => {
    const items = await storage.getItems();
    res.json(items);
  });

  app.get(api.items.get.path, async (req, res) => {
    const item = await storage.getItem(Number(req.params.id));
    if (!item) {
      return res.status(404).json({ message: 'Item not found' });
    }
    res.json(item);
  });

  app.post(api.items.create.path, async (req, res) => {
    try {
      const input = api.items.create.input.parse(req.body);
      // Ensure expiryDate is a Date object (Zod coerces it if strictly typed, but let's be safe)
      const item = await storage.createItem({
        ...input,
        expiryDate: new Date(input.expiryDate)
      });
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.put(api.items.update.path, async (req, res) => {
    try {
      const input = api.items.update.input.parse(req.body);
      const updated = await storage.updateItem(Number(req.params.id), {
        ...input,
        expiryDate: input.expiryDate ? new Date(input.expiryDate) : undefined
      });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(404).json({ message: 'Item not found' });
    }
  });

  app.delete(api.items.delete.path, async (req, res) => {
    try {
      await storage.deleteItem(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: 'Item not found' });
    }
  });

  // CSV Upload Endpoint
  app.post(api.items.uploadCsv.path, upload.single('file'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const results: any[] = [];
    const errors: string[] = [];
    let successCount = 0;
    let failedCount = 0;

    const stream = Readable.from(req.file.buffer.toString());

    stream
      .pipe(parse({ columns: true, trim: true, skip_empty_lines: true }))
      .on('data', (data) => results.push(data))
      .on('error', (err) => {
        return res.status(400).json({ message: 'Error parsing CSV', details: err.message });
      })
      .on('end', async () => {
        for (const row of results) {
          try {
            // Expecting columns: name, expiry_date, quantity (optional)
            // Map CSV columns to our schema
            const name = row.name || row.Name || row.item || row.Item;
            const expiryStr = row.expiry_date || row.Expiry_Date || row.date || row.Date || row.expiry || row.Expiry;
            const quantity = row.quantity || row.Quantity || row.qty;

            if (!name || !expiryStr) {
              failedCount++;
              errors.push(`Row missing name or expiry date: ${JSON.stringify(row)}`);
              continue;
            }

            const expiryDate = new Date(expiryStr);
            if (isNaN(expiryDate.getTime())) {
              failedCount++;
              errors.push(`Invalid date format for ${name}: ${expiryStr}`);
              continue;
            }

            await storage.createItem({
              name,
              expiryDate,
              quantity: quantity || null
            });
            successCount++;
          } catch (err) {
            failedCount++;
            errors.push(`Failed to save row: ${JSON.stringify(row)}`);
          }
        }

        res.json({
          total: results.length,
          success: successCount,
          failed: failedCount,
          errors: errors.length > 0 ? errors : undefined
        });
      });
  });

  return httpServer;
}

// Seed function
async function seedDatabase() {
  const existing = await storage.getItems();
  if (existing.length === 0) {
    const now = new Date();
    const nextWeek = new Date(now);
    nextWeek.setDate(now.getDate() + 5); // Expiring soon
    
    const nextMonth = new Date(now);
    nextMonth.setDate(now.getDate() + 30); // Safe
    
    const lastWeek = new Date(now);
    lastWeek.setDate(now.getDate() - 3); // Expired

    await storage.createItems([
      { name: "Milk", expiryDate: nextWeek, quantity: "2 Gallons" },
      { name: "Eggs", expiryDate: nextWeek, quantity: "1 Dozen" },
      { name: "Canned Beans", expiryDate: nextMonth, quantity: "5 Cans" },
      { name: "Yogurt", expiryDate: lastWeek, quantity: "1 Pack" },
    ]);
  }
}

// Call seed (in a real app, careful with async execution at top level)
seedDatabase().catch(console.error);
