import { useGetWeather } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CloudRain, CloudSun, Cloud, Sun, Wind, Droplets, Thermometer, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export function WeatherCard() {
  const { data: weather, isLoading } = useGetWeather();

  if (isLoading) {
    return (
      <div className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <Skeleton className="h-16 w-1/2" />
        <div className="flex gap-4 pt-4">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    );
  }

  if (!weather) {
    return null;
  }

  // Map condition to icon
  const getIcon = (condition: string) => {
    const c = condition.toLowerCase();
    if (c.includes("rain") || c.includes("drizzle")) return <CloudRain className="w-12 h-12 text-blue-400" />;
    if (c.includes("cloud") && c.includes("sun")) return <CloudSun className="w-12 h-12 text-slate-400" />;
    if (c.includes("cloud") || c.includes("overcast")) return <Cloud className="w-12 h-12 text-slate-400" />;
    return <Sun className="w-12 h-12 text-primary" />;
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-card rounded-2xl p-6 shadow-sm border border-border/50 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10" />
      
      <div className="flex items-center gap-1.5 text-muted-foreground mb-4">
        <MapPin className="w-4 h-4" />
        <span className="text-sm font-medium">{weather.city}</span>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <div className="text-5xl font-light tracking-tighter text-foreground">
            {Math.round(weather.temperature)}°F
          </div>
          <div className="text-sm text-muted-foreground mt-1 capitalize font-medium">
            {weather.condition}
          </div>
        </div>
        <div className="p-2 bg-muted/30 rounded-xl">
          {getIcon(weather.condition)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-border/40">
        {weather.high !== undefined && weather.low !== undefined && (
          <div className="flex items-center gap-2">
            <Thermometer className="w-4 h-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-foreground font-medium">H: {Math.round(weather.high)}°F</span>
              <span className="text-muted-foreground ml-2">L: {Math.round(weather.low)}°F</span>
            </div>
          </div>
        )}
        
        {weather.humidity !== undefined && (
          <div className="flex items-center gap-2">
            <Droplets className="w-4 h-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-foreground font-medium">{weather.humidity}%</span>
              <span className="text-muted-foreground ml-1">Hum</span>
            </div>
          </div>
        )}

        {weather.windSpeed !== undefined && (
          <div className="flex items-center gap-2">
            <Wind className="w-4 h-4 text-muted-foreground" />
            <div className="text-sm">
              <span className="text-foreground font-medium">{Math.round(weather.windSpeed)}</span>
              <span className="text-muted-foreground ml-1">mph</span>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
