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

function compactDate(date: Date): string {
  return date.toISOString().slice(0, 10).replace(/-/g, "");
}

function nextDateRange(daysAhead: number): string {
  const start = new Date();
  const end = new Date();
  end.setDate(end.getDate() + daysAhead);
  return `${compactDate(start)}-${compactDate(end)}`;
}

interface GameResult {
  sport: string;
  teamName: string;
  teamScore: number | null;
  opponentName: string | null;
  opponentScore: number | null;
  isHome: boolean | null;
  won: boolean | null;
  status: string;
  nextGame: {
    opponentName: string;
    isHome: boolean;
    date: string;
    status: string;
  } | null;
}

router.get("/sports-scores", async (req, res) => {
  const date = yesterday();
  const results: GameResult[] = [];

  await Promise.allSettled(
    SPORTS.map(async ({ sport, league, team }) => {
      try {
        type EspnScoreboard = {
          events?: Array<{
            date?: string;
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

        const fetchScoreboard = async (dates: string): Promise<EspnScoreboard | null> => {
          const url = `https://site.api.espn.com/apis/site/v2/sports/${sport}/${league}/scoreboard?dates=${dates}`;
          const r = await fetch(url, { signal: AbortSignal.timeout(7000) });
          if (!r.ok) return null;
          return r.json() as Promise<EspnScoreboard>;
        };

        const findDetroitGame = (data: EspnScoreboard | null, upcomingOnly: boolean) => {
          for (const event of data?.events ?? []) {
            if (upcomingOnly && event.status?.type?.completed) continue;

            const comp = event.competitions?.[0];
            const competitors = comp?.competitors ?? [];

            const detroit = competitors.find(c =>
              c.team?.displayName?.toLowerCase().includes("detroit")
            );
            const opponent = competitors.find(c =>
              !c.team?.displayName?.toLowerCase().includes("detroit")
            );

            if (!detroit || !opponent) continue;
            return { event, detroit, opponent };
          }

          return null;
        };

        const [previousScoreboard, upcomingScoreboard] = await Promise.all([
          fetchScoreboard(date),
          fetchScoreboard(nextDateRange(45)),
        ]);

        const previous = findDetroitGame(previousScoreboard, false);
        const upcoming = findDetroitGame(upcomingScoreboard, true);

        if (!previous && !upcoming) return;

        const completed = previous?.event.status?.type?.completed ?? false;
        const detroitScore = previous ? parseInt(previous.detroit.score ?? "0", 10) : null;
        const opponentScore = previous ? parseInt(previous.opponent.score ?? "0", 10) : null;

        results.push({
          sport: league.toUpperCase(),
          teamName: previous?.detroit.team?.displayName ?? team,
          teamScore: detroitScore,
          opponentName: previous?.opponent.team?.displayName ?? null,
          opponentScore,
          isHome: previous ? previous.detroit.homeAway === "home" : null,
          won: completed && detroitScore !== null && opponentScore !== null ? detroitScore > opponentScore : null,
          status: previous?.event.status?.type?.description ?? "No recent score",
          nextGame: upcoming?.event.date ? {
            opponentName: upcoming.opponent.team?.displayName ?? "Opponent",
            isHome: upcoming.detroit.homeAway === "home",
            date: upcoming.event.date,
            status: upcoming.event.status?.type?.description ?? "Scheduled",
          } : null,
        });
      } catch {
        // skip on error
      }
    })
  );

  const sportOrder = new Map(SPORTS.map((item, index) => [item.league.toUpperCase(), index]));
  res.json(results.sort((a, b) => (sportOrder.get(a.sport) ?? 99) - (sportOrder.get(b.sport) ?? 99)));
});

export default router;
