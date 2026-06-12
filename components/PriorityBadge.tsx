import { Priority } from "@/types";

const config: Record<Priority, { color: string; label: string }> = {
  high: { color: "bg-priority-high", label: "!" },
  medium: { color: "bg-priority-medium", label: "!!" },
  low: { color: "bg-priority-low", label: "!" },
  none: { color: "", label: "" },
};

export function PriorityIndicator({ priority }: { priority: Priority }) {
  if (priority === "none") return null;

  return (
    <span
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${config[priority].color}`}
      title={priority}
    >
      {priority === "medium" ? "!!" : "!"}
    </span>
  );
}

export function PrioritySelector({
  value,
  onChange,
}: {
  value: Priority;
  onChange: (p: Priority) => void;
}) {
  const options: { value: Priority; label: string; color: string }[] = [
    { value: "high", label: "Высокий", color: "bg-priority-high" },
    { value: "medium", label: "Средний", color: "bg-priority-medium" },
    { value: "low", label: "Низкий", color: "bg-priority-low" },
    { value: "none", label: "Нет", color: "bg-gray-300 dark:bg-gray-600" },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition-all ${
            value === opt.value
              ? "border-accent bg-accent/10 text-accent"
              : "border-surface-border text-gray-600 hover:border-gray-300 dark:border-surface-dark-border dark:text-gray-400 dark:hover:border-gray-500"
          }`}
        >
          <span className={`h-2.5 w-2.5 rounded-full ${opt.color}`} />
          {opt.label}
        </button>
      ))}
    </div>
  );
}
