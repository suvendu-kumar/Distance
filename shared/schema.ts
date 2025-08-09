import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const userSettings = pgTable("user_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().unique(),
  vibrationThreshold: integer("vibration_threshold").notNull().default(30),
  vibrationEnabled: boolean("vibration_enabled").notNull().default(true),
  highAccuracyMode: boolean("high_accuracy_mode").notNull().default(false),
  smoothUpdates: boolean("smooth_updates").notNull().default(true),
  vibrationIntensity: text("vibration_intensity").notNull().default("medium"),
  soundAlerts: boolean("sound_alerts").notNull().default(false),
});

export const insertUserSettingsSchema = createInsertSchema(userSettings).omit({
  id: true,
});

export type InsertUserSettings = z.infer<typeof insertUserSettingsSchema>;
export type UserSettings = typeof userSettings.$inferSelect;
