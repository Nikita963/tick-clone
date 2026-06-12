"use client";

import { Task, TaskList } from "@/types";
import {
  addDays,
  AGENDA_DAYS,
  getTaskColor,
  getTasksForDate,
  isAllDayTask,
  isSameDay,
  toDateString,
} from "@/lib/calendar";
import { formatTimeRange } from "@/lib/parseTime";

interface AgendaViewProps {
  startDate: Date;
  tasks: Task[];
  lists: TaskList[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
}

export function AgendaView({
  startDate,
  tasks,
  lists,
  selectedTaskId,
  onSelectTask,
}: AgendaViewProps) {
  const today = new Date();
  const days = Array.from({ length: AGENDA_DAYS }, (_, i) => addDays(startDate, i));

  const daysWithTasks = days
    .map((day) => ({ day, tasks: getTasksForDate(tasks, day) }))
    .filter((d) => d.tasks.length > 0);

  if (daysWithTasks.length === 0) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
        <p className="text-sm text-gray-400">Нет задач на ближайшие {AGENDA_DAYS} дней</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto rounded-xl border border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
      {daysWithTasks.map(({ day, tasks: dayTasks }) => {
        const allDay = dayTasks.filter((t) => isAllDayTask(t) || !t.dueTime);
        const timed = dayTasks.filter((t) => t.dueTime && !isAllDayTask(t));

        return (
          <div
            key={toDateString(day)}
            className="border-b border-surface-border last:border-b-0 dark:border-surface-dark-border"
          >
            <div
              className={`sticky top-0 z-10 border-b border-surface-border/50 bg-surface-secondary px-4 py-2 dark:border-surface-dark-border/50 dark:bg-surface-dark-secondary ${
                isSameDay(day, today) ? "text-accent" : "text-gray-600 dark:text-gray-400"
              }`}
            >
              <span className="text-sm font-semibold capitalize">
                {day.toLocaleDateString("ru-RU", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </span>
              {isSameDay(day, today) && (
                <span className="ml-2 text-xs font-normal">сегодня</span>
              )}
            </div>

            <div className="space-y-1 px-4 py-3">
              {allDay.map((task) => (
                <AgendaItem
                  key={task.id}
                  task={task}
                  color={getTaskColor(task, lists)}
                  selected={selectedTaskId === task.id}
                  onSelect={() => onSelectTask(task.id)}
                />
              ))}
              {timed.map((task) => (
                <AgendaItem
                  key={task.id}
                  task={task}
                  color={getTaskColor(task, lists)}
                  selected={selectedTaskId === task.id}
                  onSelect={() => onSelectTask(task.id)}
                  showTime
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AgendaItem({
  task,
  color,
  selected,
  onSelect,
  showTime,
}: {
  task: Task;
  color: string;
  selected: boolean;
  onSelect: () => void;
  showTime?: boolean;
}) {
  return (
    <button
      onClick={onSelect}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-all ${
        selected ? "bg-accent/10 ring-1 ring-accent/30" : "hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
      } ${task.completed ? "opacity-50 line-through" : ""}`}
    >
      <span
        className="h-2.5 w-2.5 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      {showTime && task.dueTime && (
        <span className="w-24 shrink-0 text-xs tabular-nums text-gray-400">
          {formatTimeRange(task.dueTime, task.endTime)}
        </span>
      )}
      {!showTime && (
        <span className="w-24 shrink-0 text-xs text-gray-400">весь день</span>
      )}
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-800 dark:text-gray-200">
        {task.title}
      </span>
    </button>
  );
}
