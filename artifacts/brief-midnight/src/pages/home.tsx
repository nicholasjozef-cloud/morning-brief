import { format } from "date-fns";
import { motion } from "framer-motion";
import {
  useGetTodayBriefing, useGenerateBriefing, getGetTodayBriefingQueryKey,
  useGetWeather, useListTasks, useGetNews
} from "@workspace/api-client-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Leaf, RefreshCw, Loader2, Sparkles, Thermometer, Droplets, Wind, ArrowUp, ArrowDown, Newspaper } from "lucide-react";

async function fetchBitcoinPrice(): Promise<{ usd: number; usd_24h_change: number }> {
  const res = await fetch(
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd&include_24hr_change=true",
    { signal: AbortSignal.timeout(8000) }
  );
  if (!res.ok) throw new Error("Failed to fetch BTC price");
  const data = await res.json();
  return data.bitcoin;
}
import { NewsCard } from "@/components/news-card";
import { TaskList } from "@/components/task-list";
import { BriefingContent } from "@/components/briefing-content";
import { useToast } from "@/hooks/use-toast";

const today = format(new Date(), "yyyy-MM-dd");

export function Home() {
  const { data: briefing, isLoading: isBriefingLoading } = useGetTodayBriefing();
  const { data: weather } = useGetWeather();
  const { data: tasks } = useListTasks({ date: today });
  const { data: headlines } = useGetNews();
  const generateBriefingMutation = useGenerateBriefing();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleGenerate = () => {
    generateBriefingMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayBriefingQueryKey() });
        toast({ title: "Briefing ready", description: "Your morning briefing is ready." });
      },
      onError: () => {
        toast({ title: "Error generating briefing", description: "Please try again.", variant: "destructive" });
      },
    });
  };

  const { data: btc } = useQuery({
    queryKey: ["bitcoin-price"],
    queryFn: fetchBitcoinPrice,
    refetchInterval: 60_000,
    staleTime: 30_000,
    retry: 2,
  });

  const isGenerating = generateBriefingMutation.isPending;
  const completedCount = tasks?.filter((t) => t.completed).length ?? 0;
  const totalCount = tasks?.length ?? 0;
  const remainingCount = totalCount - completedCount;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const headlineCount = headlines?.length ?? 0;

  const btcPrice = btc?.usd
    ? btc.usd >= 1000
      ? `$${(btc.usd / 1000).toFixed(1)}k`
      : `$${btc.usd.toLocaleString()}`
    : null;
  const btcChange = btc?.usd_24h_change ?? null;
  const btcUp = btcChange !== null && btcChange >= 0;

  return (
    <div className="space-y-5">
      {/* Weather Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-emerald-950/70 to-teal-950/50 border-b border-emerald-900/40 -mx-6 -mt-6 md:-mt-8 px-6 py-4 mb-0"
        style={{ marginBottom: "1.25rem" }}
      >
        <div className="max-w-6xl mx-auto flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">
              {weather?.city ?? "Loading..."}
            </p>
            <div className="flex items-end gap-2">
              {weather ? (
                <>
                  <span className="text-4xl font-light text-white">{Math.round(weather.temperature)}°F</span>
                  <span className="text-white/40 text-sm pb-1">{weather.condition}</span>
                </>
              ) : (
                <Skeleton className="h-10 w-24 bg-white/10" />
              )}
            </div>
          </div>

          <div className="h-10 w-px bg-emerald-900/60 hidden sm:block" />

          {weather && (
            <div className="flex gap-5 text-sm text-white/50 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-emerald-400" />
                <span className="text-white/70 font-medium">H: {Math.round(weather.high ?? weather.temperature)}°F</span>
                <span>L: {Math.round(weather.low ?? weather.temperature)}°F</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-teal-400" />
                <span>{weather.humidity}% humidity</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-white/20" />
                <span>{weather.windSpeed} mph</span>
              </div>
            </div>
          )}

          <div className="ml-auto flex gap-3 flex-wrap">
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center">
              <p className="text-xl font-semibold text-white">{remainingCount}</p>
              <p className="text-[10px] text-white/30 uppercase tracking-wide">Tasks left</p>
            </div>
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center">
              <p className="text-xl font-semibold text-white">{headlineCount}</p>
              <p className="text-[10px] text-white/30 uppercase tracking-wide">Headlines</p>
            </div>
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center min-w-[72px]">
              {btcPrice ? (
                <>
                  <div className={`flex items-center justify-center gap-0.5 ${btcUp ? "text-emerald-400" : "text-red-400"}`}>
                    {btcUp
                      ? <ArrowUp className="w-3.5 h-3.5" />
                      : <ArrowDown className="w-3.5 h-3.5" />}
                    <p className="text-xl font-semibold">{btcPrice}</p>
                  </div>
                  <p className="text-[10px] text-white/30 uppercase tracking-wide">
                    BTC {btcChange !== null ? `${btcChange >= 0 ? "+" : ""}${btcChange.toFixed(1)}%` : ""}
                  </p>
                </>
              ) : (
                <>
                  <Skeleton className="h-6 w-14 bg-white/10 mx-auto mb-1" />
                  <p className="text-[10px] text-white/30 uppercase tracking-wide">BTC</p>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Briefing + News */}
        <div className="lg:col-span-2 space-y-5">
          {/* Briefing Card */}
          <section className="bg-card rounded-2xl border border-white/5 p-6">
            {isBriefingLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-1/2 bg-white/10" />
                <Skeleton className="h-4 w-full bg-white/10" />
                <Skeleton className="h-4 w-full bg-white/10" />
                <Skeleton className="h-4 w-5/6 bg-white/10" />
                <Skeleton className="h-20 w-full mt-3 bg-white/10" />
              </div>
            ) : briefing ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-semibold">Today's Overview</span>
                  </div>
                  <button
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="text-xs text-white/25 hover:text-emerald-400 transition-colors disabled:opacity-50 flex items-center gap-1.5"
                  >
                    {isGenerating
                      ? <Loader2 className="w-3 h-3 animate-spin" />
                      : <RefreshCw className="w-3 h-3" />}
                    Regenerate
                  </button>
                </div>
                <BriefingContent content={briefing.content} />
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-500/10 rounded-full flex items-center justify-center">
                  <Leaf className="w-7 h-7 text-emerald-400" />
                </div>
                <h3 className="text-base font-medium text-white/70">No briefing for today yet</h3>
                <p className="text-sm text-white/30 max-w-sm">
                  Generate a personalized summary of your weather, news, and tasks for the day.
                </p>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating}
                  className="flex items-center gap-2 px-7 py-2.5 bg-emerald-500 text-[#0a0f0a] rounded-full text-sm font-semibold hover:bg-emerald-400 transition-colors disabled:opacity-50"
                >
                  {isGenerating ? (
                    <><Loader2 className="w-4 h-4 animate-spin" />Preparing your morning...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" />Generate Briefing</>
                  )}
                </button>
              </div>
            )}
          </section>

          {/* News */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 px-1">
              <Newspaper className="w-4 h-4 text-white/20" />
              <span className="text-sm font-semibold text-white/40">Top Stories</span>
            </div>
            <NewsCard />
          </section>
        </div>

        {/* Right: Tasks + Progress */}
        <div className="space-y-5">
          <div className="bg-card rounded-2xl border border-white/5 p-5">
            <p className="text-sm font-semibold text-white/50 mb-4">Today's Intentions</p>
            <TaskList date={today} />
          </div>

          {totalCount > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card rounded-2xl border border-white/5 p-5"
            >
              <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Daily Progress</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white/40">{completedCount} of {totalCount} complete</span>
                <span className="text-sm font-semibold text-emerald-400">{progressPct}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-emerald-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
