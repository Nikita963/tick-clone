"use client";

import { useState } from "react";
import { Plus, Flag } from "lucide-react";
import { Priority } from "@/types";
import { parseQuickAdd, todayString, addDays, formatDate } from "@/lib/utils";

interface QuickAddProps {
  onAdd: (title: string, opts: { priority: Priority; dueDate?: string }) => void;
}

export function QuickAdd({ onAdd }: QuickAddProps) {
  const [input, setInput] = useState("");
  const [priority, setPriority] = useState<Priority>("none");
  const [dueDate, setDueDate] = useState<string | undefined>();

  const handleSubmit = () => {
    const parsed = parseQuickAdd(input);
    if (!parsed.title.trim()) return;

    onAdd(parsed.title, {
      priority: parsed.priority !== "none" ? parsed.priority : priority,
      dueDate: parsed.dueDate ?? dueDate,
    });

    setInput("");
    setPriority("none");
    setDueDate(undefined);
  };

  const cyclePriority = () => {
    const order: Priority[] = ["none", "low", "medium", "high"];
    const idx = order.indexOf(priority);
    setPriority(order[(idx + 1) % order.length]);
  };

  const priorityColors: Record<Priority, string> = {
    none: "text-gray-400",
    low: "text-priority-low",
    medium: "text-priority-medium",
    high: "text-priority-high",
  };

  return (
    <div className="border-b border-surface-border px-6 py-4 dark:border-surface-dark-border">
      <div className="flex items-center gap-2 rounded-xl border border-surface-border bg-surface px-4 py-2.5 shadow-sm transition-shadow focus-within:border-accent focus-within:shadow-md dark:border-surface-dark-border dark:bg-surface-dark-secondary">
        <Plus size={20} className="shrink-0 text-gray-400" />
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
          placeholder='Добавить задачу... (! / !! / !!! — приоритет, @today — дата)'
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
        <div className="flex shrink-0 items-center gap-1">
          <button
            onClick={cyclePriority}
            title="Приоритет"
            className={`rounded-md p-1.5 transition-colors hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary ${priorityColors[priority]}`}
          >
            <Flag size={16} fill={priority !== "none" ? "currentColor" : "none"} />
          </button>
          <DateQuickButtons dueDate={dueDate} onChange={setDueDate} />
        </div>
      </div>
    </div>
  );
}

function DateQuickButtons({
  dueDate,
  onChange,
}: {
  dueDate?: string;
  onChange: (d: string | undefined) => void;
}) {
  const today = todayString();
  const tomorrow = formatDate(addDays(new Date(), 1));

  const buttons = [
    { label: "Сегодня", value: today },
    { label: "Завтра", value: tomorrow },
  ];

  return (
    <div className="flex gap-0.5">
      {buttons.map(({ label, value }) => (
        <button
          key={value}
          onClick={() => onChange(dueDate === value ? undefined : value)}
          className={`rounded-md px-2 py-1 text-xs transition-colors ${
            dueDate === value
              ? "bg-accent/10 font-medium text-accent"
              : "text-gray-400 hover:bg-surface-tertiary hover:text-gray-600 dark:hover:bg-surface-dark-tertiary"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
