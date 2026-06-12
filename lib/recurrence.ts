import { RecurrenceRule, Task } from "@/types";
import { addDays, parseLocalDate, toDateString } from "@/lib/calendar";

function matchesRecurrence(date: Date, rule: RecurrenceRule, startDate: Date): boolean {
  const diffDays = Math.floor(
    (date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return false;

  switch (rule.freq) {
    case "daily":
      return diffDays % rule.interval === 0;
    case "weekly": {
      const weekday = date.getDay() === 0 ? 6 : date.getDay() - 1;
      if (rule.weekdays && rule.weekdays.length > 0) {
        if (!rule.weekdays.includes(weekday)) return false;
      }
      const weeksDiff = Math.floor(diffDays / 7);
      return weeksDiff % rule.interval === 0;
    }
    case "monthly": {
      if (date.getDate() !== startDate.getDate()) return false;
      const monthsDiff =
        (date.getFullYear() - startDate.getFullYear()) * 12 +
        (date.getMonth() - startDate.getMonth());
      return monthsDiff >= 0 && monthsDiff % rule.interval === 0;
    }
    case "yearly": {
      if (date.getMonth() !== startDate.getMonth() || date.getDate() !== startDate.getDate())
        return false;
      const yearsDiff = date.getFullYear() - startDate.getFullYear();
      return yearsDiff >= 0 && yearsDiff % rule.interval === 0;
    }
  }
}

export function expandRecurrence(
  task: Task,
  rangeStart: Date,
  rangeEnd: Date
): Task[] {
  if (!task.recurrence || !task.dueDate) return [];

  const rule = task.recurrence;
  const startDate = parseLocalDate(task.dueDate);
  const exceptions = new Set(task.recurrenceExceptions ?? []);
  const instances: Task[] = [];
  let count = 0;

  const cursor = new Date(rangeStart);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(rangeEnd);
  end.setHours(23, 59, 59, 999);

  while (cursor <= end) {
    const dateStr = toDateString(cursor);

    if (
      cursor >= startDate &&
      matchesRecurrence(cursor, rule, startDate) &&
      !exceptions.has(dateStr)
    ) {
      if (rule.until && dateStr > rule.until) break;
      if (rule.count && count >= rule.count) break;

      instances.push({
        ...task,
        id: `${task.id}::${dateStr}`,
        dueDate: dateStr,
        endDate: task.endDate
          ? computeInstanceEndDate(task.dueDate, task.endDate, dateStr)
          : undefined,
      });
      count++;
    }

    cursor.setDate(cursor.getDate() + 1);
  }

  return instances;
}

function computeInstanceEndDate(
  originalStart: string,
  originalEnd: string,
  instanceStart: string
): string {
  const startMs = parseLocalDate(originalStart).getTime();
  const endMs = parseLocalDate(originalEnd).getTime();
  const durationDays = Math.round((endMs - startMs) / (1000 * 60 * 60 * 24));
  const instance = parseLocalDate(instanceStart);
  instance.setDate(instance.getDate() + durationDays);
  return toDateString(instance);
}

export function getCalendarTasks(
  tasks: Task[],
  rangeStart: Date,
  rangeEnd: Date
): Task[] {
  const result: Task[] = [];

  for (const task of tasks) {
    if (!task.dueDate) continue;
    if (task.recurrence) {
      result.push(...expandRecurrence(task, rangeStart, rangeEnd));
    } else {
      result.push(task);
    }
  }

  return result;
}

export const RECURRENCE_LABELS: Record<
  RecurrenceRule["freq"] | "none",
  string
> = {
  none: "Нет",
  daily: "Ежедневно",
  weekly: "Еженедельно",
  monthly: "Ежемесячно",
  yearly: "Ежегодно",
};
