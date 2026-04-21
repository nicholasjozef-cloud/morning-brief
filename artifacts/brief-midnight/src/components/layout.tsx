import { Link, useLocation } from "wouter";
import { format } from "date-fns";
import { Leaf, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { ReactNode } from "react";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Today" },
    { href: "/history", label: "History" },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 bg-[#0f160f] border-b border-white/5">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 h-14 md:h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
              <Leaf className="w-3 h-3 text-[#0a0f0a]" />
            </div>
            <span className="text-base md:text-sm font-semibold text-white">Morning Brief</span>
          </div>

          <span className="hidden md:block text-xs text-white/30">{format(new Date(), "EEEE, MMMM do")}</span>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-5">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-xs font-medium transition-colors ${
                    isActive ? "text-emerald-400" : "text-white/40 hover:text-white/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Mobile Nav */}
          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-white/50 hover:text-white hover:bg-white/5">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[220px] bg-[#0f160f] border-l border-white/5">
              <nav className="flex flex-col gap-1 mt-8">
                {navItems.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "text-white/50 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </header>

      <main className="flex-1 container mx-auto max-w-6xl px-4 sm:px-6 py-4 sm:py-6 md:py-8">
        {children}
      </main>

      <footer className="border-t border-white/5 py-4 mt-8">
        <div className="container mx-auto max-w-6xl px-4 sm:px-6 text-center text-xs text-white/20">
          {format(new Date(), "MMMM d, yyyy")}
        </div>
      </footer>
    </div>
  );
}
