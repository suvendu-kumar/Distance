import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertUserSettingsSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get user settings
  app.get("/api/settings/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const settings = await storage.getUserSettings(userId);
      
      if (!settings) {
        // Return default settings if none exist
        const defaultSettings = {
          userId,
          vibrationThreshold: 30,
          vibrationEnabled: true,
          highAccuracyMode: false,
          smoothUpdates: true,
          vibrationIntensity: "medium",
          soundAlerts: false,
        };
        const created = await storage.createUserSettings(defaultSettings);
        return res.json(created);
      }
      
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get user settings" });
    }
  });

  // Update user settings
  app.put("/api/settings/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const updateSchema = insertUserSettingsSchema.partial().omit({ userId: true });
      const validatedData = updateSchema.parse(req.body);
      
      const updated = await storage.updateUserSettings(userId, validatedData);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid settings data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to update user settings" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
