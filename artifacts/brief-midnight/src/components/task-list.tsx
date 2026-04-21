import { useState } from "react";
import { useListTasks, useCreateTask, useUpdateTask, useDeleteTask, getListTasksQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Circle, Plus, Trash2 } from "lucide-react";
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
  const [newContent, setNewContent] = useState("");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;
    createTaskMutation.mutate(
      { data: { content: newContent, date } },
      {
        onSuccess: () => {
          setNewContent("");
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey({ date }) });
        },
        onError: () => toast({ title: "Failed to add task", variant: "destructive" }),
      }
    );
  };

  const handleToggle = (id: number, completed: boolean) => {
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
        },
      }
    );
  };

  const handleDelete = (id: number) => {
    deleteTaskMutation.mutate(
      { id },
      {
        onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTasksQueryKey({ date }) }),
        onError: () => toast({ title: "Failed to delete task", variant: "destructive" }),
      }
    );
  };

  return (
    <div className="space-y-4">
      <div>
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="h-4 w-4 rounded-full bg-white/10" />
                <Skeleton className="h-4 flex-1 bg-white/10" />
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
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  className="group flex items-center gap-2.5 p-2 -mx-2 rounded-lg hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <button
                    onClick={() => handleToggle(task.id, !task.completed)}
                    className="shrink-0 transition-colors"
                  >
                    {task.completed
                      ? <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      : <Circle className="w-4 h-4 text-white/15 hover:text-emerald-400/50 transition-colors" />}
                  </button>
                  <span className={`flex-1 text-sm ${task.completed ? "line-through text-white/20" : "text-white/70"}`}>
                    {task.content}
                  </span>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-white/20 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="text-center py-5">
            <CheckCircle2 className="w-6 h-6 text-white/10 mx-auto mb-2" />
            <p className="text-xs text-white/25">No tasks for today. Start fresh!</p>
          </div>
        )}
      </div>

      <form onSubmit={handleCreate} className="flex items-center gap-2 pt-2 border-t border-white/5">
        <input
          className="flex-1 text-xs bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white/60 placeholder:text-white/20 outline-none focus:border-emerald-700 transition-colors"
          placeholder="Add intention..."
          value={newContent}
          onChange={(e) => setNewContent(e.target.value)}
          disabled={createTaskMutation.isPending}
        />
        <button
          type="submit"
          disabled={!newContent.trim() || createTaskMutation.isPending}
          className="w-8 h-8 rounded-lg bg-emerald-500 text-[#0a0f0a] flex items-center justify-center hover:bg-emerald-400 transition-colors disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
