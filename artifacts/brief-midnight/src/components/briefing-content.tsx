import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

interface BriefingContentProps {
  content: string;
}

const REMOVED_SECTION_TITLES = new Set([
  "your day",
  "a simple intention",
  "simple intention",
  "intention",
  "todays tasks",
  "today's tasks",
]);

function removeNarrativeDaySections(content: string): string {
  const lines = content.split("\n");
  const kept: string[] = [];
  let skipping = false;

  for (const line of lines) {
    const heading = line.match(/^(#{1,6})\s+(.+)$/);

    if (heading) {
      const title = heading[2]
        .replace(/[*_`]/g, "")
        .replace(/[^\w\s']/g, "")
        .trim()
        .toLowerCase();

      skipping = REMOVED_SECTION_TITLES.has(title);

      if (skipping) {
        continue;
      }
    }

    if (!skipping) {
      kept.push(line);
    }
  }

  return kept.join("\n").trim();
}

export function BriefingContent({ content }: BriefingContentProps) {
  if (!content) return null;
  const displayContent = removeNarrativeDaySections(content);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="prose prose-invert prose-green max-w-none
                 prose-headings:font-serif prose-headings:font-normal prose-headings:text-white
                 prose-p:leading-7 prose-p:text-white/70 prose-p:text-base sm:prose-p:text-sm sm:prose-p:leading-relaxed
                 prose-strong:font-semibold prose-strong:text-white/90
                 prose-a:text-emerald-400 prose-a:no-underline hover:prose-a:underline
                 prose-li:my-1 prose-li:text-white/70 prose-li:text-base sm:prose-li:text-sm"
    >
      <ReactMarkdown>{displayContent}</ReactMarkdown>
    </motion.div>
  );
}
