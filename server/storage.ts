import { type UserSettings, type InsertUserSettings } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUserSettings(userId: string): Promise<UserSettings | undefined>;
  createUserSettings(settings: InsertUserSettings): Promise<UserSettings>;
  updateUserSettings(userId: string, settings: Partial<InsertUserSettings>): Promise<UserSettings>;
}

export class MemStorage implements IStorage {
  private userSettings: Map<string, UserSettings>;

  constructor() {
    this.userSettings = new Map();
  }

  async getUserSettings(userId: string): Promise<UserSettings | undefined> {
    return Array.from(this.userSettings.values()).find(
      (settings) => settings.userId === userId,
    );
  }

  async createUserSettings(insertSettings: InsertUserSettings): Promise<UserSettings> {
    const id = randomUUID();
    const settings: UserSettings = { ...insertSettings, id };
    this.userSettings.set(id, settings);
    return settings;
  }

  async updateUserSettings(userId: string, updateData: Partial<InsertUserSettings>): Promise<UserSettings> {
    const existing = await this.getUserSettings(userId);
    if (!existing) {
      // Create default settings if none exist
      const defaultSettings: InsertUserSettings = {
        userId,
        vibrationThreshold: 30,
        vibrationEnabled: true,
        highAccuracyMode: false,
        smoothUpdates: true,
        vibrationIntensity: "medium",
        soundAlerts: false,
        ...updateData,
      };
      return this.createUserSettings(defaultSettings);
    }

    const updated: UserSettings = { ...existing, ...updateData };
    this.userSettings.set(existing.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
