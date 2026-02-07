import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Admin table
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertAdminSchema = createInsertSchema(admins).pick({
  username: true,
  password: true,
});

// Referral token table
export const tokens = pgTable("tokens", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  usedBy: text("used_by"),
  isUsed: boolean("is_used").default(false).notNull(),
  credits: integer("credits").default(0).notNull(),
});

export const insertTokenSchema = createInsertSchema(tokens).pick({
  token: true,
  credits: true,
});

// Reseller table
export const resellers = pgTable("resellers", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  credits: integer("credits").default(0).notNull(),
  registrationDate: timestamp("registration_date").defaultNow().notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  referralToken: text("referral_token").notNull(),
});

export const insertResellerSchema = createInsertSchema(resellers).pick({
  username: true,
  password: true,
  referralToken: true,
});

// Game enum
export const gameEnum = z.enum(["PUBG MOBILE", "LAST ISLAND OF SURVIVAL", "FREE FIRE"]);
export type Game = z.infer<typeof gameEnum>;

// Key table
export const keys = pgTable("keys", {
  id: serial("id").primaryKey(),
  keyString: text("key_string").notNull().unique(),
  game: text("game").notNull(),
  resellerId: integer("reseller_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  expiryDate: timestamp("expiry_date"),
  expiryDays: integer("expiry_days").notNull(),
  activatedAt: timestamp("activated_at"),
  deviceLimit: integer("device_limit").notNull(),
  isRevoked: boolean("is_revoked").default(false).notNull(),
});

// Add transformations for proper type conversion
export const insertKeySchema = createInsertSchema(keys)
  .pick({
    keyString: true,
    game: true,
    resellerId: true,
    deviceLimit: true,
  })
  .extend({
    expiryDays: z.number().positive(),
    expiryDate: z.any().optional(),
    activatedAt: z.any().optional(),
  })
  .transform((data) => {
    const deviceLimit = typeof data.deviceLimit === 'string' 
      ? parseInt(data.deviceLimit) 
      : data.deviceLimit;

    return {
      keyString: data.keyString,
      game: data.game,
      resellerId: data.resellerId,
      deviceLimit,
      expiryDays: data.expiryDays,
      expiryDate: null,
      activatedAt: null,
    };
  });

// Device table
export const devices = pgTable("devices", {
  id: serial("id").primaryKey(),
  keyId: integer("key_id").notNull(),
  deviceId: text("device_id").notNull(),
  firstConnected: timestamp("first_connected").defaultNow().notNull(),
});

export const insertDeviceSchema = createInsertSchema(devices).pick({
  keyId: true,
  deviceId: true,
});

// Key status enum
export const keyStatusEnum = z.enum(["ACTIVE", "EXPIRED", "REVOKED", "NOT ACTIVATED"]);
export type KeyStatus = z.infer<typeof keyStatusEnum>;

// Export types
export type Admin = typeof admins.$inferSelect;
export type InsertAdmin = z.infer<typeof insertAdminSchema>;

export type Token = typeof tokens.$inferSelect;
export type InsertToken = z.infer<typeof insertTokenSchema>;

export type Reseller = typeof resellers.$inferSelect;
export type InsertReseller = z.infer<typeof insertResellerSchema>;

export type Key = typeof keys.$inferSelect;
export type InsertKey = z.infer<typeof insertKeySchema>;

export type Device = typeof devices.$inferSelect;
export type InsertDevice = z.infer<typeof insertDeviceSchema>;

// Schema for API verification
export const keyVerificationSchema = z.object({
  key: z.string().min(1, "License key is required"),
  deviceId: z.string().min(1, "Device ID is required"),
  game: z.string().min(1, "Game is required"),
});

export type KeyVerification = z.infer<typeof keyVerificationSchema>;

// Schema for adding credits
export const addCreditsSchema = z.object({
  resellerId: z.number().positive(),
  amount: z.number().int().positive(),
});

export type AddCredits = z.infer<typeof addCreditsSchema>;

// Schema for deducting credits
export const deductCreditsSchema = z.object({
  resellerId: z.number().positive(),
  amount: z.number().positive(),
  reason: z.string().max(500).optional(),
});

export type DeductCredits = z.infer<typeof deductCreditsSchema>;

// Online update table
export const onlineUpdates = pgTable("online_updates", {
  id: serial("id").primaryKey(),
  appName: text("app_name").notNull(),
  version: text("version").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  changelog: text("changelog"),
  downloadUrl: text("download_url"),
  forceUpdate: boolean("force_update").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

const baseOnlineUpdateSchema = z.object({
  appName: z.string().min(1, "App name is required").max(100, "App name must be less than 100 characters"),
  version: z.string().min(1, "Version is required").max(20, "Version must be less than 20 characters")
    .regex(/^\d+\.\d+\.\d+$/, "Version must follow semantic versioning (e.g., 1.0.0)"),
  title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  message: z.string().min(1, "Message is required").max(500, "Message must be less than 500 characters"),
  changelog: z.string().max(2000, "Changelog must be less than 2000 characters").optional(),
  downloadUrl: z.string().url("Must be a valid URL").optional(),
  forceUpdate: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const insertOnlineUpdateSchema = baseOnlineUpdateSchema;

export const updateOnlineUpdateSchema = baseOnlineUpdateSchema.partial().extend({
  id: z.number().positive(),
});

export type OnlineUpdate = typeof onlineUpdates.$inferSelect;
export type InsertOnlineUpdate = z.infer<typeof insertOnlineUpdateSchema>;
export type UpdateOnlineUpdate = z.infer<typeof updateOnlineUpdateSchema>;
