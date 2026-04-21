import { Router } from "express";
import { db, settings } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router = Router();

const DEFAULT_SETTINGS = {
  name: "",
  city: "New York",
  interests: [] as string[],
  timezone: "America/New_York",
};

async function getOrCreateSettings() {
  const [existing] = await db.select().from(settings).limit(1);
  if (existing) return existing;

  const [created] = await db.insert(settings).values(DEFAULT_SETTINGS).returning();
  return created;
}

router.get("/settings", async (req, res) => {
  const s = await getOrCreateSettings();
  res.json(s);
});

router.put("/settings", async (req, res) => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const existing = await getOrCreateSettings();
  const updates: Partial<typeof DEFAULT_SETTINGS> = {};

  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.city !== undefined) updates.city = parsed.data.city;
  if (parsed.data.interests !== undefined) updates.interests = parsed.data.interests;
  if (parsed.data.timezone !== undefined) updates.timezone = parsed.data.timezone;

  const [updated] = await db
    .update(settings)
    .set(updates)
    .where(eq(settings.id, existing.id))
    .returning();

  res.json(updated);
});

export default router;
