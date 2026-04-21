import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings2 } from "lucide-react";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const settingsSchema = z.object({
  name: z.string().min(1, "Name is required"),
  city: z.string().min(1, "City is required"),
  interests: z.string().min(1, "Interests are required"),
  timezone: z.string().min(1, "Timezone is required"),
});

type SettingsValues = z.infer<typeof settingsSchema>;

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
    </div>
  );
}
