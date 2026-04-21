import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Footprints } from "lucide-react";

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

async function fetchRunSchedule(): Promise<Record<string, string>> {
  const res = await fetch("/api/run-schedule", { signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

export function RunCard() {
  const { data: schedule } = useQuery({
    queryKey: ["run-schedule"],
    queryFn: fetchRunSchedule,
    staleTime: 5 * 60_000,
  });

  const todayIndex = new Date().getDay().toString();
  const todayRun = schedule?.[todayIndex];

  if (!todayRun) return null;

  const isRest = /^rest$/i.test(todayRun.trim());

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-white/5 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <Footprints className="w-3.5 h-3.5 text-emerald-400" />
        <p className="text-sm sm:text-xs font-semibold text-white/55 uppercase tracking-wide">
          Today's Run — {DAYS[new Date().getDay()]}
        </p>
      </div>

      <div className={`flex items-center gap-3 bg-white/3 rounded-xl px-4 py-4 sm:py-3 ${isRest ? "opacity-50" : ""}`}>
        <div className={`w-2 h-2 rounded-full shrink-0 ${isRest ? "bg-white/20" : "bg-emerald-400"}`} />
        <p className={`text-base sm:text-sm font-medium leading-relaxed ${isRest ? "text-white/45" : "text-white/85"}`}>
          {todayRun}
        </p>
      </div>
    </motion.div>
  );
}
