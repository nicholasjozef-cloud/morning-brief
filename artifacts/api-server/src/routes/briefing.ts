import { Router } from "express";
import { db, briefings, tasks, settings } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { openai } from "@workspace/integrations-openai-ai-server";
import Parser from "rss-parser";

const router = Router();

const TOPIC_FEEDS = [
  "https://news.google.com/rss/search?q=economy+US&hl=en-US&gl=US&ceid=US:en",
  "https://news.google.com/rss/search?q=politics+US&hl=en-US&gl=US&ceid=US:en",
  "https://news.google.com/rss/search?q=finance+markets+stocks&hl=en-US&gl=US&ceid=US:en",
  "https://news.google.com/rss/search?q=sports+NFL+NBA+MLB+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en",
  "https://news.google.com/rss/search?q=detroit+lions+pistons+tigers+red+wings+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en",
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

    const headlines: string[] = [];
    await Promise.allSettled(
      TOPIC_FEEDS.map(async (feedUrl) => {
        const feed = await parser.parseURL(feedUrl);
        for (const item of (feed.items ?? []).slice(0, 6)) {
          if (item.title) {
            const title = item.title.replace(/\s*-\s*[^-]+$/, "");
            if (isRealHeadline(title)) headlines.push(title);
          }
        }
      })
    );

    return [...new Set(headlines)].slice(0, 10);
  } catch {
    return [];
  }
}

router.get("/briefing/today", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];
  const [briefing] = await db
    .select()
    .from(briefings)
    .where(eq(briefings.date, today))
    .orderBy(desc(briefings.generatedAt))
    .limit(1);

  if (!briefing) {
    res.status(404).json({ error: "No briefing for today" });
    return;
  }

  res.json({
    ...briefing,
    generatedAt: briefing.generatedAt.toISOString(),
  });
});

router.post("/briefing/generate", async (req, res) => {
  const today = new Date().toISOString().split("T")[0];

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
  const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
  const dateFormatted = date.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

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

Weather: ${weatherText}

Top news headlines:
${newsSection}

Today's tasks:
${taskList}

${runNote ? runNote + "\n\n" : ""}${interestNote}

Write a personalized morning briefing in markdown format. It should:
- Start with a warm, personal greeting that acknowledges the day and date
- Weave in 2-3 of the most interesting news stories with brief commentary that reflects the user's interests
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

  res.status(201).json({
    ...saved,
    generatedAt: saved.generatedAt.toISOString(),
  });
});

router.get("/briefing/history", async (req, res) => {
  const history = await db
    .select()
    .from(briefings)
    .orderBy(desc(briefings.generatedAt))
    .limit(30);

  res.json(history.map(b => ({
    ...b,
    generatedAt: b.generatedAt.toISOString(),
  })));
});

export default router;
