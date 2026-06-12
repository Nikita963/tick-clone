export type Priority = "none" | "low" | "medium" | "high";

export type AppMode = "tasks" | "calendar";

export type CalendarViewMode = "month" | "week" | "day" | "agenda";

export type RecurrenceFreq = "daily" | "weekly" | "monthly" | "yearly";

export interface RecurrenceRule {
  freq: RecurrenceFreq;
  interval: number;
  weekdays?: number[];
  until?: string;
  count?: number;
}

export type SmartListId = "inbox" | "today" | "week" | "all";

export type ViewId = SmartListId | `list:${string}` | `tag:${string}`;

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  completedAt?: string;
  dueDate?: string;
  endDate?: string;
  dueTime?: string;
  endTime?: string;
  isAllDay?: boolean;
  recurrence?: RecurrenceRule;
  recurrenceExceptions?: string[];
  priority: Priority;
  listId: string | null;
  tagIds: string[];
  subtasks: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskList {
  id: string;
  name: string;
  color: string;
}

export interface Tag {
  id: string;
  name: string;
  color: string;
}

export interface AppData {
  tasks: Task[];
  lists: TaskList[];
  tags: Tag[];
}

export interface ParsedQuickAdd {
  title: string;
  priority: Priority;
  dueDate?: string;
}

export const SMART_LIST_LABELS: Record<SmartListId, string> = {
  inbox: "Входные",
  today: "Сегодня",
  week: "Семь дней",
  all: "Все",
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  none: "Нет",
  low: "Низкий",
  medium: "Средний",
  high: "Высокий",
};

export const LIST_COLORS = [
  "#228be6",
  "#40c057",
  "#fab005",
  "#fa5252",
  "#be4bdb",
  "#15aabf",
  "#fd7e14",
];

export const TAG_COLORS = [
  "#228be6",
  "#40c057",
  "#fab005",
  "#fa5252",
  "#be4bdb",
  "#15aabf",
];
