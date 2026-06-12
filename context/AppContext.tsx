"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";
import { AppData, CalendarViewMode, RecurrenceRule, Task } from "@/types";
import { useAppData } from "@/hooks/useLocalStorage";
import {
  addDays,
  addMonths,
  addWeeks,
  AGENDA_DAYS,
  getRealTaskId,
  getVirtualTaskDate,
  toDateString,
} from "@/lib/calendar";
import { generateId } from "@/lib/utils";

interface AddTaskOpts {
  title: string;
  description?: string;
  dueDate: string;
  endDate?: string;
  dueTime?: string;
  endTime?: string;
  isAllDay?: boolean;
  recurrence?: RecurrenceRule;
}

interface AppContextValue {
  data: AppData;
  hydrated: boolean;
  calendarView: CalendarViewMode;
  setCalendarView: (view: CalendarViewMode) => void;
  calendarDate: Date;
  setCalendarDate: (date: Date) => void;
  navigateCalendar: (direction: -1 | 1) => void;
  selectedTaskId: string | null;
  setSelectedTaskId: (id: string | null) => void;
  selectedTask: Task | null;
  addTask: (opts: AddTaskOpts) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTask: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function resolveVirtualTask(tasks: Task[], id: string): Task | null {
  const realId = getRealTaskId(id);
  const instanceDate = getVirtualTaskDate(id);
  const parent = tasks.find((t) => t.id === realId);
  if (!parent) return null;
  if (!instanceDate) return parent;

  const durationDays = parent.endDate && parent.dueDate
    ? Math.round(
        (new Date(parent.endDate + "T00:00:00").getTime() -
          new Date(parent.dueDate + "T00:00:00").getTime()) /
          (1000 * 60 * 60 * 24)
      )
    : 0;

  const endDate =
    durationDays > 0
      ? toDateString(addDays(new Date(instanceDate + "T00:00:00"), durationDays))
      : parent.endDate;

  return { ...parent, id, dueDate: instanceDate, endDate };
}

function addRecurrenceException(tasks: Task[], taskId: string, date: string): Task[] {
  const realId = getRealTaskId(taskId);
  return tasks.map((t) => {
    if (t.id !== realId) return t;
    const exceptions = new Set(t.recurrenceExceptions ?? []);
    exceptions.add(date);
    return { ...t, recurrenceExceptions: [...exceptions] };
  });
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [data, setData, hydrated] = useAppData();
  const [calendarView, setCalendarView] = useState<CalendarViewMode>("month");
  const [calendarDate, setCalendarDate] = useState(() => new Date());
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const navigateCalendar = useCallback(
    (direction: -1 | 1) => {
      setCalendarDate((prev) => {
        if (calendarView === "month") return addMonths(prev, direction);
        if (calendarView === "week") return addWeeks(prev, direction);
        if (calendarView === "agenda") return addDays(prev, direction * AGENDA_DAYS);
        const next = new Date(prev);
        next.setDate(next.getDate() + direction);
        return next;
      });
    },
    [calendarView]
  );

  const selectedTask = useMemo(() => {
    if (!selectedTaskId) return null;
    return resolveVirtualTask(data.tasks, selectedTaskId);
  }, [data.tasks, selectedTaskId]);

  const addTask = useCallback(
    (opts: AddTaskOpts) => {
      const now = new Date().toISOString();
      const task: Task = {
        id: generateId(),
        title: opts.title,
        description: opts.description ?? "",
        completed: false,
        priority: "none",
        listId: null,
        tagIds: [],
        subtasks: [],
        dueDate: opts.dueDate,
        endDate: opts.endDate,
        dueTime: opts.isAllDay ? undefined : opts.dueTime,
        endTime: opts.isAllDay ? undefined : opts.endTime,
        isAllDay: opts.isAllDay,
        recurrence: opts.recurrence,
        createdAt: now,
        updatedAt: now,
      };

      setData((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }));
      setSelectedTaskId(task.id);
    },
    [setData]
  );

  const updateTask = useCallback(
    (id: string, updates: Partial<Task>) => {
      const instanceDate = getVirtualTaskDate(id);
      if (instanceDate) {
        setData((prev) => ({
          ...prev,
          tasks: addRecurrenceException(prev.tasks, id, instanceDate),
        }));
        return;
      }

      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? { ...t, ...updates, updatedAt: new Date().toISOString() }
            : t
        ),
      }));
    },
    [setData]
  );

  const deleteTask = useCallback(
    (id: string) => {
      const instanceDate = getVirtualTaskDate(id);
      if (instanceDate) {
        setData((prev) => ({
          ...prev,
          tasks: addRecurrenceException(prev.tasks, id, instanceDate),
        }));
        setSelectedTaskId((prev) => (prev === id ? null : prev));
        return;
      }

      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      setSelectedTaskId((prev) => (prev === id ? null : prev));
    },
    [setData]
  );

  const toggleTask = useCallback(
    (id: string) => {
      const instanceDate = getVirtualTaskDate(id);
      if (instanceDate) {
        setData((prev) => ({
          ...prev,
          tasks: addRecurrenceException(prev.tasks, id, instanceDate),
        }));
        return;
      }

      setData((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => {
          if (t.id !== id) return t;
          const completed = !t.completed;
          return {
            ...t,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined,
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
    },
    [setData]
  );

  const value: AppContextValue = {
    data,
    hydrated,
    calendarView,
    setCalendarView,
    calendarDate,
    setCalendarDate,
    navigateCalendar,
    selectedTaskId,
    setSelectedTaskId,
    selectedTask,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
