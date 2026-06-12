"use client";

import { useMemo, useState } from "react";
import { X, Trash2, Calendar, Clock, Repeat } from "lucide-react";
import { RecurrenceRule } from "@/types";
import { useApp } from "@/context/AppContext";
import { parseTaskInput, formatTimeRange } from "@/lib/parseTime";
import { getRealTaskId, getVirtualTaskDate } from "@/lib/calendar";
import { RECURRENCE_LABELS } from "@/lib/recurrence";

export function TaskDetailPanel() {
  const { selectedTask, selectedTaskId, setSelectedTaskId, updateTask, deleteTask, data } =
    useApp();
  const [titleInput, setTitleInput] = useState("");

  const isVirtual = selectedTaskId ? !!getVirtualTaskDate(selectedTaskId) : false;
  const parentTask = useMemo(() => {
    if (!selectedTaskId) return null;
    const realId = getRealTaskId(selectedTaskId);
    return data.tasks.find((t) => t.id === realId) ?? null;
  }, [data.tasks, selectedTaskId]);

  const parsed = useMemo(
    () => (selectedTask ? parseTaskInput(titleInput || selectedTask.title) : null),
    [titleInput, selectedTask]
  );

  if (!selectedTask) return null;

  const displayTitle = titleInput || selectedTask.title;
  const previewTime = parsed?.dueTime ?? selectedTask.dueTime;
  const previewEnd = parsed?.endTime ?? selectedTask.endTime;

  const handleTitleBlur = () => {
    if (!parsed || isVirtual) return;
    const updates: Parameters<typeof updateTask>[1] = {
      title: parsed.title || displayTitle,
    };
    if (parsed.dueTime !== undefined) updates.dueTime = parsed.dueTime;
    if (parsed.endTime !== undefined) updates.endTime = parsed.endTime;
    if (parsed.title) updateTask(selectedTask.id, updates);
    setTitleInput("");
  };

  const handleRecurrenceChange = (freq: RecurrenceRule["freq"] | "none") => {
    if (isVirtual || !parentTask) return;
    updateTask(parentTask.id, {
      recurrence:
        freq === "none" ? undefined : { freq, interval: 1 },
      recurrenceExceptions: freq === "none" ? undefined : parentTask.recurrenceExceptions,
    });
  };

  const currentRecurrence = parentTask?.recurrence?.freq ?? "none";

  return (
    <aside className="flex w-96 shrink-0 animate-slide-in flex-col border-l border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
      <div className="flex items-center justify-between border-b border-surface-border px-5 py-4 dark:border-surface-dark-border">
        <span className="text-sm font-medium text-gray-400">
          {isVirtual ? "Экземпляр повторения" : "Задача"}
        </span>
        <button
          onClick={() => setSelectedTaskId(null)}
          className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-surface-tertiary hover:text-gray-600 dark:hover:bg-surface-dark-tertiary"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4">
        {isVirtual && (
          <p className="mb-3 rounded-lg bg-accent/10 px-3 py-2 text-xs text-accent">
            Это экземпляр повторяющейся задачи. Редактирование скрывает этот день из серии.
          </p>
        )}

        <input
          value={titleInput || selectedTask.title}
          onChange={(e) => setTitleInput(e.target.value)}
          onBlur={handleTitleBlur}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          disabled={isVirtual}
          className="w-full bg-transparent text-lg font-semibold outline-none placeholder:text-gray-400 disabled:opacity-60"
          placeholder="14:00-16:00 Название"
        />

        {previewTime && !selectedTask.isAllDay && (
          <p className="mt-1 text-xs text-accent">
            {formatTimeRange(previewTime, previewEnd)}
          </p>
        )}

        <textarea
          value={selectedTask.description}
          onChange={(e) =>
            !isVirtual && updateTask(selectedTask.id, { description: e.target.value })
          }
          disabled={isVirtual}
          placeholder="Описание..."
          rows={5}
          className="mt-4 w-full resize-none rounded-lg border border-transparent bg-surface-secondary px-3 py-2 text-sm outline-none transition-colors focus:border-accent disabled:opacity-60 dark:bg-surface-dark-secondary"
        />

        <Section icon={<Calendar size={16} />} title="Дата">
          <input
            type="date"
            value={selectedTask.dueDate ?? ""}
            onChange={(e) =>
              !isVirtual &&
              updateTask(selectedTask.id, {
                dueDate: e.target.value || undefined,
              })
            }
            disabled={isVirtual}
            className="w-full rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent disabled:opacity-60 dark:border-surface-dark-border dark:bg-surface-dark-secondary"
          />
          <label className="mt-2 block text-xs text-gray-400">Конец (дата)</label>
          <input
            type="date"
            value={selectedTask.endDate ?? ""}
            min={selectedTask.dueDate ?? ""}
            onChange={(e) =>
              !isVirtual &&
              updateTask(selectedTask.id, {
                endDate: e.target.value || undefined,
              })
            }
            disabled={isVirtual}
            className="mt-1 w-full rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent disabled:opacity-60 dark:border-surface-dark-border dark:bg-surface-dark-secondary"
          />
        </Section>

        <Section icon={<Clock size={16} />} title="Время">
          <label className="mb-2 flex cursor-pointer items-center gap-2 text-sm text-gray-500">
            <input
              type="checkbox"
              checked={!!selectedTask.isAllDay}
              onChange={(e) =>
                !isVirtual &&
                updateTask(selectedTask.id, {
                  isAllDay: e.target.checked,
                  dueTime: e.target.checked ? undefined : selectedTask.dueTime,
                  endTime: e.target.checked ? undefined : selectedTask.endTime,
                })
              }
              disabled={isVirtual}
              className="rounded accent-accent"
            />
            Весь день
          </label>
          {!selectedTask.isAllDay && (
            <div className="flex gap-2">
              <input
                type="time"
                value={selectedTask.dueTime ?? ""}
                onChange={(e) =>
                  !isVirtual &&
                  updateTask(selectedTask.id, {
                    dueTime: e.target.value || undefined,
                  })
                }
                disabled={isVirtual}
                className="flex-1 rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent disabled:opacity-60 dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              />
              <input
                type="time"
                value={selectedTask.endTime ?? ""}
                onChange={(e) =>
                  !isVirtual &&
                  updateTask(selectedTask.id, {
                    endTime: e.target.value || undefined,
                  })
                }
                disabled={isVirtual}
                className="flex-1 rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent disabled:opacity-60 dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              />
            </div>
          )}
        </Section>

        {!isVirtual && (
          <Section icon={<Repeat size={16} />} title="Повтор">
            <select
              value={currentRecurrence}
              onChange={(e) =>
                handleRecurrenceChange(
                  e.target.value as RecurrenceRule["freq"] | "none"
                )
              }
              className="w-full rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
            >
              {(
                ["none", "daily", "weekly", "monthly", "yearly"] as const
              ).map((freq) => (
                <option key={freq} value={freq}>
                  {RECURRENCE_LABELS[freq]}
                </option>
              ))}
            </select>
          </Section>
        )}
      </div>

      <div className="border-t border-surface-border p-4 dark:border-surface-dark-border">
        <button
          onClick={() => deleteTask(selectedTask.id)}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm text-red-500 transition-colors hover:bg-red-50 dark:border-red-900/30 dark:hover:bg-red-900/10"
        >
          <Trash2 size={16} />
          {isVirtual ? "Скрыть этот день" : "Удалить"}
        </button>
      </div>
    </aside>
  );
}

function Section({
  title,
  children,
  icon,
}: {
  title: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-500">
        {icon}
        {title}
      </div>
      {children}
    </div>
  );
}
