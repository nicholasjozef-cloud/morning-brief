import { Router } from "express";
import { db } from "@workspace/db";
import { settings } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/weather", async (req, res) => {
  try {
    const [userSettings] = await db.select().from(settings).limit(1);
    const city = userSettings?.city || "New York";

    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
    const response = await fetch(url, {
      headers: { "Accept": "application/json" },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      res.status(502).json({ error: "Weather service unavailable" });
      return;
    }

    const data = await response.json() as WttrResponse;

    const current = data.current_condition?.[0];
    const weather = data.weather?.[0];
    const hourly = weather?.hourly;

    const high = hourly?.reduce((max: number, h: { tempF: string }) => Math.max(max, Number(h.tempF)), -999) ?? 0;
    const low = hourly?.reduce((min: number, h: { tempF: string }) => Math.min(min, Number(h.tempF)), 999) ?? 0;

    const result = {
      city,
      temperature: Number(current?.temp_F ?? 0),
      feelsLike: Number(current?.FeelsLikeF ?? 0),
      condition: current?.weatherDesc?.[0]?.value ?? "Unknown",
      humidity: Number(current?.humidity ?? 0),
      windSpeed: Math.round(Number(current?.windspeedMiles ?? 0)),
      high: Math.round(high),
      low: Math.round(low),
      icon: current?.weatherDesc?.[0]?.value ?? "",
    };

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Weather fetch failed");
    res.status(502).json({ error: "Weather service unavailable" });
  }
});

interface WttrResponse {
  current_condition?: Array<{
    temp_C?: string;
    temp_F?: string;
    FeelsLikeC?: string;
    FeelsLikeF?: string;
    weatherDesc?: Array<{ value?: string }>;
    humidity?: string;
    windspeedKmph?: string;
    windspeedMiles?: string;
  }>;
  weather?: Array<{
    hourly?: Array<{ tempC: string; tempF: string }>;
  }>;
}

export default router;
