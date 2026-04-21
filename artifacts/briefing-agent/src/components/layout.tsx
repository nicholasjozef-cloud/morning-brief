import { Link, useLocation } from "wouter";
import { format } from "date-fns";
import { Settings, History, Leaf, Menu } from "lucide-react";
import { Button } from "./ui/button";
import { ReactNode } from "react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const navItems = [
    { href: "/", label: "Today" },
    { href: "/history", label: "History" },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full bg-[#1e2d1f] border-b border-black/20 shadow-sm">
        <div className="container mx-auto max-w-6xl px-6 h-12 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-emerald-500 flex items-center justify-center">
              <Leaf className="w-3.5 h-3.5 text-[#1e2d1f]" />
            </div>
            <span className="text-base font-semibold text-white tracking-tight">
              Morning Brief
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {navItems.map((item) => {
              const isActive = location === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    isActive ? "text-emerald-400" : "text-white/50 hover:text-white/80"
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
              <Button variant="ghost" size="icon" className="text-white/70 hover:text-white hover:bg-white/10">
                <Menu className="w-5 h-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[250px] bg-[#1e2d1f] border-l border-white/10">
              <nav className="flex flex-col gap-2 mt-8">
                {navItems.map((item) => {
                  const isActive = location === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-emerald-500/20 text-emerald-400"
                          : "text-white/60 hover:bg-white/5 hover:text-white"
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

      <main className="flex-1 container mx-auto max-w-6xl px-6 py-6 md:py-8">
        {children}
      </main>

      <footer className="border-t border-border/40 py-4 mt-8">
        <div className="container mx-auto max-w-6xl px-6 text-center text-sm text-muted-foreground">
          {format(new Date(), "MMMM d, yyyy")}
        </div>
      </footer>
    </div>
  );
}
