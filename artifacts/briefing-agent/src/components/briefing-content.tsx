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
      className="prose prose-orange dark:prose-invert max-w-none 
                 prose-headings:font-serif prose-headings:font-normal
                 prose-p:leading-relaxed prose-p:text-foreground/90
                 prose-strong:font-semibold prose-strong:text-foreground
                 prose-a:text-primary prose-a:no-underline hover:prose-a:underline
                 prose-li:my-1"
    >
      <ReactMarkdown>{content}</ReactMarkdown>
    </motion.div>
  );
}
