import { Router } from "express";
import Parser from "rss-parser";

const router = Router();

const TOPIC_FEEDS: Array<{ category: string; url: string }> = [
  {
    category: "economy",
    url: "https://news.google.com/rss/search?q=economy+US&hl=en-US&gl=US&ceid=US:en",
  },
  {
    category: "politics",
    url: "https://news.google.com/rss/search?q=politics+US&hl=en-US&gl=US&ceid=US:en",
  },
  {
    category: "finance",
    url: "https://news.google.com/rss/search?q=finance+markets+stocks&hl=en-US&gl=US&ceid=US:en",
  },
  {
    category: "sports",
    url: "https://news.google.com/rss/search?q=sports+NFL+NBA+MLB+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en",
  },
  {
    category: "detroit sports",
    url: "https://news.google.com/rss/search?q=detroit+lions+pistons+tigers+red+wings+-bonus+-promo+-odds+-betting+-polymarket&hl=en-US&gl=US&ceid=US:en",
  },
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

const BLOCKED_SOURCE_TERMS = [
  "bet",
  "casino",
  "coupon",
  "gambling",
  "odds",
  "polymarket",
  "promo",
  "sportsbook",
];

type NewsItem = {
  title: string;
  source: string;
  url: string;
  publishedAt: string | null;
  category: string | null;
};

function isRealNewsItem(title: string, source: string, url: string): boolean {
  const normalizedTitle = title.toLowerCase();
  const normalizedSource = source.toLowerCase();
  const normalizedUrl = url.toLowerCase();

  if (BLOCKED_NEWS_TERMS.some((term) => normalizedTitle.includes(term))) return false;
  if (BLOCKED_SOURCE_TERMS.some((term) => normalizedSource.includes(term))) return false;
  if (BLOCKED_SOURCE_TERMS.some((term) => normalizedUrl.includes(term))) return false;

  return true;
}

function sortAndDedupe(items: NewsItem[]): NewsItem[] {
  const seen = new Set<string>();

  return items
    .sort((a, b) => {
      const ta = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
      const tb = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
      return tb - ta;
    })
    .filter((item) => {
      const key = item.title.slice(0, 60).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function selectHeadlines(items: NewsItem[]): NewsItem[] {
  const sorted = sortAndDedupe(items);
  const sports = sorted.filter((item) => item.category?.includes("sports")).slice(0, 2);
  const general = sorted.filter((item) => !item.category?.includes("sports")).slice(0, 10);
  const selected = [
    ...general.slice(0, 2),
    ...sports,
    ...general.slice(2),
  ];
  const seen = new Set<string>();

  return selected
    .filter((item) => {
      const key = item.title.slice(0, 60).toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 12);
}

router.get("/news", async (req, res) => {
  try {
    const parser = new Parser({
      timeout: 8000,
      headers: { "User-Agent": "MorningBrief/1.0" },
    });

    const allItems: NewsItem[] = [];

    await Promise.allSettled(
      TOPIC_FEEDS.map(async ({ category, url }) => {
        try {
          const feed = await parser.parseURL(url);
          for (const item of (feed.items ?? []).slice(0, 8)) {
            if (item.title && item.link) {
              const sourceName = item.source?.["$"]?.url
                ? new URL(item.source["$"].url).hostname.replace(/^www\./, "")
                : item.creator ?? category.toUpperCase();
              const title = item.title.replace(/\s*-\s*[^-]+$/, "");

              if (!isRealNewsItem(title, sourceName, item.link)) continue;

              allItems.push({
                title,
                source: sourceName,
                url: item.link,
                publishedAt: item.pubDate ?? null,
                category,
              });
            }
          }
        } catch {
        }
      })
    );

    res.json(selectHeadlines(allItems));
  } catch (err) {
    req.log?.error({ err }, "News fetch failed");
    res.json([]);
  }
});

export default router;
