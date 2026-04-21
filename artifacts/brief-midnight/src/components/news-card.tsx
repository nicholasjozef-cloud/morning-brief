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
          <div key={i} className="bg-card rounded-xl p-5 sm:p-4 border border-white/5">
            <Skeleton className="h-3 w-20 mb-3 bg-white/10" />
            <Skeleton className="h-4 w-full mb-1 bg-white/10" />
            <Skeleton className="h-4 w-3/4 mb-3 bg-white/10" />
            <Skeleton className="h-3 w-16 bg-white/10" />
          </div>
        ))}
      </div>
    );
  }

  if (!headlines || headlines.length === 0) {
    return (
      <div className="bg-card rounded-xl p-6 text-center border border-white/5">
        <Newspaper className="w-8 h-8 text-white/20 mx-auto mb-3" />
        <p className="text-base sm:text-sm text-white/40">No recent headlines found.</p>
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
          className="group bg-card rounded-xl border border-white/5 p-5 sm:p-4 hover:border-emerald-800/50 transition-colors"
        >
          <div className="flex items-start justify-between mb-2">
            <span className="text-xs sm:text-[10px] font-bold uppercase tracking-wider text-emerald-400">
              {headline.source}
            </span>
            <ExternalLink className="w-3 h-3 text-white/10 group-hover:text-white/30 transition-colors shrink-0" />
          </div>
          <p className="text-base sm:text-sm text-white/80 leading-6 sm:leading-snug line-clamp-3 sm:line-clamp-2 mb-3 sm:mb-2 group-hover:text-white/90 transition-colors">
            {headline.title}
          </p>
          {headline.publishedAt && !isNaN(new Date(headline.publishedAt).getTime()) && (
            <p className="text-sm sm:text-xs text-white/35">
              {format(new Date(headline.publishedAt), "h:mm aa")}
            </p>
          )}
        </motion.a>
      ))}
    </div>
  );
}
