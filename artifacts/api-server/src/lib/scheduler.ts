import { logger } from "./logger";

const TZ = "America/New_York";
const HOUR = 5; // 5am

function nextFiveAM(): Date {
  const now = new Date();

  // Build a date string for "today at 05:00:00" in New York time
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const localDate = formatter.format(now); // "YYYY-MM-DD"

  // Construct 5am NY as UTC
  const candidate = new Date(`${localDate}T${String(HOUR).padStart(2, "0")}:00:00`);
  // The string above is parsed as LOCAL (server) time — we need NY time.
  // Use the Temporal-free approach: format as NY ISO string and parse back.
  const nyNow = new Date(
    new Date().toLocaleString("en-US", { timeZone: TZ })
  );
  const nyTarget = new Date(nyNow);
  nyTarget.setHours(HOUR, 0, 0, 0);

  // The offset between NY time and UTC for the target moment
  // We know nyTarget in NY-local terms; convert to UTC by adding the offset.
  const offsetMs = now.getTime() - nyNow.getTime();
  const targetUtc = new Date(nyTarget.getTime() + offsetMs);

  // If it's already past 5am NY today, schedule for tomorrow
  if (targetUtc <= now) {
    targetUtc.setDate(targetUtc.getDate() + 1);
  }

  return targetUtc;
}

async function generateBriefing(port: number): Promise<void> {
  const url = `http://localhost:${port}/api/briefing/generate`;
  try {
    const res = await fetch(url, { method: "POST", signal: AbortSignal.timeout(60_000) });
    if (res.ok) {
      logger.info("Scheduled briefing generated successfully");
    } else {
      const text = await res.text();
      logger.warn({ status: res.status, body: text }, "Scheduled briefing generation returned non-OK status");
    }
  } catch (err) {
    logger.error({ err }, "Scheduled briefing generation failed");
  }
}

export function startScheduler(port: number): void {
  function scheduleNext(): void {
    const next = nextFiveAM();
    const msUntil = next.getTime() - Date.now();
    const nextStr = next.toLocaleString("en-US", { timeZone: TZ, dateStyle: "full", timeStyle: "short" });

    logger.info({ nextRun: nextStr, msUntil }, "Briefing scheduler: next run scheduled");

    setTimeout(async () => {
      logger.info("Briefing scheduler: firing daily generation");
      await generateBriefing(port);
      // Schedule the next day immediately after
      scheduleNext();
    }, msUntil);
  }

  scheduleNext();
}
