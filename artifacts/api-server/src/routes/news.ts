import { Router } from "express";
import { db } from "@workspace/db";
import { settings } from "@workspace/db";
import Parser from "rss-parser";

const router = Router();

const RSS_FEEDS: Record<string, string> = {
  general: "https://feeds.bbci.co.uk/news/rss.xml",
  technology: "https://feeds.feedburner.com/TechCrunch",
  business: "https://feeds.bbci.co.uk/news/business/rss.xml",
  science: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
  health: "https://feeds.bbci.co.uk/news/health/rss.xml",
  world: "https://feeds.bbci.co.uk/news/world/rss.xml",
};

router.get("/news", async (req, res) => {
  try {
    const [userSettings] = await db.select().from(settings).limit(1);
    const interests = userSettings?.interests ?? [];

    const feedUrls: string[] = [];

    if (interests.length > 0) {
      for (const interest of interests.slice(0, 2)) {
        const key = Object.keys(RSS_FEEDS).find(k =>
          interest.toLowerCase().includes(k) || k.includes(interest.toLowerCase())
        );
        if (key) feedUrls.push(RSS_FEEDS[key]);
      }
    }

    if (feedUrls.length === 0) {
      feedUrls.push(RSS_FEEDS.general);
    }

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
      feedUrls.map(async (feedUrl) => {
        try {
          const feed = await parser.parseURL(feedUrl);
          const source = feed.title ?? "News";
          for (const item of (feed.items ?? []).slice(0, 5)) {
            if (item.title && item.link) {
              allItems.push({
                title: item.title,
                source,
                url: item.link,
                publishedAt: item.pubDate ?? null,
                category: item.categories?.[0] ?? null,
              });
            }
          }
        } catch {
          // skip failed feeds
        }
      })
    );

    const seen = new Set<string>();
    const unique = allItems.filter(item => {
      if (seen.has(item.title)) return false;
      seen.add(item.title);
      return true;
    });

    res.json(unique.slice(0, 10));
  } catch (err) {
    req.log.error({ err }, "News fetch failed");
    res.json([]);
  }
});

export default router;
