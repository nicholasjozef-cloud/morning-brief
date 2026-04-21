import { useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { useGetTodayBriefing, useGenerateBriefing, getGetTodayBriefingQueryKey, useListTasks, useGetWeather, useGetNews } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sun, RefreshCw, Loader2, Sparkles, CloudRain, Wind, Thermometer } from "lucide-react";
import { WeatherCard } from "@/components/weather-card";
import { NewsCard } from "@/components/news-card";
import { TaskList } from "@/components/task-list";
import { BriefingContent } from "@/components/briefing-content";
import { useToast } from "@/hooks/use-toast";

export function Home() {
  const { data: briefing, isLoading: isBriefingLoading } = useGetTodayBriefing();
  const generateBriefingMutation = useGenerateBriefing();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleGenerate = () => {
    generateBriefingMutation.mutate(undefined, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTodayBriefingQueryKey() });
        toast({
          title: "Briefing ready",
          description: "Your daily morning briefing has been prepared.",
        });
      },
      onError: (err) => {
        toast({
          title: "Error generating briefing",
          description: "Please try again later.",
          variant: "destructive"
        });
      }
    });
  };

  const isGenerating = generateBriefingMutation.isPending;

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-serif text-foreground tracking-tight"
        >
          Good Morning
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-muted-foreground"
        >
          {format(new Date(), "EEEE, MMMM do")}
        </motion.p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Briefing Section */}
          <section className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border/50">
            {isBriefingLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-8 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-32 w-full mt-4" />
              </div>
            ) : briefing ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-serif text-foreground flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    Today's Overview
                  </h2>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="text-muted-foreground hover:text-primary"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <RefreshCw className="w-4 h-4 mr-2" />}
                    Regenerate
                  </Button>
                </div>
                <BriefingContent content={briefing.content} />
              </div>
            ) : (
              <div className="py-12 flex flex-col items-center text-center space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-4">
                  <Sun className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-medium">No briefing for today yet</h3>
                <p className="text-muted-foreground max-w-sm">
                  Start your day with a personalized summary of weather, news, and your tasks.
                </p>
                <Button 
                  onClick={handleGenerate} 
                  disabled={isGenerating}
                  size="lg"
                  className="mt-4 rounded-full px-8"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Preparing your morning...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate Briefing
                    </>
                  )}
                </Button>
              </div>
            )}
          </section>

          {/* News Section */}
          <section className="space-y-4">
            <h3 className="text-xl font-serif text-foreground px-1">Top Stories</h3>
            <NewsCard />
          </section>
        </div>

        <div className="space-y-6">
          {/* Weather Section */}
          <WeatherCard />
          
          {/* Tasks Section */}
          <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
            <h3 className="text-xl font-serif text-foreground mb-4">Today's Intentions</h3>
            <TaskList date={format(new Date(), "yyyy-MM-dd")} />
          </div>
        </div>
      </div>
    </div>
  );
}
