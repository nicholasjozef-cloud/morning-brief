import { useGetNews } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Newspaper } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export function NewsCard() {
  const { data: headlines, isLoading } = useGetNews();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-card rounded-xl p-4 border border-border/50">
            <Skeleton className="h-3 w-20 mb-3" />
            <Skeleton className="h-4 w-full mb-1" />
            <Skeleton className="h-4 w-3/4 mb-3" />
            <Skeleton className="h-3 w-16" />
          </div>
        ))}
      </div>
    );
  }

  if (!headlines || headlines.length === 0) {
    return (
      <div className="bg-muted/30 rounded-xl p-6 text-center border border-border/50">
        <Newspaper className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No recent headlines found.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {headlines.slice(0, 6).map((headline, index) => (
        <motion.a
          key={index}
          href={headline.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.07 }}
          className="group bg-card rounded-xl p-4 border border-border/50 hover:border-primary/30 transition-colors shadow-sm"
        >
          <div className="flex items-start justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
              {headline.source}
            </span>
            <ExternalLink className="w-3 h-3 text-border group-hover:text-muted-foreground transition-colors shrink-0" />
          </div>
          <p className="text-sm font-medium leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
            {headline.title}
          </p>
          {headline.publishedAt && !isNaN(new Date(headline.publishedAt).getTime()) && (
            <p className="text-xs text-muted-foreground">
              {format(new Date(headline.publishedAt), "MMM d")}
            </p>
          )}
        </motion.a>
      ))}
    </div>
  );
}
