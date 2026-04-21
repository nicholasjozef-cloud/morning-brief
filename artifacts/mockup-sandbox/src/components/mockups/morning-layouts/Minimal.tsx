import { Sun, Droplets, Wind, CheckCircle2, Circle, Sparkles, ExternalLink } from "lucide-react";

const tasks = [
  { id: 1, text: "Review quarterly report", done: true },
  { id: 2, text: "Call dentist", done: false },
  { id: 3, text: "Pick up groceries", done: false },
];

const news = [
  { source: "BBC News", title: "Global leaders gather for climate summit in Geneva", time: "Apr 21" },
  { source: "TechCrunch", title: "OpenAI announces new reasoning model with 10x efficiency", time: "Apr 21" },
  { source: "BBC News", title: "Markets climb as inflation data comes in lower than expected", time: "Apr 20" },
];

export function Minimal() {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center py-12 px-6">
      <div className="w-full max-w-[520px] space-y-6">

        {/* Greeting */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center">
              <Sun className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-sm font-medium text-stone-400 tracking-wide">Morning Brief</span>
          </div>
          <h1 className="text-4xl font-['Playfair_Display'] text-stone-900 mt-3">Good Morning</h1>
          <p className="text-stone-400 text-sm mt-1">Tuesday, April 21st</p>
        </div>

        {/* Weather pill */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl font-light text-stone-800">47°F</span>
            <div>
              <p className="text-sm font-medium text-stone-700">Sunny</p>
              <p className="text-xs text-stone-400">Madison Heights, MI</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs text-stone-400">
            <div className="flex items-center gap-1"><Droplets className="w-3 h-3" />21%</div>
            <div className="flex items-center gap-1"><Wind className="w-3 h-3" />4 mph</div>
            <span>H: 51° / L: 31°</span>
          </div>
        </div>

        {/* Briefing */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-6">
          <div className="flex items-center gap-1.5 text-amber-500 text-xs font-semibold uppercase tracking-widest mb-3">
            <Sparkles className="w-3 h-3" />
            Today's Briefing
          </div>
          <p className="text-stone-800 leading-relaxed text-[15px]">
            <span className="font-medium">Good morning, Nicholas.</span> Skies are clear and it's a brisk 47°F — a great morning to step outside. Climate talks are front-page news and markets are looking up on cooler inflation. You've already knocked out your quarterly review. Two things left on today's list.
          </p>
          <button className="mt-4 text-xs text-stone-400 hover:text-amber-500 transition-colors flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Regenerate
          </button>
        </div>

        {/* Tasks */}
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest mb-3">Intentions</p>
          <div className="space-y-2.5">
            {tasks.map((t) => (
              <div key={t.id} className="flex items-center gap-2.5 text-sm">
                {t.done
                  ? <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                  : <Circle className="w-4 h-4 text-stone-200 shrink-0" />}
                <span className={t.done ? "line-through text-stone-300" : "text-stone-700"}>{t.text}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 mt-3 pt-3 border-t border-stone-50">
            <input
              className="flex-1 text-sm text-stone-700 placeholder:text-stone-300 outline-none bg-transparent"
              placeholder="Add an intention..."
            />
            <button className="w-6 h-6 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center text-base font-light hover:bg-amber-200 transition-colors">+</button>
          </div>
        </div>

        {/* News */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-widest px-1">Top Stories</p>
          {news.map((item, i) => (
            <div key={i} className="bg-white rounded-xl border border-stone-100 px-4 py-3 flex items-start justify-between gap-3 group cursor-pointer hover:border-amber-200 transition-colors">
              <div>
                <span className="text-[10px] font-bold uppercase text-amber-500">{item.source}</span>
                <p className="text-sm text-stone-700 mt-0.5 leading-snug">{item.title}</p>
              </div>
              <ExternalLink className="w-3 h-3 text-stone-200 group-hover:text-stone-400 shrink-0 mt-1 transition-colors" />
            </div>
          ))}
        </div>

        {/* Nav */}
        <div className="flex justify-center gap-6 pt-2">
          <span className="text-xs text-amber-500 font-medium border-b border-amber-300">Today</span>
          <span className="text-xs text-stone-400 cursor-pointer hover:text-stone-600">History</span>
          <span className="text-xs text-stone-400 cursor-pointer hover:text-stone-600">Settings</span>
        </div>
      </div>
    </div>
  );
}
