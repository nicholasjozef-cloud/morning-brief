import { Leaf, Droplets, Wind, Thermometer, CheckCircle2, Circle, Sparkles, Newspaper, ExternalLink, ArrowUp } from "lucide-react";

const tasks = [
  { id: 1, text: "Review quarterly report", done: true },
  { id: 2, text: "Call dentist", done: false },
  { id: 3, text: "Pick up groceries", done: false },
];

const news = [
  { source: "BBC News", title: "Global leaders gather for climate summit in Geneva", time: "9:14 AM" },
  { source: "TechCrunch", title: "OpenAI announces new reasoning model with 10x efficiency", time: "8:42 AM" },
  { source: "BBC News", title: "Markets climb as inflation data comes in lower than expected", time: "7:30 AM" },
  { source: "TechCrunch", title: "Stripe launches embedded finance tools for B2B SaaS", time: "Yesterday" },
  { source: "BBC News", title: "Scientists publish new findings on ocean warming rates", time: "Yesterday" },
  { source: "TechCrunch", title: "Apple's Vision Pro 2 reportedly in final stages of design", time: "Yesterday" },
];

export function ForestMidnight() {
  return (
    <div className="min-h-screen bg-[#0a0f0a]">
      <nav className="bg-[#0f160f] border-b border-white/5 px-8 h-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
            <Leaf className="w-3 h-3 text-[#0a0f0a]" />
          </div>
          <span className="text-sm font-semibold text-white">Morning Brief</span>
        </div>
        <span className="text-xs text-white/30">Tuesday, April 21st</span>
        <nav className="flex gap-4 text-xs text-white/40">
          <span className="text-emerald-400 font-medium">Today</span>
          <span>History</span>
          <span>Settings</span>
        </nav>
      </nav>

      {/* Weather Banner */}
      <div className="bg-gradient-to-r from-emerald-950/70 to-teal-950/50 border-b border-emerald-900/40 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-8">
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-0.5">Madison Heights, MI</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light text-white">47°F</span>
              <span className="text-white/40 text-sm pb-1">Sunny</span>
            </div>
          </div>
          <div className="h-10 w-px bg-emerald-900/60" />
          <div className="flex gap-6 text-sm text-white/50">
            <div className="flex items-center gap-1.5"><Thermometer className="w-4 h-4 text-emerald-400" /><span className="text-white/70">H: 51°F</span><span>L: 31°F</span></div>
            <div className="flex items-center gap-1.5"><Droplets className="w-4 h-4 text-teal-400" /><span>21% humidity</span></div>
            <div className="flex items-center gap-1.5"><Wind className="w-4 h-4 text-white/30" /><span>4 mph</span></div>
          </div>
          <div className="ml-auto flex gap-3">
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center">
              <p className="text-xl font-semibold text-white">2</p>
              <p className="text-[10px] text-white/30 uppercase tracking-wide">Tasks left</p>
            </div>
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center">
              <p className="text-xl font-semibold text-white">6</p>
              <p className="text-[10px] text-white/30 uppercase tracking-wide">Headlines</p>
            </div>
            <div className="bg-white/5 rounded-lg border border-emerald-900/50 px-4 py-2 text-center">
              <div className="flex items-center gap-1 text-emerald-400"><ArrowUp className="w-4 h-4" /><p className="text-xl font-semibold">+0.4%</p></div>
              <p className="text-[10px] text-white/30 uppercase tracking-wide">S&amp;P 500</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-6">
        <div className="grid grid-cols-3 gap-5">
          {/* Briefing + News */}
          <div className="col-span-2 space-y-5">
            <div className="bg-[#0f160f] rounded-2xl border border-white/5 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-semibold">Today's Overview</span>
                </div>
                <button className="text-xs text-white/25 hover:text-emerald-400 transition-colors">Regenerate</button>
              </div>
              <h2 className="text-xl font-['Playfair_Display'] text-white mb-3">Good morning, Nicholas — Tuesday, April 21, 2026</h2>
              <p className="text-white/50 text-sm leading-relaxed mb-3">
                It's a brisk, sunny morning at 47°F in Madison Heights — the kind of day where a quick walk can set a great tone. The air is crisp and clear with low humidity.
              </p>
              <div className="bg-emerald-950/50 border border-emerald-800/30 rounded-xl p-4">
                <p className="text-xs font-semibold uppercase text-emerald-400 tracking-wider mb-2">Weather</p>
                <p className="text-sm text-white/60 leading-relaxed">Sunny at 47°F, 21% humidity, 4 mph breeze. High of 51°F. A light jacket will do.</p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Newspaper className="w-4 h-4 text-white/20" />
                <span className="text-sm font-semibold text-white/40">Top Stories</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {news.map((item, i) => (
                  <a key={i} href="#" className="bg-[#0f160f] rounded-xl border border-white/5 p-4 group hover:border-emerald-800/50 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold uppercase text-emerald-400">{item.source}</span>
                      <ExternalLink className="w-3 h-3 text-white/10 group-hover:text-white/30 transition-colors" />
                    </div>
                    <p className="text-sm text-white/70 leading-snug line-clamp-2">{item.title}</p>
                    <p className="text-xs text-white/25 mt-2">{item.time}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks + Progress */}
          <div className="space-y-5">
            <div className="bg-[#0f160f] rounded-2xl border border-white/5 p-5">
              <p className="text-sm font-semibold text-white/50 mb-4">Today's Intentions</p>
              <div className="space-y-3">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
                    {t.done
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      : <Circle className="w-4 h-4 text-white/15 shrink-0" />}
                    <span className={`text-sm ${t.done ? "line-through text-white/20" : "text-white/70"}`}>{t.text}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="flex items-center gap-2">
                  <input
                    className="flex-1 text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white/50 placeholder:text-white/20 outline-none focus:border-emerald-700"
                    placeholder="Add intention..."
                  />
                  <button className="w-8 h-8 rounded-lg bg-emerald-500 text-white flex items-center justify-center text-base font-medium hover:bg-emerald-600 transition-colors">+</button>
                </div>
              </div>
            </div>

            <div className="bg-[#0f160f] rounded-2xl border border-white/5 p-5">
              <p className="text-xs font-semibold text-white/30 uppercase tracking-wider mb-3">Daily Progress</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-white/40">1 of 3 complete</span>
                <span className="text-sm font-semibold text-emerald-400">33%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: "33%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
