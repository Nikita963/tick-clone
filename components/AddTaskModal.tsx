"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { RecurrenceRule } from "@/types";
import { parseTaskInput, formatTimeRange } from "@/lib/parseTime";
import { formatDisplayDate } from "@/lib/utils";
import { toDateString } from "@/lib/calendar";
import { RECURRENCE_LABELS } from "@/lib/recurrence";

interface AddTaskModalProps {
  date: Date;
  onClose: () => void;
  onAdd: (data: {
    title: string;
    description: string;
    dueDate: string;
    endDate?: string;
    dueTime?: string;
    endTime?: string;
    isAllDay?: boolean;
    recurrence?: RecurrenceRule;
  }) => void;
}

export function AddTaskModal({ date, onClose, onAdd }: AddTaskModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isAllDay, setIsAllDay] = useState(false);
  const [recurrenceFreq, setRecurrenceFreq] = useState<
    RecurrenceRule["freq"] | "none"
  >("none");

  const parsed = useMemo(() => parseTaskInput(title), [title]);
  const dateStr = toDateString(date);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const handleSubmit = () => {
    if (!parsed.title.trim()) return;

    const recurrence: RecurrenceRule | undefined =
      recurrenceFreq !== "none"
        ? { freq: recurrenceFreq, interval: 1 }
        : undefined;

    onAdd({
      title: parsed.title.trim(),
      description: description.trim(),
      dueDate: dateStr,
      endDate: endDate || undefined,
      dueTime: isAllDay ? undefined : parsed.dueTime,
      endTime: isAllDay ? undefined : parsed.endTime,
      isAllDay: isAllDay || (!parsed.dueTime && !!endDate),
      recurrence,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-surface-border bg-surface shadow-xl dark:border-surface-dark-border dark:bg-surface-dark"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-surface-border px-5 py-4 dark:border-surface-dark-border">
          <div>
            <h3 className="font-semibold">Новая задача</h3>
            <p className="text-sm capitalize text-gray-400">
              {formatDisplayDate(dateStr)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
          >
            <X size={18} />
          </button>
        </div>

        <div className="space-y-3 px-5 py-4">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSubmit()}
            placeholder="14:00-16:00 Встреча с командой"
            className="w-full rounded-lg border border-surface-border bg-surface-secondary px-3 py-2.5 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
          />

          {parsed.dueTime && !isAllDay && (
            <p className="text-xs text-accent">
              Время: {formatTimeRange(parsed.dueTime, parsed.endTime)}
              {parsed.title && ` · «${parsed.title}»`}
            </p>
          )}

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Описание (необязательно)"
            rows={3}
            className="w-full resize-none rounded-lg border border-surface-border bg-surface-secondary px-3 py-2.5 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
          />

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="mb-1 block text-xs text-gray-400">Конец (дата)</label>
              <input
                type="date"
                value={endDate}
                min={dateStr}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-surface-border bg-surface-secondary px-3 py-2 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">
                <input
                  type="checkbox"
                  checked={isAllDay}
                  onChange={(e) => setIsAllDay(e.target.checked)}
                  className="rounded accent-accent"
                />
                Весь день
              </label>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-gray-400">Повтор</label>
            <select
              value={recurrenceFreq}
              onChange={(e) =>
                setRecurrenceFreq(e.target.value as RecurrenceRule["freq"] | "none")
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
          </div>

          <p className="text-xs text-gray-400">
            Время в начале или конце: «14:00 звонок», «обед 12-13», «с 10 до 12 совещание»
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-surface-border px-5 py-4 dark:border-surface-dark-border">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm text-gray-500 hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
          >
            Отмена
          </button>
          <button
            onClick={handleSubmit}
            disabled={!parsed.title.trim()}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
          >
            Добавить
          </button>
        </div>
      </div>
    </div>
  );
}
