"use client";

import { Plus } from "lucide-react";
import { Task, TaskList } from "@/types";
import {
  getAllDayTasks,
  getTaskColor,
  getTimedTasks,
  getTasksForDate,
  HOUR_HEIGHT,
  HOURS,
  HOUR_START,
  isSameDay,
  layoutOverlappingTasks,
  toDateString,
  WEEKDAY_LABELS,
} from "@/lib/calendar";
import { formatTimeRange, timeToMinutes } from "@/lib/parseTime";

interface TimeGridProps {
  days: Date[];
  tasks: Task[];
  lists: TaskList[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onToggleTask: (id: string) => void;
  onDayClick?: (date: Date) => void;
  onAddClick?: (date: Date) => void;
}

export function TimeGrid({
  days,
  tasks,
  lists,
  selectedTaskId,
  onSelectTask,
  onToggleTask,
  onDayClick,
  onAddClick,
}: TimeGridProps) {
  const today = new Date();
  const multiDay = days.length > 1;
  const timeColWidth = multiDay ? "w-12" : "w-14";

  const allDayByDay = days.map((day) => ({
    day,
    tasks: getAllDayTasks(getTasksForDate(tasks, day)),
  }));
  const hasAllDay = allDayByDay.some((d) => d.tasks.length > 0);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
      {multiDay && (
        <div className="sticky top-0 z-10 flex border-b border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
          <div className={`${timeColWidth} shrink-0`} />
          <div className="grid flex-1 grid-cols-7">
            {days.map((day) => (
              <button
                key={toDateString(day)}
                onClick={() => onDayClick?.(day)}
                className={`border-l border-surface-border/50 py-2 text-center transition-colors hover:bg-surface-tertiary dark:border-surface-dark-border/50 dark:hover:bg-surface-dark-tertiary ${
                  isSameDay(day, today) ? "text-accent" : "text-gray-600 dark:text-gray-400"
                }`}
              >
                <div className="text-xs uppercase">
                  {WEEKDAY_LABELS[day.getDay() === 0 ? 6 : day.getDay() - 1]}
                </div>
                <div
                  className={`mx-auto mt-0.5 flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${
                    isSameDay(day, today) ? "bg-accent text-white" : ""
                  }`}
                >
                  {day.getDate()}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {hasAllDay && (
        <div className="flex border-b border-surface-border dark:border-surface-dark-border">
          <div
            className={`${timeColWidth} shrink-0 pr-1 pt-1 text-right text-[10px] text-gray-400`}
          >
            весь день
          </div>
          <div className={`grid flex-1 ${multiDay ? "grid-cols-7" : "grid-cols-1"}`}>
            {allDayByDay.map(({ day, tasks: dayTasks }) => (
              <div
                key={toDateString(day)}
                className="space-y-0.5 border-l border-surface-border/50 p-1 dark:border-surface-dark-border/50"
              >
                {dayTasks.map((task) => (
                  <AllDayChip
                    key={task.id}
                    task={task}
                    color={getTaskColor(task, lists)}
                    selected={selectedTaskId === task.id}
                    onSelect={() => onSelectTask(task.id)}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex-1 overflow-auto">
        <div className="relative min-h-full">
          {HOURS.map((hour) => (
            <div
              key={hour}
              className="relative flex border-b border-surface-border/50 dark:border-surface-dark-border/50"
              style={{ minHeight: HOUR_HEIGHT }}
            >
              <div
                className={`${timeColWidth} shrink-0 pr-2 pt-1 text-right text-xs text-gray-400`}
              >
                {String(hour).padStart(2, "0")}:00
              </div>
              <div
                className={`grid flex-1 ${multiDay ? "grid-cols-7" : "grid-cols-1"}`}
              >
                {days.map((day) => (
                  <div
                    key={toDateString(day)}
                    className="relative border-l border-surface-border/50 dark:border-surface-dark-border/50"
                  />
                ))}
              </div>
            </div>
          ))}

          <div
            className={`pointer-events-none absolute top-0 bottom-0 ${multiDay ? "left-12 right-0" : "left-14 right-0"}`}
          >
            <div className={`grid h-full ${multiDay ? "grid-cols-7" : "grid-cols-1"}`}>
              {days.map((day) => {
                const dayTasks = getTimedTasks(getTasksForDate(tasks, day));
                const layout = layoutOverlappingTasks(dayTasks);
                return (
                  <div key={toDateString(day)} className="relative h-full">
                    {dayTasks.map((task) => {
                      const pos = layout.get(task.id) ?? { column: 0, totalColumns: 1 };
                      return (
                        <TimelineTask
                          key={task.id}
                          task={task}
                          color={getTaskColor(task, lists)}
                          selected={selectedTaskId === task.id}
                          column={pos.column}
                          totalColumns={pos.totalColumns}
                          onSelect={() => onSelectTask(task.id)}
                          onToggle={() => onToggleTask(task.id)}
                        />
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {!multiDay && days.length === 1 && getTasksForDate(tasks, days[0]).length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <p className="text-sm text-gray-400">Нет задач на этот день</p>
            {onAddClick && (
              <button
                onClick={() => onAddClick(days[0])}
                className="mt-3 flex items-center gap-1 rounded-lg bg-accent/10 px-4 py-2 text-sm font-medium text-accent hover:bg-accent/20"
              >
                <Plus size={16} />
                Добавить задачу
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TimelineTask({
  task,
  color,
  selected,
  column,
  totalColumns,
  onSelect,
  onToggle,
}: {
  task: Task;
  color: string;
  selected: boolean;
  column: number;
  totalColumns: number;
  onSelect: () => void;
  onToggle: () => void;
}) {
  const startMin = timeToMinutes(task.dueTime!);
  const endMin = task.endTime ? timeToMinutes(task.endTime) : startMin + 60;
  const dayStart = HOUR_START * 60;
  const top = ((startMin - dayStart) / 60) * HOUR_HEIGHT;
  const height = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, 28);
  const widthPct = 100 / totalColumns;
  const leftPct = column * widthPct;

  return (
    <button
      onClick={onSelect}
      className={`pointer-events-auto absolute overflow-hidden rounded-lg border-l-[3px] px-1.5 py-1 text-left text-xs transition-all ${
        selected ? "ring-2 ring-accent/50" : "hover:opacity-90"
      } ${task.completed ? "opacity-50 line-through" : ""}`}
      style={{
        top,
        height,
        left: `calc(${leftPct}% + 2px)`,
        width: `calc(${widthPct}% - 4px)`,
        backgroundColor: color + "25",
        borderLeftColor: color,
      }}
    >
      <div className="flex items-start gap-1">
        <span
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          className={`mt-0.5 flex h-3 w-3 shrink-0 items-center justify-center rounded border ${
            task.completed ? "border-accent bg-accent" : "border-gray-300 dark:border-gray-600"
          }`}
        />
        <div className="min-w-0">
          <div className="truncate font-medium text-gray-800 dark:text-gray-200">
            {task.title}
          </div>
          <div className="text-[10px] text-gray-400">
            {formatTimeRange(task.dueTime, task.endTime)}
          </div>
        </div>
      </div>
    </button>
  );
}

function AllDayChip({
  task,
  color,
  selected,
  onSelect,
}: {
  task: Task;
  color: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`flex w-full items-center rounded px-1.5 py-0.5 text-left text-[10px] transition-all ${
        selected ? "ring-1 ring-accent/50" : "hover:opacity-80"
      } ${task.completed ? "line-through opacity-50" : ""}`}
      style={{ backgroundColor: color + "25", borderLeft: `2px solid ${color}` }}
    >
      <span className="truncate font-medium" style={{ color }}>
        {task.title}
      </span>
    </button>
  );
}
