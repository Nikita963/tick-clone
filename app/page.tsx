"use client";

import { CalendarPanel } from "@/components/CalendarPanel";
import { TaskDetailPanel } from "@/components/TaskDetailPanel";
import { useApp } from "@/context/AppContext";

export default function Home() {
  const { hydrated, selectedTaskId } = useApp();

  if (!hydrated) {
    return (
      <div className="flex h-screen items-center justify-center bg-surface-secondary dark:bg-surface-dark">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <CalendarPanel />
      {selectedTaskId && <TaskDetailPanel />}
    </div>
  );
}
