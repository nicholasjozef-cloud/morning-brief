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
    url: "https://news.google.com/rss/search?q=sports+NFL+NBA+MLB&hl=en-US&gl=US&ceid=US:en",
  },
  {
    category: "detroit sports",
    url: "https://news.google.com/rss/search?q=detroit+lions+pistons+tigers+red+wings&hl=en-US&gl=US&ceid=US:en",
  },
];

router.get("/news", async (req, res) => {
  try {
    const parser = new Parser({
      timeout: 8000,
      headers: { "User-Agent": "MorningBrief/1.0" },
    });

    const allItems: Array<{
      title: string;
      source: string;
      url: string;
      publishedAt: string | null;
      category: string | null;
    }> = [];

    await Promise.allSettled(
      TOPIC_FEEDS.map(async ({ category, url }) => {
        try {
          const feed = await parser.parseURL(url);
          for (const item of (feed.items ?? []).slice(0, 3)) {
            if (item.title && item.link) {
              // Strip Google News redirect to get a clean source name
              const sourceName = item.source?.["$"]?.url
                ? new URL(item.source["$"].url).hostname.replace(/^www\./, "")
                : item.creator ?? category.toUpperCase();

              allItems.push({
                title: item.title.replace(/\s*-\s*[^-]+$/, ""), // strip "- Source Name" suffix Google appends
                source: sourceName,
                url: item.link,
                publishedAt: item.pubDate ?? null,
                category,
              });
            }
          }
        } catch {
          // skip failed feeds silently
        }
      })
    );

    // Sort by publish date (newest first), deduplicate by title
    const seen = new Set<string>();
    const sorted = allItems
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

    res.json(sorted.slice(0, 12));
  } catch (err) {
    req.log?.error({ err }, "News fetch failed");
    res.json([]);
  }
});

export default router;
