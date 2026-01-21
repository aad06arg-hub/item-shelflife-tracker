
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
      // Ensure date fields are Date objects
      const item = await storage.createItem({
        ...input,
        validityStartDate: new Date(input.validityStartDate),
        validityEndDate: new Date(input.validityEndDate)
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
        validityStartDate: input.validityStartDate ? new Date(input.validityStartDate) : undefined,
        validityEndDate: input.validityEndDate ? new Date(input.validityEndDate) : undefined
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
            // Expecting columns: name, validity_start_date, validity_end_date, quantity (optional)
            // Map CSV columns to our schema
            const name = row.name || row.Name || row.item || row.Item;
            
            const startDateStr = row.validity_start_date || row.Validity_Start_Date || row.validity_start || row.start_date || row.Start_Date || row.start;
            const endDateStr = row.validity_end_date || row.Validity_End_Date || row.validity_end || row.end_date || row.End_Date || row.expiry_date || row.Expiry_Date || row.expiry; // support old format too
            
            const quantity = row.quantity || row.Quantity || row.qty;

            if (!name || !endDateStr) {
              failedCount++;
              errors.push(`Row missing name or validity end date: ${JSON.stringify(row)}`);
              continue;
            }

            const validityEndDate = new Date(endDateStr);
            if (isNaN(validityEndDate.getTime())) {
              failedCount++;
              errors.push(`Invalid end date format for ${name}: ${endDateStr}`);
              continue;
            }
            
            // Optional start date, default to now if missing
            let validityStartDate = new Date();
            if (startDateStr) {
              const parsedStart = new Date(startDateStr);
              if (!isNaN(parsedStart.getTime())) {
                validityStartDate = parsedStart;
              }
            }

            await storage.createItem({
              name,
              validityStartDate,
              validityEndDate,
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

  // Email Routes
  app.get(api.emails.list.path, async (req, res) => {
    const emails = await storage.getEmails();
    res.json(emails);
  });

  app.post(api.emails.create.path, async (req, res) => {
    try {
      const input = api.emails.create.input.parse(req.body);
      const email = await storage.createEmail(input);
      res.status(201).json(email);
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

  app.delete(api.emails.delete.path, async (req, res) => {
    try {
      await storage.deleteEmail(Number(req.params.id));
      res.status(204).send();
    } catch (err) {
      res.status(404).json({ message: 'Email not found' });
    }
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
      { name: "Milk", validityStartDate: now, validityEndDate: nextWeek, quantity: "2 Gallons" },
      { name: "Eggs", validityStartDate: now, validityEndDate: nextWeek, quantity: "1 Dozen" },
      { name: "Canned Beans", validityStartDate: now, validityEndDate: nextMonth, quantity: "5 Cans" },
      { name: "Yogurt", validityStartDate: now, validityEndDate: lastWeek, quantity: "1 Pack" },
    ]);
  }
}

// Call seed (in a real app, careful with async execution at top level)
seedDatabase().catch(console.error);
