import { useListBriefingHistory } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar } from "lucide-react";
import { BriefingContent } from "@/components/briefing-content";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";

export function History() {
  const { data: briefings, isLoading } = useListBriefingHistory();

  return (
    <div className="space-y-6">
      <header>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-serif text-white tracking-tight mb-1"
        >
          Archive
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-white/40"
        >
          Revisit your past mornings
        </motion.p>
      </header>

      <div className="bg-card rounded-2xl p-6 border border-white/5">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-14 w-full bg-white/5" />
            ))}
          </div>
        ) : briefings && briefings.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {briefings.map((briefing) => (
              <AccordionItem key={briefing.id} value={`item-${briefing.id}`} className="border-white/5">
                <AccordionTrigger className="hover:no-underline hover:bg-white/3 px-4 rounded-lg transition-colors text-left">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-medium text-white/80">
                        {format(parseISO(briefing.date), "EEEE, MMMM do, yyyy")}
                      </div>
                      {briefing.weatherSummary && (
                        <div className="text-xs text-white/30 font-normal line-clamp-1 mt-0.5">
                          {briefing.weatherSummary}
                        </div>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-4 px-4">
                  <div className="bg-white/3 rounded-xl p-5 border border-white/5">
                    <BriefingContent content={briefing.content} />
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="py-16 flex flex-col items-center text-center space-y-4">
            <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center text-white/20">
              <BookOpen className="w-7 h-7" />
            </div>
            <h3 className="text-base font-medium text-white/60">No history yet</h3>
            <p className="text-sm text-white/30 max-w-sm">
              Your generated morning briefings will appear here so you can look back on past days.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
