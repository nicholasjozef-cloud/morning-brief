import { Router } from "express";
import { db, settings } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

async function getOrCreateSettings() {
  const [existing] = await db.select().from(settings).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(settings).values({}).returning();
  return created;
}

function isValidSchedule(body: unknown): body is Record<string, string> {
  if (!body || typeof body !== "object" || Array.isArray(body)) return false;
  for (const [k, v] of Object.entries(body as Record<string, unknown>)) {
    if (!/^[0-6]$/.test(k)) return false;
    if (typeof v !== "string" || v.length > 200) return false;
  }
  return true;
}

router.get("/run-schedule", async (_req, res) => {
  const s = await getOrCreateSettings();
  const schedule = (s as unknown as { run_schedule: Record<string, string> }).run_schedule ?? {};
  res.json(schedule);
});

router.put("/run-schedule", async (req, res) => {
  if (!isValidSchedule(req.body)) {
    res.status(400).json({ error: "Invalid run schedule body" });
    return;
  }

  const s = await getOrCreateSettings();
  await db.execute(
    sql`UPDATE settings SET run_schedule = ${JSON.stringify(req.body)}::jsonb WHERE id = ${s.id}`
  );

  res.json(req.body);
});

export default router;
