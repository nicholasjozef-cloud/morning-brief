import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Settings2 } from "lucide-react";
import { useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";

const settingsFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  city: z.string().min(1, "City is required for weather"),
  interests: z.string().min(1, "Interests are required"),
  timezone: z.string().min(1, "Timezone is required"),
});

type SettingsFormValues = z.infer<typeof settingsFormSchema>;

export function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettingsMutation = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: {
      name: "",
      city: "",
      interests: "",
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        name: settings.name || "",
        city: settings.city || "",
        interests: settings.interests ? settings.interests.join(", ") : "",
        timezone: settings.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }
  }, [settings, form]);

  function onSubmit(data: SettingsFormValues) {
    const interestsArray = data.interests.split(",").map(i => i.trim()).filter(i => i.length > 0);
    
    updateSettingsMutation.mutate(
      { data: { ...data, interests: interestsArray } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({
            title: "Settings updated",
            description: "Your preferences have been saved.",
          });
        },
        onError: () => {
          toast({
            title: "Error saving settings",
            description: "Please try again later.",
            variant: "destructive",
          });
        },
      }
    );
  }

  return (
    <div className="space-y-8 max-w-2xl mx-auto">
      <header className="space-y-2">
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl font-serif text-foreground tracking-tight"
        >
          Preferences
        </motion.h1>
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-lg text-muted-foreground"
        >
          Customize your morning routine
        </motion.p>
      </header>

      <div className="bg-card rounded-2xl p-6 md:p-8 shadow-sm border border-border/50">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/40">
          <Settings2 className="w-5 h-5 text-primary" />
          <h2 className="text-xl font-medium">Personal Details</h2>
        </div>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>How should we call you?</FormLabel>
                    <FormControl>
                      <Input placeholder="Your name" {...field} className="bg-muted/50 border-border/50 focus:bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. San Francisco, CA" {...field} className="bg-muted/50 border-border/50 focus:bg-background" />
                    </FormControl>
                    <FormDescription>
                      Used for daily weather forecasts.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="interests"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Topics of Interest</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="technology, design, science, global news..." 
                        {...field} 
                        className="resize-none bg-muted/50 border-border/50 focus:bg-background h-24" 
                      />
                    </FormControl>
                    <FormDescription>
                      Comma separated. We'll find news stories matching these topics.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timezone</FormLabel>
                    <FormControl>
                      <Input {...field} className="bg-muted/50 border-border/50 focus:bg-background" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="pt-4 flex justify-end">
                <Button 
                  type="submit" 
                  disabled={updateSettingsMutation.isPending}
                  className="rounded-full px-8"
                >
                  {updateSettingsMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Save Preferences
                </Button>
              </div>
            </form>
          </Form>
        )}
      </div>
    </div>
  );
}
