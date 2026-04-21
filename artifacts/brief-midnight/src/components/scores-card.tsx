import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Trophy } from "lucide-react";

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

const TEAM_SHORT: Record<string, string> = {
  "Detroit Tigers":    "Tigers",
  "Detroit Pistons":   "Pistons",
  "Detroit Lions":     "Lions",
  "Detroit Red Wings": "Red Wings",
};

const SPORT_COLOR: Record<string, string> = {
  MLB: "text-orange-400",
  NBA: "text-blue-400",
  NFL: "text-emerald-400",
  NHL: "text-red-400",
};

async function fetchScores(): Promise<GameResult[]> {
  const res = await fetch("/api/sports-scores", { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export function ScoresCard() {
  const { data: games, isLoading } = useQuery({
    queryKey: ["sports-scores"],
    queryFn: fetchScores,
    staleTime: 5 * 60_000,
    refetchInterval: 10 * 60_000,
  });

  if (isLoading) return null;
  if (!games || games.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-white/5 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-3.5 h-3.5 text-emerald-400" />
        <p className="text-sm sm:text-xs font-semibold text-white/55 uppercase tracking-wide">Detroit Sports Scores</p>
      </div>

      <div className="space-y-3">
        {games.map((game, i) => {
          const shortName = TEAM_SHORT[game.teamName] ?? game.teamName;
          const opponentShort = game.opponentName.split(" ").slice(-1)[0];
          const won = game.won;
          const sportColor = SPORT_COLOR[game.sport] ?? "text-white/40";

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start sm:items-center gap-3"
            >
              {/* Sport badge */}
              <span className={`text-[10px] sm:text-[9px] font-bold uppercase tracking-wider w-8 sm:w-7 shrink-0 pt-3 sm:pt-0 ${sportColor}`}>
                {game.sport}
              </span>

              {/* Score block */}
              <div className="flex-1 bg-white/3 rounded-xl sm:rounded-lg px-3 py-3 sm:py-2 flex flex-col min-[390px]:flex-row min-[390px]:items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0">
                  <span className={`text-base sm:text-sm font-semibold ${won === true ? "text-white" : won === false ? "text-white/50" : "text-white/75"}`}>
                    {shortName}
                  </span>
                  <span className="text-sm sm:text-[10px] text-white/40">
                    {game.isHome ? "vs" : "@"} {opponentShort}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-left min-[390px]:text-right">
                  <span className={`text-base sm:text-sm font-bold tabular-nums ${won === true ? "text-emerald-400" : won === false ? "text-red-400/80" : "text-white/60"}`}>
                    {game.teamScore}–{game.opponentScore}
                  </span>
                  {won !== null && (
                    <span className={`text-[10px] sm:text-[9px] font-bold px-1.5 sm:px-1 py-0.5 rounded ${won ? "bg-emerald-500/15 text-emerald-400" : "bg-red-500/10 text-red-400/80"}`}>
                      {won ? "W" : "L"}
                    </span>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
