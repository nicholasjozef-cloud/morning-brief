import { pgTable, serial, text, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  name: text("name").default("").notNull(),
  city: text("city").default("New York").notNull(),
  interests: jsonb("interests").$type<string[]>().default([]).notNull(),
  timezone: text("timezone").default("America/New_York").notNull(),
  run_schedule: jsonb("run_schedule").$type<Record<string, string>>().default({}).notNull(),
});

export const insertSettingsSchema = createInsertSchema(settings).omit({ id: true });
export type InsertSettings = z.infer<typeof insertSettingsSchema>;
export type Settings = typeof settings.$inferSelect;
