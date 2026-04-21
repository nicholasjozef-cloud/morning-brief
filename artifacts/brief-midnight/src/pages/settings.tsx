import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings2, Footprints } from "lucide-react";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const settingsSchema = z.object({
  name: z.string().min(1, "Name is required"),
  city: z.string().min(1, "City is required"),
  interests: z.string().min(1, "Interests are required"),
  timezone: z.string().min(1, "Timezone is required"),
});

type SettingsValues = z.infer<typeof settingsSchema>;

const DAYS = [
  { index: "1", label: "Monday" },
  { index: "2", label: "Tuesday" },
  { index: "3", label: "Wednesday" },
  { index: "4", label: "Thursday" },
  { index: "5", label: "Friday" },
  { index: "6", label: "Saturday" },
  { index: "0", label: "Sunday" },
];

function Field({ label, description, error, children }: {
  label: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm text-white/60">{label}</label>
      {children}
      {description && <p className="text-xs text-white/25">{description}</p>}
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}

async function fetchRunSchedule(): Promise<Record<string, string>> {
  const res = await fetch("/api/run-schedule");
  if (!res.ok) throw new Error("Failed to fetch run schedule");
  return res.json();
}

async function saveRunSchedule(schedule: Record<string, string>): Promise<Record<string, string>> {
  const res = await fetch("/api/run-schedule", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(schedule),
  });
  if (!res.ok) throw new Error("Failed to save run schedule");
  return res.json();
}

function RunScheduleSection() {
  const { toast } = useToast();
  const [draft, setDraft] = useState<Record<string, string>>({});

  const { data: schedule, isLoading } = useQuery({
    queryKey: ["run-schedule"],
    queryFn: fetchRunSchedule,
  });

  useEffect(() => {
    if (schedule) setDraft(schedule);
  }, [schedule]);

  const saveMutation = useMutation({
    mutationFn: saveRunSchedule,
    onSuccess: () => toast({ title: "Run schedule saved" }),
    onError: () => toast({ title: "Error saving schedule", variant: "destructive" }),
  });

  return (
    <div className="bg-card rounded-2xl p-6 border border-white/5">
      <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
        <Footprints className="w-4 h-4 text-emerald-400" />
        <h2 className="text-base font-medium text-white/80">Weekly Run Schedule</h2>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {DAYS.map(d => <Skeleton key={d.index} className="h-10 w-full bg-white/5" />)}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-white/30 -mt-2 mb-4">
            Enter your planned run for each day. Use "Rest" or leave blank for days off.
            This auto-fills the home screen and is included in your morning briefing.
          </p>
          {DAYS.map(({ index, label }) => (
            <div key={index} className="flex items-center gap-4">
              <span className="text-sm text-white/40 w-24 shrink-0">{label}</span>
              <input
                value={draft[index] ?? ""}
                onChange={e => setDraft(prev => ({ ...prev, [index]: e.target.value }))}
                placeholder="e.g. 5 miles easy, Rest, Cross train..."
                className="flex-1 text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white/80 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors"
              />
            </div>
          ))}

          <div className="pt-2 flex justify-end">
            <button
              onClick={() => saveMutation.mutate(draft)}
              disabled={saveMutation.isPending}
              className="flex items-center gap-2 px-7 py-2.5 bg-emerald-500 text-[#0a0f0a] rounded-full text-sm font-semibold hover:bg-emerald-400 transition-colors disabled:opacity-50"
            >
              {saveMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
              Save Schedule
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { register, handleSubmit, reset, formState: { errors } } = useForm<SettingsValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      name: "", city: "", interests: "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        name: settings.name || "",
        city: settings.city || "",
        interests: settings.interests ? settings.interests.join(", ") : "",
        timezone: settings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }
  }, [settings, reset]);

  const onSubmit = (data: SettingsValues) => {
    const interests = data.interests.split(",").map(i => i.trim()).filter(Boolean);
    updateMutation.mutate(
      { data: { ...data, interests } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Settings saved", description: "Your preferences have been updated." });
        },
        onError: () => toast({ title: "Error saving settings", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <header>
        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-serif text-white tracking-tight mb-1"
        >
          Preferences
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-white/40"
        >
          Customize your morning routine
        </motion.p>
      </header>

      <div className="bg-card rounded-2xl p-6 border border-white/5">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-white/5">
          <Settings2 className="w-4 h-4 text-emerald-400" />
          <h2 className="text-base font-medium text-white/80">Personal Details</h2>
        </div>

        {isLoading ? (
          <div className="space-y-5">
            <Skeleton className="h-10 w-full bg-white/5" />
            <Skeleton className="h-10 w-full bg-white/5" />
            <Skeleton className="h-24 w-full bg-white/5" />
            <Skeleton className="h-10 w-full bg-white/5" />
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Field label="How should we call you?" error={errors.name?.message}>
              <input
                {...register("name")}
                placeholder="Your name"
                className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white/80 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors"
              />
            </Field>

            <Field label="Location" description="Used for daily weather forecasts." error={errors.city?.message}>
              <input
                {...register("city")}
                placeholder="e.g. San Francisco, CA"
                className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white/80 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors"
              />
            </Field>

            <Field label="Topics of Interest" description="Comma separated. We'll find news matching these topics." error={errors.interests?.message}>
              <textarea
                {...register("interests")}
                placeholder="technology, design, science, global news..."
                rows={3}
                className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white/80 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors resize-none"
              />
            </Field>

            <Field label="Timezone" error={errors.timezone?.message}>
              <input
                {...register("timezone")}
                className="w-full text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white/80 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors"
              />
            </Field>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex items-center gap-2 px-7 py-2.5 bg-emerald-500 text-[#0a0f0a] rounded-full text-sm font-semibold hover:bg-emerald-400 transition-colors disabled:opacity-50"
              >
                {updateMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Preferences
              </button>
            </div>
          </form>
        )}
      </div>

      <RunScheduleSection />
    </div>
  );
}
