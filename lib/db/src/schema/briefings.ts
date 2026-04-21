import { pgTable, serial, text, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const briefings = pgTable("briefings", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  content: text("content").notNull(),
  weatherSummary: text("weather_summary"),
  taskCount: integer("task_count"),
  generatedAt: timestamp("generated_at").defaultNow().notNull(),
});

export const insertBriefingSchema = createInsertSchema(briefings).omit({ id: true, generatedAt: true });
export type InsertBriefing = z.infer<typeof insertBriefingSchema>;
export type Briefing = typeof briefings.$inferSelect;
