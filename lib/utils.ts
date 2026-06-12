import { AppData, ParsedQuickAdd, Priority } from "@/types";

export function generateId(): string {
  return crypto.randomUUID();
}

export function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

export function todayString(): string {
  return formatDate(new Date());
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function isToday(dateStr: string): boolean {
  return dateStr === todayString();
}

export function isWithinWeek(dateStr: string): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  const weekEnd = addDays(today, 7);
  return target >= today && target <= weekEnd;
}

export function formatDisplayDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = addDays(today, 1);
  const yesterday = addDays(today, -1);

  if (date.getTime() === today.getTime()) return "Сегодня";
  if (date.getTime() === tomorrow.getTime()) return "Завтра";
  if (date.getTime() === yesterday.getTime()) return "Вчера";

  return date.toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    weekday: "short",
  });
}

export function formatTime(time: string): string {
  return time.slice(0, 5);
}

const PRIORITY_PATTERNS: { pattern: RegExp; priority: Priority }[] = [
  { pattern: /!!!\s*$/, priority: "high" },
  { pattern: /!!\s*$/, priority: "medium" },
  { pattern: /!\s*$/, priority: "low" },
];

const DATE_PATTERNS: { pattern: RegExp; getDate: () => string }[] = [
  { pattern: /\s@today\s*$/i, getDate: todayString },
  {
    pattern: /\s@tomorrow\s*$/i,
    getDate: () => formatDate(addDays(new Date(), 1)),
  },
  {
    pattern: /\s@(\d{4}-\d{2}-\d{2})\s*$/,
    getDate: () => "",
  },
];

export function parseQuickAdd(input: string): ParsedQuickAdd {
  let title = input.trim();
  let priority: Priority = "none";
  let dueDate: string | undefined;

  for (const { pattern, priority: p } of PRIORITY_PATTERNS) {
    if (pattern.test(title)) {
      priority = p;
      title = title.replace(pattern, "").trim();
      break;
    }
  }

  for (const { pattern, getDate } of DATE_PATTERNS) {
    const match = title.match(pattern);
    if (match) {
      if (match[1]) {
        dueDate = match[1];
      } else {
        dueDate = getDate();
      }
      title = title.replace(pattern, "").trim();
      break;
    }
  }

  return { title, priority, dueDate };
}

export function getDefaultData(): AppData {
  return {
    tasks: [],
    lists: [
      { id: "list-work", name: "Работа", color: "#228be6" },
      { id: "list-personal", name: "Личное", color: "#40c057" },
    ],
    tags: [
      { id: "tag-urgent", name: "Срочно", color: "#fa5252" },
      { id: "tag-home", name: "Дом", color: "#fab005" },
    ],
  };
}

export function groupTasksByDate<T extends { dueDate?: string; completed: boolean }>(
  tasks: T[]
): { label: string; key: string; tasks: T[] }[] {
  const groups = new Map<string, { label: string; tasks: T[] }>();

  const noDate: T[] = [];
  for (const task of tasks) {
    if (!task.dueDate) {
      noDate.push(task);
      continue;
    }
    const key = task.dueDate;
    if (!groups.has(key)) {
      groups.set(key, { label: formatDisplayDate(key), tasks: [] });
    }
    groups.get(key)!.tasks.push(task);
  }

  const sorted = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, { label, tasks: groupTasks }]) => ({
      key,
      label,
      tasks: groupTasks,
    }));

  if (noDate.length > 0) {
    sorted.push({ key: "no-date", label: "Без даты", tasks: noDate });
  }

  return sorted;
}
