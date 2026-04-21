import { useState } from "react";
import { useListTasks, useCreateTask, useUpdateTask, useDeleteTask, getListTasksQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Trash2, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

interface TaskListProps {
  date: string;
}

export function TaskList({ date }: TaskListProps) {
  const { data: tasks, isLoading } = useListTasks({ date }, { query: { queryKey: getListTasksQueryKey({ date }) } });
  const createTaskMutation = useCreateTask();
  const updateTaskMutation = useUpdateTask();
  const deleteTaskMutation = useDeleteTask();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [newTaskContent, setNewTaskContent] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskContent.trim()) return;

    createTaskMutation.mutate(
      { data: { content: newTaskContent, date } },
      {
        onSuccess: () => {
          setNewTaskContent("");
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey({ date }) });
        },
        onError: () => {
          toast({ title: "Failed to add task", variant: "destructive" });
        }
      }
    );
  };

  const handleToggle = (id: number, completed: boolean) => {
    // Optimistic update
    queryClient.setQueryData(getListTasksQueryKey({ date }), (old: any) => {
      if (!old) return old;
      return old.map((t: any) => t.id === id ? { ...t, completed } : t);
    });

    updateTaskMutation.mutate(
      { id, data: { completed } },
      {
        onError: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey({ date }) });
          toast({ title: "Failed to update task", variant: "destructive" });
        }
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteTaskMutation.mutate(
      { id },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey({ date }) });
        },
        onError: () => {
          toast({ title: "Failed to delete task", variant: "destructive" });
        }
      }
    );
  };

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="flex gap-2">
        <Input
          placeholder="Set an intention for today..."
          value={newTaskContent}
          onChange={(e) => setNewTaskContent(e.target.value)}
          className="bg-muted/30 border-border/50 focus:bg-background rounded-xl"
          disabled={createTaskMutation.isPending}
        />
        <Button 
          type="submit" 
          size="icon" 
          disabled={!newTaskContent.trim() || createTaskMutation.isPending}
          className="rounded-xl shrink-0"
        >
          <Plus className="w-4 h-4" />
        </Button>
      </form>

      <div className="pt-2">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-5 w-5 rounded-md shrink-0" />
                <Skeleton className="h-5 w-full" />
              </div>
            ))}
          </div>
        ) : tasks && tasks.length > 0 ? (
          <div className="space-y-1">
            <AnimatePresence mode="popLayout">
              {tasks.map((task) => (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`group flex items-center gap-3 p-2 -mx-2 rounded-xl transition-colors hover:bg-muted/30 ${
                    task.completed ? "opacity-60" : ""
                  }`}
                >
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={(checked) => handleToggle(task.id, !!checked)}
                    className={`rounded-md w-5 h-5 transition-all ${
                      task.completed ? "data-[state=checked]:bg-primary data-[state=checked]:border-primary" : "border-muted-foreground/30"
                    }`}
                  />
                  <span className={`flex-1 text-sm transition-all ${
                    task.completed ? "line-through text-muted-foreground" : "text-foreground font-medium"
                  }`}>
                    {task.content}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 h-8 w-8 text-muted-foreground hover:text-destructive transition-opacity"
                    onClick={() => handleDelete(task.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-6 text-muted-foreground">
            <CheckCircle2 className="w-8 h-8 mx-auto mb-2 opacity-20" />
            <p className="text-sm">No tasks for today. Start fresh!</p>
          </div>
        )}
      </div>
    </div>
  );
}
