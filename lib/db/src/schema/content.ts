import { pgTable, serial, text, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const contentGenerationsTable = pgTable("content_generations", {
  id: serial("id").primaryKey(),
  userId: text("user_id"),
  topic: text("topic").notNull(),
  platforms: jsonb("platforms").notNull().$type<string[]>(),
  tone: text("tone"),
  sections: jsonb("sections").notNull().$type<{
    videoHook?: string | null;
    youtubeScript?: string | null;
    instagramCaption?: string | null;
    linkedinPost?: string | null;
    xPost?: string | null;
    hashtags?: string | null;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertContentGenerationSchema = createInsertSchema(
  contentGenerationsTable
).omit({ id: true, createdAt: true });

export type InsertContentGeneration = z.infer<
  typeof insertContentGenerationSchema
>;
export type ContentGeneration = typeof contentGenerationsTable.$inferSelect;
