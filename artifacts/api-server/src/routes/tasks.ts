import { Router } from "express";
import { db, tasks } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateTaskBody,
  UpdateTaskBody,
  UpdateTaskParams,
  ListTasksQueryParams,
  DeleteTaskParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/tasks", async (req, res) => {
  const parsed = ListTasksQueryParams.safeParse(req.query);
  const today = new Date().toISOString().split("T")[0];
  const date = parsed.success ? (parsed.data.date ?? today) : today;

  const rows = await db.select().from(tasks).where(eq(tasks.date, date));
  res.json(rows);
});

router.post("/tasks", async (req, res) => {
  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body", details: parsed.error.issues });
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const [task] = await db.insert(tasks).values({
    content: parsed.data.content,
    date: parsed.data.date ?? today,
  }).returning();

  res.status(201).json(task);
});

router.patch("/tasks/:id", async (req, res) => {
  const paramsParsed = UpdateTaskParams.safeParse(req.params);
  if (!paramsParsed.success) {
    res.status(400).json({ error: "Invalid task ID" });
    return;
  }

  const bodyParsed = UpdateTaskBody.safeParse(req.body);
  if (!bodyParsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const updates: Partial<{ content: string; completed: boolean }> = {};
  if (bodyParsed.data.content !== undefined) updates.content = bodyParsed.data.content;
  if (bodyParsed.data.completed !== undefined) updates.completed = bodyParsed.data.completed;

  const [updated] = await db
    .update(tasks)
    .set(updates)
    .where(eq(tasks.id, paramsParsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(updated);
});

router.delete("/tasks/:id", async (req, res) => {
  const parsed = DeleteTaskParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid task ID" });
    return;
  }

  await db.delete(tasks).where(eq(tasks.id, parsed.data.id));
  res.status(204).send();
});

export default router;
