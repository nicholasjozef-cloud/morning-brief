import ReactMarkdown from "react-markdown";
import { motion } from "framer-motion";

interface BriefingContentProps {
  content: string;
}

export function BriefingContent({ content }: BriefingContentProps) {
  if (!content) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="prose prose-invert prose-green max-w-none
                 prose-headings:font-serif prose-headings:font-normal prose-headings:text-white
                 prose-p:leading-relaxed prose-p:text-white/60 prose-p:text-sm
                 prose-strong:font-semibold prose-strong:text-white/90
                 prose-a:text-emerald-400 prose-a:no-underline hover:prose-a:underline
                 prose-li:my-0.5 prose-li:text-white/60"
    >
      <ReactMarkdown>{content}</ReactMarkdown>
    </motion.div>
  );
}
