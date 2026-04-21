import { useListBriefingHistory } from "@workspace/api-client-react";
import { format, parseISO } from "date-fns";
import { motion } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Calendar } from "lucide-react";
import { BriefingContent } from "@/components/briefing-content";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function History() {
  const { data: briefings, isLoading } = useListBriefingHistory();

  return (
    <div className="space-y-8">
      <header className="space-y-2">
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-serif text-foreground tracking-tight"
        >
          Archive
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-muted-foreground"
        >
          Revisit your past mornings
        </motion.p>
      </header>

      <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : briefings && briefings.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {briefings.map((briefing) => (
              <AccordionItem key={briefing.id} value={`item-${briefing.id}`}>
                <AccordionTrigger className="hover:no-underline hover:bg-muted/50 px-4 rounded-lg transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div className="text-left">
                      <div className="font-medium text-foreground">
                        {format(parseISO(briefing.date), "EEEE, MMMM do, yyyy")}
                      </div>
                      {briefing.weatherSummary && (
                        <div className="text-sm text-muted-foreground font-normal line-clamp-1">
                          {briefing.weatherSummary}
                        </div>
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-4 px-4">
                  <div className="bg-muted/30 rounded-xl p-6 border border-border/50">
                    <BriefingContent content={briefing.content} />
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
          <div className="py-16 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center text-muted-foreground mb-4">
              <BookOpen className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-medium">No history yet</h3>
            <p className="text-muted-foreground max-w-sm">
              Your generated morning briefings will appear here so you can look back on past days.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
