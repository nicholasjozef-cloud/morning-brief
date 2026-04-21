import { Router } from "express";
import { db, briefings, tasks, settings } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import Parser from "rss-parser";

const router = Router();
const BRIEFING_FRESHNESS_MS = 2 * 60 * 60 * 1000;
const TIME_ZONE = "America/New_York";

const TOPIC_FEEDS: Array<{ category: string; url: string }> = [
  { category: "economy", url: "https://news.google.com/rss/search?q=economy+US&hl=en-US&gl=US&ceid=US:en" },
  { category: "politics", url: "https://news.google.com/rss/search?q=politics+US&hl=en-US&gl=US&ceid=US:en" },
  { category: "finance", url: "https://news.google.com/rss/search?q=finance+markets+stocks&hl=en-US&gl=US&ceid=US:en" },
  { category: "sports", url: "https://news.google.com/rss/search?q=sports+NFL+NBA+MLB+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en" },
  { category: "detroit sports", url: "https://news.google.com/rss/search?q=detroit+lions+pistons+tigers+red+wings+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en" },
];

const BLOCKED_NEWS_TERMS = [
  "ad",
  "advertisement",
  "bonus",
  "claim",
  "code",
  "coupon",
  "discount",
  "free bet",
  "invite code",
  "odds",
  "parlay",
  "pick'em",
  "polymarket",
  "promo",
  "promotion",
  "sportsbook",
  "sweepstakes",
  "wager",
];

function todayInEastern(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function isRealHeadline(title: string): boolean {
  const normalized = title.toLowerCase();
  return !BLOCKED_NEWS_TERMS.some((term) => normalized.includes(term));
}

async function fetchWeather(city: string): Promise<string> {
  try {
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
    const response = await fetch(url, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return `Weather unavailable for ${city}`;

    const data = await response.json() as {
      current_condition?: Array<{
        temp_C?: string;
        FeelsLikeC?: string;
        weatherDesc?: Array<{ value?: string }>;
        humidity?: string;
        windspeedKmph?: string;
      }>;
    };

    const current = data.current_condition?.[0];
    if (!current) return `Weather unavailable for ${city}`;

    return `${city}: ${current.weatherDesc?.[0]?.value ?? "Unknown"}, ${current.temp_C}°C (feels like ${current.FeelsLikeC}°C), humidity ${current.humidity}%, wind ${current.windspeedKmph} km/h`;
  } catch {
    return `Weather unavailable for ${city}`;
  }
}

async function fetchNewsHeadlines(_interests: string[]): Promise<string[]> {
  try {
    const parser = new Parser({
      timeout: 6000,
      headers: { "User-Agent": "MorningBrief/1.0" },
    });

    const headlines: Array<{ title: string; category: string; publishedAt: number }> = [];
    await Promise.allSettled(
      TOPIC_FEEDS.map(async ({ category, url }) => {
        const feed = await parser.parseURL(url);
        for (const item of (feed.items ?? []).slice(0, 8)) {
          if (item.title) {
            const title = item.title.replace(/\s*-\s*[^-]+$/, "");
            if (isRealHeadline(title)) {
              headlines.push({
                title,
                category,
                publishedAt: item.pubDate ? new Date(item.pubDate).getTime() : 0,
              });
            }
          }
        }
      })
    );

    const seen = new Set<string>();
    const deduped = headlines
      .sort((a, b) => b.publishedAt - a.publishedAt)
      .filter((item) => {
        const key = item.title.slice(0, 70).toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    const sports = deduped.filter((item) => item.category.includes("sports")).slice(0, 3);
    const general = deduped.filter((item) => !item.category.includes("sports")).slice(0, 7);

    return [
      ...general.slice(0, 3),
      ...sports,
      ...general.slice(3),
    ].slice(0, 10).map((item) => `[${item.category}] ${item.title}`);
  } catch {
    return [];
  }
}

function serializeBriefing(briefing: typeof briefings.$inferSelect) {
  return {
    ...briefing,
    generatedAt: briefing.generatedAt.toISOString(),
  };
}

function isFresh(briefing: typeof briefings.$inferSelect): boolean {
  return Date.now() - briefing.generatedAt.getTime() < BRIEFING_FRESHNESS_MS;
}

async function generateAndSaveBriefing() {
  const today = todayInEastern();

  const [userSettings] = await db.select().from(settings).limit(1);
  const userName = userSettings?.name || "there";
  const city = userSettings?.city || "New York";
  const interests = userSettings?.interests ?? [];
  const runSchedule = (userSettings as unknown as { run_schedule?: Record<string, string> })?.run_schedule ?? {};
  const dayOfWeek = new Date().getDay().toString();
  const todayRun = runSchedule[dayOfWeek] ?? null;

  const todayTasks = await db
    .select()
    .from(tasks)
    .where(eq(tasks.date, today));

  const [weatherText, newsHeadlines] = await Promise.all([
    fetchWeather(city),
    fetchNewsHeadlines(interests),
  ]);

  const date = new Date();
  const dayName = date.toLocaleDateString("en-US", { weekday: "long", timeZone: TIME_ZONE });
  const dateFormatted = date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: TIME_ZONE });

  const taskList = todayTasks.length > 0
    ? todayTasks.map((t, i) => `${i + 1}. ${t.content}${t.completed ? " (done)" : ""}`).join("\n")
    : "No tasks added yet.";

  const newsSection = newsHeadlines.length > 0
    ? newsHeadlines.map((h, i) => `${i + 1}. ${h}`).join("\n")
    : "No news available.";

  const interestNote = interests.length > 0
    ? `The user's interests include: ${interests.join(", ")}.`
    : "";

  const runNote = todayRun
    ? `Today's planned run: ${todayRun}`
    : "";

  const prompt = `You are a warm, thoughtful morning briefing writer. Write today's morning briefing for ${userName}.

Today is ${dayName}, ${dateFormatted}.

Use the freshest available headlines below as the source of truth for current happenings. Prioritize stories that appear newest, materially important, and relevant to the user's interests. Do not invent facts beyond these headlines.

Weather: ${weatherText}

Current top headlines:
${newsSection}

Today's tasks:
${taskList}

${runNote ? runNote + "\n\n" : ""}${interestNote}

Write a personalized morning briefing in markdown format. It should:
- Start with a warm, personal greeting that acknowledges the day and date
- Summarize 2-3 of the most current and important happenings from the headlines above with brief, grounded context
- Include at least one current sports headline when a sports or Detroit sports headline is available
- Mention the day's tasks and perhaps offer a gentle perspective or encouragement
${runNote ? "- Briefly acknowledge today's run plan with an encouraging word\n" : ""}- End with a brief, thoughtful closing thought or intention for the day
- Be conversational, warm, and personal — like a note from a knowledgeable friend
- Be approximately 250-350 words
- Use markdown headings and formatting tastefully
- Do not mention weather — it is shown separately in the app header
- Do not use bullet point lists excessively — prefer flowing prose`;

  const completion = await openai.chat.completions.create({
    model: "gpt-5.2",
    max_completion_tokens: 1024,
    messages: [{ role: "user", content: prompt }],
  });

  const content = completion.choices[0]?.message?.content ?? "Good morning! Have a wonderful day.";

  const [saved] = await db.insert(briefings).values({
    date: today,
    content,
    weatherSummary: weatherText,
    taskCount: todayTasks.length,
    newsCount: newsHeadlines.length,
  }).returning();

  return saved;
}

router.get("/briefing/today", async (req, res) => {
  try {
    const today = todayInEastern();
    const [briefing] = await db
      .select()
      .from(briefings)
      .where(eq(briefings.date, today))
      .orderBy(desc(briefings.generatedAt))
      .limit(1);

    if (briefing && isFresh(briefing)) {
      res.json(serializeBriefing(briefing));
      return;
    }

    const generated = await generateAndSaveBriefing();
    res.json(serializeBriefing(generated));
  } catch (err) {
    req.log?.error({ err }, "Briefing fetch/generation failed");
    res.status(500).json({ error: "Unable to generate briefing" });
  }
});

router.post("/briefing/generate", async (req, res) => {
  try {
    const saved = await generateAndSaveBriefing();
    res.status(201).json(serializeBriefing(saved));
  } catch (err) {
    req.log?.error({ err }, "Manual briefing generation failed");
    res.status(500).json({ error: "Unable to generate briefing" });
  }
});

router.get("/briefing/history", async (req, res) => {
  const history = await db
    .select()
    .from(briefings)
    .orderBy(desc(briefings.generatedAt))
    .limit(30);

  res.json(history.map(serializeBriefing));
});

export default router;
