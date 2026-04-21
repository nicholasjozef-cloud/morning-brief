import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { CalendarDays, MapPin } from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  location: string | null;
  start: string | null;
  end: string | null;
  isAllDay: boolean;
}

async function fetchTodayCalendar(): Promise<CalendarEvent[]> {
  const res = await fetch("/api/calendar/today", { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error("Failed");
  return res.json();
}

function formatEventTime(event: CalendarEvent): string {
  if (event.isAllDay) return "All day";
  if (!event.start) return "Time TBD";

  const start = new Date(event.start);
  const end = event.end ? new Date(event.end) : null;
  const timeFormat = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  if (!end || Number.isNaN(end.getTime())) {
    return timeFormat.format(start);
  }

  return `${timeFormat.format(start)}–${timeFormat.format(end)}`;
}

export function DayCard() {
  const { data: events, isLoading, isError } = useQuery({
    queryKey: ["calendar-today"],
    queryFn: fetchTodayCalendar,
    staleTime: 5 * 60_000,
    refetchInterval: 10 * 60_000,
    retry: 1,
  });

  if (isLoading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-2xl border border-white/5 p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <CalendarDays className="w-3.5 h-3.5 text-emerald-400" />
        <p className="text-sm sm:text-xs font-semibold text-white/55 uppercase tracking-wide">Your Day</p>
      </div>

      {isError ? (
        <div className="bg-white/3 rounded-xl px-4 py-4 text-base sm:text-sm text-white/45">
          Calendar unavailable
        </div>
      ) : events && events.length > 0 ? (
        <div className="space-y-3">
          {events.map((event, i) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: -4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-start gap-3"
            >
              <span className="text-[10px] sm:text-[9px] font-bold uppercase tracking-wider w-16 sm:w-14 shrink-0 pt-3 text-emerald-400">
                {formatEventTime(event)}
              </span>
              <div className="flex-1 bg-white/3 rounded-xl sm:rounded-lg px-3 py-3 sm:py-2 min-w-0">
                <p className="text-base sm:text-sm font-semibold text-white/85 leading-snug">
                  {event.title}
                </p>
                {event.location && (
                  <div className="flex items-center gap-1.5 mt-1 text-sm sm:text-[10px] text-white/40">
                    <MapPin className="w-3 h-3 shrink-0" />
                    <span className="truncate">{event.location}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-white/3 rounded-xl px-4 py-4 text-base sm:text-sm text-white/55">
          No calendar events today
        </div>
      )}
    </motion.div>
  );
}