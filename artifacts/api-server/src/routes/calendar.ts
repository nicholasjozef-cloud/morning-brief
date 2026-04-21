import { Router } from "express";
import { ReplitConnectors } from "@replit/connectors-sdk";

const router = Router();
const TIME_ZONE = "America/New_York";

interface GoogleCalendarEvent {
  id: string;
  summary?: string;
  location?: string;
  start?: {
    date?: string;
    dateTime?: string;
  };
  end?: {
    date?: string;
    dateTime?: string;
  };
}

function easternDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  return {
    year: Number(parts.find((part) => part.type === "year")?.value),
    month: Number(parts.find((part) => part.type === "month")?.value),
    day: Number(parts.find((part) => part.type === "day")?.value),
  };
}

function timeZoneOffsetMinutes(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hour12: false,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).formatToParts(date);

  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(
    get("year"),
    get("month") - 1,
    get("day"),
    get("hour"),
    get("minute"),
    get("second"),
  );

  return (asUtc - date.getTime()) / 60000;
}

function zonedTimeToUtc(year: number, month: number, day: number, hour: number): Date {
  const localAsUtc = Date.UTC(year, month - 1, day, hour, 0, 0);
  const offset = timeZoneOffsetMinutes(new Date(localAsUtc));
  return new Date(localAsUtc - offset * 60000);
}

function todayWindow() {
  const { year, month, day } = easternDateParts();
  const start = zonedTimeToUtc(year, month, day, 0);
  const end = zonedTimeToUtc(year, month, day + 1, 0);
  return { start, end };
}

function serializeEvent(event: GoogleCalendarEvent) {
  const isAllDay = Boolean(event.start?.date && !event.start?.dateTime);

  return {
    id: event.id,
    title: event.summary || "Untitled event",
    location: event.location || null,
    start: event.start?.dateTime || event.start?.date || null,
    end: event.end?.dateTime || event.end?.date || null,
    isAllDay,
  };
}

router.get("/calendar/today", async (req, res) => {
  try {
    const { start, end } = todayWindow();
    const params = new URLSearchParams({
      timeMin: start.toISOString(),
      timeMax: end.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "20",
      timeZone: TIME_ZONE,
    });
    const connectors = new ReplitConnectors();
    const response = await connectors.proxy("google-calendar", `/calendar/v3/calendars/primary/events?${params.toString()}`, {
      method: "GET",
    });

    if (!response.ok) {
      const detail = await response.text();
      req.log?.error({ status: response.status, detail }, "Google Calendar request failed");
      res.status(502).json({ error: "Unable to fetch Google Calendar events" });
      return;
    }

    const data = await response.json() as { items?: GoogleCalendarEvent[] };
    res.json((data.items ?? []).map(serializeEvent));
  } catch (err) {
    req.log?.error({ err }, "Calendar fetch failed");
    res.status(500).json({ error: "Unable to fetch calendar events" });
  }
});

export default router;