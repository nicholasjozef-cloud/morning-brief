import { Sun, Droplets, Wind, ExternalLink, CheckCircle2, Circle, Sparkles } from "lucide-react";

const tasks = [
  { id: 1, text: "Review quarterly report", done: true },
  { id: 2, text: "Call dentist", done: false },
  { id: 3, text: "Pick up groceries", done: false },
];

const news = [
  { source: "BBC News", title: "Global leaders gather for climate summit in Geneva", time: "Apr 21" },
  { source: "TechCrunch", title: "OpenAI announces new reasoning model with 10x efficiency gains", time: "Apr 21" },
  { source: "BBC News", title: "Markets climb as inflation data comes in lower than expected", time: "Apr 20" },
  { source: "TechCrunch", title: "Stripe launches embedded finance tools for B2B SaaS companies", time: "Apr 20" },
];

export function Editorial() {
  return (
    <div className="min-h-screen bg-[#fdf8f2] font-sans">
      {/* Masthead */}
      <header className="border-b border-stone-200 px-10 py-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <div className="w-6 h-6 rounded-full bg-amber-400 flex items-center justify-center">
              <Sun className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-stone-900">Morning Brief</span>
          </div>
          <p className="text-xs text-stone-400 font-medium ml-8 tracking-wider uppercase">Tuesday, April 21st</p>
        </div>
        {/* Inline weather strip */}
        <div className="flex items-center gap-5 text-sm text-stone-600 border border-stone-200 rounded-full px-5 py-2 bg-white shadow-sm">
          <span className="font-medium text-stone-800">Madison Heights</span>
          <span className="text-amber-500 font-bold">47°F</span>
          <span className="text-stone-500">Sunny</span>
          <div className="flex items-center gap-1 text-stone-400"><Droplets className="w-3 h-3" />21%</div>
          <div className="flex items-center gap-1 text-stone-400"><Wind className="w-3 h-3" />4 mph</div>
        </div>
        <nav className="flex gap-5 text-sm text-stone-500">
          <span className="text-amber-600 font-medium border-b-2 border-amber-400 pb-0.5">Today</span>
          <span className="hover:text-stone-800 cursor-pointer">History</span>
          <span className="hover:text-stone-800 cursor-pointer">Settings</span>
        </nav>
      </header>

      <div className="max-w-6xl mx-auto px-10 py-8">
        {/* Full-width Briefing */}
        <section className="mb-8 pb-8 border-b border-stone-200">
          <div className="flex items-center gap-2 text-amber-600 text-xs font-semibold uppercase tracking-widest mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            AI Morning Brief
          </div>
          <h1 className="text-3xl font-['Playfair_Display'] text-stone-900 mb-1">Good morning, Nicholas</h1>
          <p className="text-stone-500 mb-5 text-sm">Your personalized briefing for Tuesday, April 21, 2026</p>
          <div className="grid grid-cols-3 gap-6 text-stone-700 text-[15px] leading-relaxed">
            <div>
              <p className="font-semibold text-stone-900 mb-2 font-['Playfair_Display'] text-lg">Weather Outlook</p>
              <p>It's a sunny, crisp morning at 47°F in Madison Heights — low humidity keeps the air feeling fresh. A light breeze and clear skies make this a great day for a walk.</p>
            </div>
            <div>
              <p className="font-semibold text-stone-900 mb-2 font-['Playfair_Display'] text-lg">What's Happening</p>
              <p>Global leaders are gathering in Geneva as climate talks intensify. Markets are reacting positively to softer inflation data, while OpenAI's new model announcement is dominating tech headlines.</p>
            </div>
            <div>
              <p className="font-semibold text-stone-900 mb-2 font-['Playfair_Display'] text-lg">Your Day</p>
              <p>You have 3 items on your list today — the quarterly report review is already done. Two things remain: calling the dentist and groceries. Keep the momentum going.</p>
            </div>
          </div>
        </section>

        {/* Two-column: News + Tasks */}
        <div className="grid grid-cols-3 gap-8">
          {/* News - 2/3 width */}
          <div className="col-span-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-400 mb-4">Top Stories</p>
            <div className="space-y-0 divide-y divide-stone-100">
              {news.map((item, i) => (
                <div key={i} className="py-4 flex items-start justify-between gap-4 group cursor-pointer">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-600 mr-2">{item.source}</span>
                    <p className="text-stone-800 font-medium leading-snug mt-1 group-hover:text-amber-700 transition-colors">{item.title}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 text-stone-300 group-hover:text-stone-400">
                    <span className="text-xs text-stone-400">{item.time}</span>
                    <ExternalLink className="w-3 h-3" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tasks - 1/3 width */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-stone-400 mb-4">Today's Intentions</p>
            <div className="space-y-3">
              {tasks.map((t) => (
                <div key={t.id} className="flex items-center gap-3 text-sm">
                  {t.done
                    ? <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                    : <Circle className="w-4 h-4 text-stone-300 shrink-0" />}
                  <span className={t.done ? "line-through text-stone-400" : "text-stone-700"}>{t.text}</span>
                </div>
              ))}
              <div className="flex items-center gap-2 mt-4">
                <input
                  className="flex-1 text-sm bg-white border border-stone-200 rounded-lg px-3 py-2 text-stone-700 placeholder:text-stone-300 outline-none focus:border-amber-300"
                  placeholder="Add intention..."
                />
                <button className="w-8 h-8 rounded-lg bg-amber-400 text-white flex items-center justify-center text-lg font-light hover:bg-amber-500 transition-colors">+</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
