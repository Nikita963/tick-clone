"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Task, TaskList } from "@/types";
import { useApp } from "@/context/AppContext";
import { AddTaskModal } from "@/components/AddTaskModal";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TimeGrid } from "@/components/TimeGrid";
import { AgendaView } from "@/components/AgendaView";
import {
  addDays,
  AGENDA_DAYS,
  formatCalendarTitle,
  getMonthGrid,
  getSingleDayTasksForDate,
  getSpanTasksForDate,
  getTaskColor,
  getTasksForDate,
  getWeekDays,
  isSameDay,
  isSameMonth,
  toDateString,
  WEEKDAY_LABELS,
} from "@/lib/calendar";
import { getCalendarTasks } from "@/lib/recurrence";
import { formatTimeRange } from "@/lib/parseTime";

const VIEW_LABELS: Record<string, string> = {
  month: "Месяц",
  week: "Неделя",
  day: "День",
  agenda: "Agenda",
};

export function CalendarPanel() {
  const {
    data,
    calendarView,
    setCalendarView,
    calendarDate,
    setCalendarDate,
    navigateCalendar,
    selectedTaskId,
    setSelectedTaskId,
    addTask,
    toggleTask,
  } = useApp();

  const [addDate, setAddDate] = useState<Date | null>(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const dateRange = useMemo(() => {
    if (calendarView === "month") {
      const grid = getMonthGrid(calendarDate);
      return { start: grid[0], end: grid[grid.length - 1] };
    }
    if (calendarView === "week") {
      const days = getWeekDays(calendarDate);
      return { start: days[0], end: days[6] };
    }
    if (calendarView === "agenda") {
      return { start: calendarDate, end: addDays(calendarDate, AGENDA_DAYS - 1) };
    }
    return { start: calendarDate, end: calendarDate };
  }, [calendarView, calendarDate]);

  const calendarTasks = useMemo(() => {
    const base = data.tasks.filter(
      (t) => t.dueDate && (showCompleted || !t.completed)
    );
    return getCalendarTasks(base, dateRange.start, dateRange.end);
  }, [data.tasks, showCompleted, dateRange]);

  const title = formatCalendarTitle(calendarDate, calendarView);
  const openAddModal = (date: Date) => setAddDate(date);

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-surface-secondary dark:bg-surface-dark-secondary">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border px-6 py-4 dark:border-surface-dark-border">
          <div className="flex items-center gap-2">
            <h1 className="mr-2 text-lg font-semibold tracking-tight text-accent">
              Календарь
            </h1>
            <button
              onClick={() => navigateCalendar(-1)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => navigateCalendar(1)}
              className="rounded-lg p-1.5 text-gray-500 hover:bg-surface-tertiary dark:hover:bg-surface-dark-tertiary"
            >
              <ChevronRight size={20} />
            </button>
            <h2 className="ml-2 text-xl font-semibold capitalize">{title}</h2>
            <button
              onClick={() => setCalendarDate(new Date())}
              className="ml-2 rounded-lg border border-surface-border px-3 py-1 text-sm text-gray-600 hover:bg-surface dark:border-surface-dark-border dark:text-gray-400 dark:hover:bg-surface-dark"
            >
              Сегодня
            </button>
            <button
              onClick={() => openAddModal(calendarDate)}
              className="ml-1 flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white hover:bg-accent/90"
            >
              <Plus size={16} />
              Задача
            </button>
          </div>

          <div className="flex items-center gap-3">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-500">
              <input
                type="checkbox"
                checked={showCompleted}
                onChange={(e) => setShowCompleted(e.target.checked)}
                className="rounded border-gray-300 accent-accent"
              />
              Выполненные
            </label>
            <div className="flex rounded-lg border border-surface-border bg-surface p-0.5 dark:border-surface-dark-border dark:bg-surface-dark">
              {(["month", "week", "day", "agenda"] as const).map((view) => (
                <button
                  key={view}
                  onClick={() => setCalendarView(view)}
                  className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                    calendarView === view
                      ? "bg-accent text-white"
                      : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                  }`}
                >
                  {VIEW_LABELS[view]}
                </button>
              ))}
            </div>
            <ThemeToggle />
          </div>
        </header>

        <div className="flex-1 overflow-hidden p-4">
          {calendarView === "month" && (
            <MonthView
              date={calendarDate}
              tasks={calendarTasks}
              lists={data.lists}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
              onDayClick={openAddModal}
            />
          )}
          {calendarView === "week" && (
            <TimeGrid
              days={getWeekDays(calendarDate)}
              tasks={calendarTasks}
              lists={data.lists}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
              onToggleTask={toggleTask}
              onDayClick={(day) => {
                setCalendarDate(day);
                setCalendarView("day");
              }}
              onAddClick={openAddModal}
            />
          )}
          {calendarView === "day" && (
            <TimeGrid
              days={[calendarDate]}
              tasks={getTasksForDate(calendarTasks, calendarDate)}
              lists={data.lists}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
              onToggleTask={toggleTask}
              onAddClick={openAddModal}
            />
          )}
          {calendarView === "agenda" && (
            <AgendaView
              startDate={calendarDate}
              tasks={calendarTasks}
              lists={data.lists}
              selectedTaskId={selectedTaskId}
              onSelectTask={setSelectedTaskId}
            />
          )}
        </div>

        {addDate && (
          <AddTaskModal
            date={addDate}
            onClose={() => setAddDate(null)}
            onAdd={addTask}
          />
        )}
    </main>
  );
}

interface ViewProps {
  date: Date;
  tasks: Task[];
  lists: TaskList[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDayClick: (d: Date) => void;
}

function MonthView({ date, tasks, lists, selectedTaskId, onSelectTask, onDayClick }: ViewProps) {
  const days = getMonthGrid(date);
  const today = new Date();

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-7 border-b border-surface-border dark:border-surface-dark-border">
        {WEEKDAY_LABELS.map((label) => (
          <div
            key={label}
            className="py-2 text-center text-xs font-medium uppercase text-gray-400"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="grid flex-1 grid-cols-7 grid-rows-6">
        {days.map((day) => (
          <DayCell
            key={toDateString(day)}
            day={day}
            inMonth={isSameMonth(day, date)}
            isToday={isSameDay(day, today)}
            spanTasks={getSpanTasksForDate(tasks, day)}
            singleTasks={getSingleDayTasksForDate(tasks, day)}
            lists={lists}
            selectedTaskId={selectedTaskId}
            onSelectTask={onSelectTask}
            onDayClick={() => onDayClick(day)}
            compact
          />
        ))}
      </div>
    </div>
  );
}

function DayCell({
  day,
  inMonth,
  isToday,
  spanTasks,
  singleTasks,
  lists,
  selectedTaskId,
  onSelectTask,
  onDayClick,
  compact,
}: {
  day: Date;
  inMonth: boolean;
  isToday: boolean;
  spanTasks: ReturnType<typeof getSpanTasksForDate>;
  singleTasks: Task[];
  lists: TaskList[];
  selectedTaskId: string | null;
  onSelectTask: (id: string) => void;
  onDayClick: () => void;
  compact?: boolean;
}) {
  const maxChips = compact ? 3 : 10;
  const totalVisible = spanTasks.length + singleTasks.length;

  return (
    <div
      onClick={onDayClick}
      className={`group flex cursor-pointer flex-col border-b border-r border-surface-border transition-colors hover:bg-accent/5 dark:border-surface-dark-border ${
        !inMonth && compact
          ? "bg-surface-tertiary/50 dark:bg-surface-dark-tertiary/30"
          : "bg-surface dark:bg-surface-dark"
      }`}
    >
      {compact && (
        <div
          className={`shrink-0 px-2 py-1 text-left text-sm ${
            isToday
              ? "font-semibold text-accent"
              : inMonth
                ? "text-gray-700 dark:text-gray-300"
                : "text-gray-400"
          }`}
        >
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
              isToday ? "bg-accent text-white" : ""
            }`}
          >
            {day.getDate()}
          </span>
        </div>
      )}
      <div
        className={`flex-1 space-y-0.5 overflow-y-auto ${compact ? "px-1 pb-1" : "p-2"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {spanTasks.slice(0, maxChips).map(({ task, isStart, isContinuation }) => (
          <SpanBar
            key={task.id}
            task={task}
            color={getTaskColor(task, lists)}
            isStart={isStart}
            isContinuation={isContinuation}
            selected={selectedTaskId === task.id}
            onSelect={() => onSelectTask(task.id)}
          />
        ))}
        {singleTasks.slice(0, Math.max(0, maxChips - spanTasks.length)).map((task) => (
          <TaskChip
            key={task.id}
            task={task}
            color={getTaskColor(task, lists)}
            selected={selectedTaskId === task.id}
            onSelect={() => onSelectTask(task.id)}
          />
        ))}
        {compact && totalVisible > maxChips && (
          <p className="px-1 text-[10px] text-gray-400">+{totalVisible - maxChips}</p>
        )}
      </div>
      <div className="hidden px-1 pb-1 group-hover:block">
        <div className="flex items-center justify-center gap-0.5 rounded py-0.5 text-[10px] text-accent opacity-70">
          <Plus size={10} />
          добавить
        </div>
      </div>
    </div>
  );
}

function SpanBar({
  task,
  color,
  isStart,
  isContinuation,
  selected,
  onSelect,
}: {
  task: Task;
  color: string;
  isStart: boolean;
  isContinuation: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`flex w-full items-center rounded-sm px-1 py-0.5 text-left text-[10px] transition-all ${
        selected ? "ring-1 ring-accent/50" : "hover:opacity-80"
      } ${task.completed ? "line-through opacity-50" : ""} ${
        isContinuation ? "rounded-l-none" : ""
      }`}
      style={{ backgroundColor: color + "30", borderLeft: isStart ? `3px solid ${color}` : undefined }}
    >
      {isStart && (
        <span className="truncate font-medium" style={{ color }}>
          {task.title}
        </span>
      )}
      {!isStart && !isContinuation && (
        <span className="truncate font-medium" style={{ color }}>
          {task.title}
        </span>
      )}
    </button>
  );
}

function TaskChip({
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
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`flex w-full items-center gap-1.5 rounded px-1.5 py-0.5 text-left text-xs transition-all ${
        selected ? "ring-2 ring-accent/50" : "hover:opacity-80"
      } ${task.completed ? "line-through opacity-50" : ""}`}
      style={{ backgroundColor: color + "25", borderLeft: `3px solid ${color}` }}
    >
      <span className="truncate font-medium" style={{ color }}>
        {task.title}
      </span>
      {task.dueTime && (
        <span className="shrink-0 text-[10px] text-gray-400">
          {formatTimeRange(task.dueTime, task.endTime)}
        </span>
      )}
    </button>
  );
}
