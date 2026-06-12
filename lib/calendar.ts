import { Priority, Task, TaskList } from "@/types";
import { formatDate } from "@/lib/utils";
import { timeToMinutes } from "@/lib/parseTime";

const PRIORITY_COLORS: Record<Exclude<Priority, "none">, string> = {
  high: "#fa5252",
  medium: "#fd7e14",
  low: "#228be6",
};

export const HOUR_START = 6;
export const HOUR_END = 23;
export const HOUR_HEIGHT = 56;
export const HOURS = Array.from(
  { length: HOUR_END - HOUR_START + 1 },
  (_, i) => i + HOUR_START
);

export function parseLocalDate(dateStr: string): Date {
  return new Date(dateStr + "T00:00:00");
}

export function toDateString(date: Date): string {
  return formatDate(date);
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function isSameMonth(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

export function startOfWeek(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
}

export function addWeeks(date: Date, weeks: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + weeks * 7);
  return d;
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function getWeekDays(date: Date): Date[] {
  const start = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export function getMonthGrid(date: Date): Date[] {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const start = startOfWeek(firstDay);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

export function getTaskColor(task: Task, lists: TaskList[]): string {
  if (task.priority !== "none") {
    return PRIORITY_COLORS[task.priority];
  }
  if (task.listId) {
    const list = lists.find((l) => l.id === task.listId);
    if (list) return list.color;
  }
  return "#868e96";
}

export function taskSpansDate(task: Task, date: Date): boolean {
  if (!task.dueDate) return false;
  const key = toDateString(date);
  const end = task.endDate ?? task.dueDate;
  return key >= task.dueDate && key <= end;
}

export function isMultiDayTask(task: Task): boolean {
  if (!task.dueDate || !task.endDate) return false;
  return task.endDate > task.dueDate;
}

export function isAllDayTask(task: Task): boolean {
  return !!task.isAllDay || (!task.dueTime && isMultiDayTask(task));
}

export function getTaskEndDate(task: Task): string {
  return task.endDate ?? task.dueDate!;
}

export function getTasksForDate(tasks: Task[], date: Date): Task[] {
  return tasks
    .filter((t) => taskSpansDate(t, date))
    .sort((a, b) => {
      const aAllDay = isAllDayTask(a) ? 0 : 1;
      const bAllDay = isAllDayTask(b) ? 0 : 1;
      if (aAllDay !== bAllDay) return aAllDay - bAllDay;
      if (a.dueTime && b.dueTime) return a.dueTime.localeCompare(b.dueTime);
      if (a.dueTime) return -1;
      if (b.dueTime) return 1;
      return a.title.localeCompare(b.title);
    });
}

export function getAllDayTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => isAllDayTask(t) || !t.dueTime);
}

export function getTimedTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.dueTime && !isAllDayTask(t));
}

export interface TaskLayout {
  column: number;
  totalColumns: number;
}

function getTaskTimeRange(task: Task): { start: number; end: number } {
  const start = timeToMinutes(task.dueTime!);
  const end = task.endTime ? timeToMinutes(task.endTime) : start + 60;
  return { start, end };
}

function rangesOverlap(
  a: { start: number; end: number },
  b: { start: number; end: number }
): boolean {
  return a.start < b.end && b.start < a.end;
}

export function layoutOverlappingTasks(tasks: Task[]): Map<string, TaskLayout> {
  const layout = new Map<string, TaskLayout>();
  if (tasks.length === 0) return layout;

  const sorted = [...tasks].sort((a, b) => {
    const ra = getTaskTimeRange(a);
    const rb = getTaskTimeRange(b);
    if (ra.start !== rb.start) return ra.start - rb.start;
    return rb.end - rb.start - (ra.end - ra.start);
  });

  const groups: Task[][] = [];
  let currentGroup: Task[] = [];
  let groupEnd = 0;

  for (const task of sorted) {
    const { start, end } = getTaskTimeRange(task);
    if (currentGroup.length === 0 || start < groupEnd) {
      currentGroup.push(task);
      groupEnd = Math.max(groupEnd, end);
    } else {
      groups.push(currentGroup);
      currentGroup = [task];
      groupEnd = end;
    }
  }
  if (currentGroup.length > 0) groups.push(currentGroup);

  for (const group of groups) {
    const columns: Task[][] = [];

    for (const task of group) {
      const range = getTaskTimeRange(task);
      let placed = false;
      for (let col = 0; col < columns.length; col++) {
        const overlaps = columns[col].some((t) =>
          rangesOverlap(getTaskTimeRange(t), range)
        );
        if (!overlaps) {
          columns[col].push(task);
          placed = true;
          break;
        }
      }
      if (!placed) columns.push([task]);
    }

    const totalColumns = columns.length;
    columns.forEach((col, colIdx) => {
      for (const task of col) {
        layout.set(task.id, { column: colIdx, totalColumns });
      }
    });
  }

  return layout;
}

export interface SpanInfo {
  task: Task;
  isStart: boolean;
  isEnd: boolean;
  isContinuation: boolean;
}

export function getSpanTasksForDate(tasks: Task[], date: Date): SpanInfo[] {
  const key = toDateString(date);
  return tasks
    .filter((t) => isMultiDayTask(t) && taskSpansDate(t, date))
    .map((task) => ({
      task,
      isStart: task.dueDate === key,
      isEnd: getTaskEndDate(task) === key,
      isContinuation: task.dueDate !== key && getTaskEndDate(task) !== key,
    }));
}

export function getSingleDayTasksForDate(tasks: Task[], date: Date): Task[] {
  return getTasksForDate(tasks, date).filter((t) => !isMultiDayTask(t));
}

export function formatCalendarTitle(
  date: Date,
  view: "month" | "week" | "day" | "agenda"
): string {
  if (view === "day") {
    return date.toLocaleDateString("ru-RU", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  if (view === "agenda") {
    const end = addDays(date, 13);
    const startStr = date.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
    });
    const endStr = end.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${startStr} – ${endStr}`;
  }
  if (view === "week") {
    const days = getWeekDays(date);
    const start = days[0];
    const end = days[6];
    const sameMonth = start.getMonth() === end.getMonth();
    const startStr = start.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: sameMonth ? undefined : "short",
    });
    const endStr = end.toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    return `${startStr} – ${endStr}`;
  }
  return date.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });
}

export function getRealTaskId(id: string): string {
  const idx = id.indexOf("::");
  return idx >= 0 ? id.slice(0, idx) : id;
}

export function getVirtualTaskDate(id: string): string | null {
  const idx = id.indexOf("::");
  return idx >= 0 ? id.slice(idx + 2) : null;
}

export const WEEKDAY_LABELS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export const AGENDA_DAYS = 14;
