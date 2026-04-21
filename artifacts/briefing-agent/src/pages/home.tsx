import { format } from "date-fns";
import { motion } from "framer-motion";
import { useGetTodayBriefing, useGenerateBriefing, getGetTodayBriefingQueryKey, useGetWeather, useListTasks } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Leaf, RefreshCw, Loader2, Sparkles, Thermometer, Droplets, Wind, ArrowUp } from "lucide-react";
import { NewsCard } from "@/components/news-card";
import { TaskList } from "@/components/task-list";
import { BriefingContent } from "@/components/briefing-content";
import { useToast } from "@/hooks/use-toast";

const today = format(new Date(), "yyyy-MM-dd");

export function Home() {
  const { data: briefing, isLoading: isBriefingLoading } = useGetTodayBriefing();
  const { data: weather } = useGetWeather();
  const { data: tasks } = useListTasks({ date: today });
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

  const isGenerating = generateBriefingMutation.isPending;
  const completedCount = tasks?.filter((t) => t.completed).length ?? 0;
  const totalCount = tasks?.length ?? 0;
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-5">
      {/* Weather Banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl px-6 py-4 shadow-sm"
      >
        <div className="flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-0.5">
              {weather?.city ?? "Loading..."}
            </p>
            <div className="flex items-end gap-2">
              {weather ? (
                <>
                  <span className="text-4xl font-light text-foreground">{Math.round(weather.temperature)}°F</span>
                  <span className="text-muted-foreground text-sm pb-1">{weather.condition}</span>
                </>
              ) : (
                <Skeleton className="h-10 w-24" />
              )}
            </div>
          </div>

          <div className="h-10 w-px bg-emerald-200 hidden sm:block" />

          {weather && (
            <div className="flex gap-5 text-sm text-foreground/60 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-emerald-600" />
                <span className="text-foreground/80 font-medium">H: {weather.high}°F</span>
                <span>L: {weather.low}°F</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-teal-500" />
                <span>{weather.humidity}% humidity</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-foreground/30" />
                <span>{weather.windSpeed} mph</span>
              </div>
            </div>
          )}

          <div className="ml-auto flex gap-3 flex-wrap">
            <div className="bg-white rounded-lg border border-emerald-100 px-4 py-2 text-center shadow-sm">
              <p className="text-lg font-semibold text-foreground">{totalCount - completedCount}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">Tasks left</p>
            </div>
            <div className="bg-white rounded-lg border border-emerald-100 px-4 py-2 text-center shadow-sm">
              <div className="flex items-center gap-1 text-emerald-600">
                <ArrowUp className="w-3.5 h-3.5" />
                <p className="text-lg font-semibold">+0.4%</p>
              </div>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">S&amp;P 500</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: Briefing + News */}
        <div className="lg:col-span-2 space-y-5">
          {/* Briefing Card */}
          <section className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
            {isBriefingLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-6 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-24 w-full mt-3" />
              </div>
            ) : briefing ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-primary">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm font-semibold">Today's Overview</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="text-muted-foreground hover:text-primary text-xs"
                  >
                    {isGenerating
                      ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                      : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
                    Regenerate
                  </Button>
                </div>
                <BriefingContent content={briefing.content} />
              </div>
            ) : (
              <div className="py-10 flex flex-col items-center text-center space-y-4">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
                  <Leaf className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-medium text-foreground">No briefing for today yet</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  Generate a personalized summary of your weather, news, and tasks for the day.
                </p>
                <Button onClick={handleGenerate} disabled={isGenerating} className="rounded-full px-7">
                  {isGenerating ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Preparing your morning...</>
                  ) : (
                    <><Sparkles className="w-4 h-4 mr-2" />Generate Briefing</>
                  )}
                </Button>
              </div>
            )}
          </section>

          {/* News */}
          <section className="space-y-3">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider px-1">Top Stories</h3>
            <NewsCard />
          </section>
        </div>

        {/* Right: Tasks + Progress */}
        <div className="space-y-5">
          <div className="bg-card rounded-2xl border border-border/50 p-5 shadow-sm">
            <h3 className="text-sm font-semibold text-foreground/70 mb-4">Today's Intentions</h3>
            <TaskList date={today} />
          </div>

          {totalCount > 0 && (
            <div className="bg-card rounded-2xl border border-border/50 p-5 shadow-sm">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Daily Progress</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-foreground/60">{completedCount} of {totalCount} complete</span>
                <span className="text-sm font-semibold text-primary">{progressPct}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-primary rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPct}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
