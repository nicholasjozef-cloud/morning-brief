import { Router } from "express";

const router = Router();

const SPORTS = [
  { key: "mlb",  sport: "baseball",   league: "mlb",  team: "Detroit Tigers",      abbr: "tigers"   },
  { key: "nba",  sport: "basketball", league: "nba",  team: "Detroit Pistons",     abbr: "pistons"  },
  { key: "nfl",  sport: "football",   league: "nfl",  team: "Detroit Lions",       abbr: "lions"    },
  { key: "nhl",  sport: "hockey",     league: "nhl",  team: "Detroit Red Wings",   abbr: "red-wings"},
];

function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10).replace(/-/g, "");
}

interface GameResult {
  sport: string;
  teamName: string;
  teamScore: number;
  opponentName: string;
  opponentScore: number;
  isHome: boolean;
  won: boolean | null;
  status: string;
}

router.get("/sports-scores", async (req, res) => {
  const date = yesterday();
  const results: GameResult[] = [];

  await Promise.allSettled(
    SPORTS.map(async ({ sport, league, team }) => {
      try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard?dates=${date}`;
        const r = await fetch(url, { signal: AbortSignal.timeout(7000) });
        if (!r.ok) return;

        const data = await r.json() as {
          events?: Array<{
            status?: { type?: { completed?: boolean; description?: string } };
            competitions?: Array<{
              competitors?: Array<{
                team?: { displayName?: string };
                score?: string;
                homeAway?: string;
                winner?: boolean;
              }>;
            }>;
          }>;
        };

        for (const event of data.events ?? []) {
          const comp = event.competitions?.[0];
          const competitors = comp?.competitors ?? [];

          const detroit = competitors.find(c =>
            c.team?.displayName?.toLowerCase().includes("detroit")
          );
          const opponent = competitors.find(c =>
            !c.team?.displayName?.toLowerCase().includes("detroit")
          );

          if (!detroit || !opponent) continue;

          const completed = event.status?.type?.completed ?? false;
          const detroitScore = parseInt(detroit.score ?? "0", 10);
          const opponentScore = parseInt(opponent.score ?? "0", 10);

          results.push({
            sport: league.toUpperCase(),
            teamName: detroit.team?.displayName ?? team,
            teamScore: detroitScore,
            opponentName: opponent.team?.displayName ?? "Opponent",
            opponentScore,
            isHome: detroit.homeAway === "home",
            won: completed ? detroitScore > opponentScore : null,
            status: event.status?.type?.description ?? (completed ? "Final" : "Scheduled"),
          });
        }
      } catch {
        // skip on error
      }
    })
  );

  res.json(results);
});

export default router;
