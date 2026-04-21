import { Sun, Droplets, Wind, Thermometer, CheckCircle2, Circle, Sparkles, Newspaper, ExternalLink, ArrowUp } from "lucide-react";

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

export function Dashboard() {
  return (
    <div className="min-h-screen bg-[#f5f0eb]">
      {/* Top bar */}
      <nav className="bg-white border-b border-stone-200 px-8 h-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center">
            <Sun className="w-3 h-3 text-white" />
          </div>
          <span className="text-sm font-semibold text-stone-800">Morning Brief</span>
        </div>
        <span className="text-xs text-stone-400">Tuesday, April 21st</span>
        <nav className="flex gap-4 text-xs text-stone-500">
          <span className="text-amber-600 font-medium">Today</span>
          <span>History</span>
          <span>Settings</span>
        </nav>
      </nav>

      {/* Weather Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-100 px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center gap-8">
          <div>
            <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider mb-0.5">Madison Heights, MI</p>
            <div className="flex items-end gap-2">
              <span className="text-4xl font-light text-stone-900">47°F</span>
              <span className="text-stone-500 text-sm pb-1">Sunny</span>
            </div>
          </div>
          <div className="h-10 w-px bg-amber-200" />
          <div className="flex gap-6 text-sm text-stone-600">
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-4 h-4 text-amber-500" />
              <span>H: 51°F</span>
              <span className="text-stone-400">L: 31°F</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-400" />
              <span>21% humidity</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-stone-400" />
              <span>4 mph</span>
            </div>
          </div>
          <div className="ml-auto flex gap-3">
            <div className="bg-white rounded-lg border border-amber-100 px-4 py-2 text-center shadow-sm">
              <p className="text-xl font-semibold text-stone-800">2</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-wide">Tasks left</p>
            </div>
            <div className="bg-white rounded-lg border border-amber-100 px-4 py-2 text-center shadow-sm">
              <p className="text-xl font-semibold text-stone-800">6</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-wide">Headlines</p>
            </div>
            <div className="bg-white rounded-lg border border-amber-100 px-4 py-2 text-center shadow-sm">
              <div className="flex items-center gap-1 text-emerald-500">
                <ArrowUp className="w-4 h-4" />
                <p className="text-xl font-semibold">+0.4%</p>
              </div>
              <p className="text-[10px] text-stone-400 uppercase tracking-wide">S&amp;P 500</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-8 py-6">
        <div className="grid grid-cols-3 gap-5">
          {/* Briefing - 2/3 */}
          <div className="col-span-2 space-y-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2 text-amber-600">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-sm font-semibold">Today's Overview</span>
                </div>
                <button className="text-xs text-stone-400 hover:text-amber-500 transition-colors">Regenerate</button>
              </div>
              <h2 className="text-xl font-['Playfair_Display'] text-stone-900 mb-3">Good morning, Nicholas — Tuesday, April 21, 2026</h2>
              <p className="text-stone-600 text-sm leading-relaxed mb-3">
                Hope you're waking up to a calm start. It's a brisk, sunny morning at 47°F in Madison Heights — the kind of day where a quick walk can set a great tone. The air is crisp and clear with low humidity.
              </p>
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4">
                <p className="text-xs font-semibold uppercase text-amber-600 tracking-wider mb-2">Weather in Madison Heights</p>
                <p className="text-sm text-stone-700 leading-relaxed">Sunny and crisp at 47°F with very low humidity (21%) and a light breeze at 4 mph. High of 51°F expected. A light jacket will do.</p>
              </div>
            </div>

            {/* News grid */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Newspaper className="w-4 h-4 text-stone-400" />
                <span className="text-sm font-semibold text-stone-600">Top Stories</span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {news.map((item, i) => (
                  <a key={i} href="#" className="bg-white rounded-xl border border-stone-200 p-4 group hover:border-amber-200 transition-colors shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-bold uppercase text-amber-600">{item.source}</span>
                      <ExternalLink className="w-3 h-3 text-stone-200 group-hover:text-stone-400 transition-colors" />
                    </div>
                    <p className="text-sm text-stone-700 leading-snug line-clamp-2">{item.title}</p>
                    <p className="text-xs text-stone-400 mt-2">{item.time}</p>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Tasks - 1/3 */}
          <div className="space-y-5">
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <p className="text-sm font-semibold text-stone-600 mb-4">Today's Intentions</p>
              <div className="space-y-3">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-stone-50 cursor-pointer transition-colors">
                    {t.done
                      ? <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                      : <Circle className="w-4 h-4 text-stone-200 shrink-0" />}
                    <span className={`text-sm ${t.done ? "line-through text-stone-300" : "text-stone-700"}`}>{t.text}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-stone-100">
                <div className="flex items-center gap-2">
                  <input
                    className="flex-1 text-xs bg-stone-50 border border-stone-200 rounded-lg px-3 py-2 text-stone-700 placeholder:text-stone-300 outline-none focus:border-amber-300"
                    placeholder="Add intention..."
                  />
                  <button className="w-8 h-8 rounded-lg bg-amber-400 text-white flex items-center justify-center text-base font-medium hover:bg-amber-500 transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Progress card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-sm">
              <p className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">Daily Progress</p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-stone-600">1 of 3 complete</span>
                <span className="text-sm font-semibold text-amber-600">33%</span>
              </div>
              <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-amber-400 rounded-full" style={{ width: "33%" }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
