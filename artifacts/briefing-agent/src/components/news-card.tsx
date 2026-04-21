import { useGetNews } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, Newspaper } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";

export function NewsCard() {
  const { data: headlines, isLoading } = useGetNews();

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card rounded-xl p-4 border border-border/50">
            <Skeleton className="h-5 w-full mb-2" />
            <Skeleton className="h-5 w-3/4 mb-4" />
            <div className="flex justify-between">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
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
    <div className="space-y-3">
      {headlines.slice(0, 4).map((headline, index) => (
        <motion.a
          key={index}
          href={headline.url}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="block group bg-card hover:bg-muted/30 rounded-xl p-4 border border-border/50 transition-colors"
        >
          <h4 className="text-base font-medium leading-snug text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-3">
            {headline.title}
          </h4>
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold px-2 py-0.5 bg-muted rounded-full">
                {headline.source}
              </span>
              {headline.category && (
                <span className="capitalize">{headline.category}</span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              {headline.publishedAt && !isNaN(new Date(headline.publishedAt).getTime()) && (
                <span>{format(new Date(headline.publishedAt), "MMM d")}</span>
              )}
              <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </motion.a>
      ))}
    </div>
  );
}
