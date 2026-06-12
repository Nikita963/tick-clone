"use client";

import { useState } from "react";
import { Check, Calendar, ListChecks } from "lucide-react";
import { Task } from "@/types";
import { PriorityIndicator } from "@/components/PriorityBadge";
import { formatDisplayDate, formatTime } from "@/lib/utils";
import { useApp } from "@/context/AppContext";

interface TaskItemProps {
  task: Task;
  listName?: string;
}

export function TaskItem({ task, listName }: TaskItemProps) {
  const { selectedTaskId, setSelectedTaskId, toggleTask, data } = useApp();
  const [completing, setCompleting] = useState(false);
  const isSelected = selectedTaskId === task.id;

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!task.completed) {
      setCompleting(true);
      setTimeout(() => {
        toggleTask(task.id);
        setCompleting(false);
      }, 400);
    } else {
      toggleTask(task.id);
    }
  };

  const taskTags = data.tags.filter((t) => task.tagIds.includes(t.id));
  const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

  return (
    <div
      onClick={() => setSelectedTaskId(task.id)}
      className={`group flex cursor-pointer items-start gap-3 rounded-xl px-4 py-3 transition-all ${
        isSelected
          ? "bg-accent/5 ring-1 ring-accent/20"
          : "hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
      }`}
    >
      <button
        onClick={handleToggle}
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-all duration-300 ${
          task.completed || completing
            ? "border-accent bg-accent text-white"
            : "border-gray-300 hover:border-accent dark:border-gray-600"
        }`}
      >
        {(task.completed || completing) && <Check size={12} strokeWidth={3} />}
      </button>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <PriorityIndicator priority={task.priority} />
          <span
            className={`text-sm font-medium transition-all duration-300 ${
              completing ? "animate-check-strike task-complete" : ""
            } ${task.completed ? "task-complete" : ""}`}
          >
            {task.title}
          </span>
        </div>

        <div className="mt-1 flex flex-wrap items-center gap-2">
          {task.dueDate && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Calendar size={12} />
              {formatDisplayDate(task.dueDate)}
              {task.dueTime && ` ${formatTime(task.dueTime)}`}
            </span>
          )}
          {listName && (
            <span className="text-xs text-gray-400">{listName}</span>
          )}
          {task.subtasks.length > 0 && (
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <ListChecks size={12} />
              {completedSubtasks}/{task.subtasks.length}
            </span>
          )}
          {taskTags.map((tag) => (
            <span
              key={tag.id}
              className="rounded-full px-2 py-0.5 text-[10px] font-medium"
              style={{ backgroundColor: tag.color + "20", color: tag.color }}
            >
              {tag.name}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
