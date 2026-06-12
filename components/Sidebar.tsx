"use client";

import { useState } from "react";
import {
  Inbox,
  Calendar,
  CalendarRange,
  CalendarDays,
  List,
  Plus,
  Hash,
  Trash2,
  CheckSquare,
  LayoutList,
} from "lucide-react";
import { useApp, getSmartListCount } from "@/context/AppContext";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SMART_LIST_LABELS, SmartListId, LIST_COLORS, TAG_COLORS } from "@/types";

const SMART_ICONS: Record<SmartListId, typeof Inbox> = {
  inbox: Inbox,
  today: Calendar,
  week: CalendarRange,
  all: List,
};

export function Sidebar() {
  const {
    data,
    appMode,
    setAppMode,
    activeView,
    setActiveView,
    setSelectedTaskId,
    addList,
    deleteList,
    addTag,
    deleteTag,
  } = useApp();

  const [newListName, setNewListName] = useState("");
  const [newTagName, setNewTagName] = useState("");
  const [showNewList, setShowNewList] = useState(false);
  const [showNewTag, setShowNewTag] = useState(false);

  const handleModeChange = (mode: typeof appMode) => {
    setAppMode(mode);
    setSelectedTaskId(null);
  };

  const handleViewChange = (view: typeof activeView) => {
    setActiveView(view);
    setSelectedTaskId(null);
  };

  const handleAddList = () => {
    if (!newListName.trim()) return;
    addList(newListName.trim(), LIST_COLORS[data.lists.length % LIST_COLORS.length]);
    setNewListName("");
    setShowNewList(false);
  };

  const handleAddTag = () => {
    if (!newTagName.trim()) return;
    addTag(newTagName.trim(), TAG_COLORS[data.tags.length % TAG_COLORS.length]);
    setNewTagName("");
    setShowNewTag(false);
  };

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-surface-border bg-surface dark:border-surface-dark-border dark:bg-surface-dark">
      <div className="flex items-center justify-between px-4 py-5">
        <div className="flex items-center gap-2">
          <CheckSquare size={22} className="text-accent" />
          <h1 className="text-lg font-semibold tracking-tight">Tasks</h1>
        </div>
        <ThemeToggle />
      </div>

      <div className="mx-3 mb-4 flex rounded-lg border border-surface-border bg-surface-secondary p-0.5 dark:border-surface-dark-border dark:bg-surface-dark-secondary">
        <ModeTab
          icon={<LayoutList size={16} />}
          label="Задачи"
          active={appMode === "tasks"}
          onClick={() => handleModeChange("tasks")}
        />
        <ModeTab
          icon={<CalendarDays size={16} />}
          label="Календарь"
          active={appMode === "calendar"}
          onClick={() => handleModeChange("calendar")}
        />
      </div>

      {appMode === "tasks" && (
      <nav className="flex-1 overflow-y-auto px-2 pb-4">
        <Section title="Смарт-списки">
          {(Object.keys(SMART_LIST_LABELS) as SmartListId[]).map((id) => {
            const Icon = SMART_ICONS[id];
            const count = getSmartListCount(data.tasks, id);
            const isActive = activeView === id;
            return (
              <NavItem
                key={id}
                icon={<Icon size={18} />}
                label={SMART_LIST_LABELS[id]}
                count={count}
                active={isActive}
                onClick={() => handleViewChange(id)}
              />
            );
          })}
        </Section>

        <Section
          title="Списки"
          action={
            <button
              onClick={() => setShowNewList(true)}
              className="rounded p-0.5 text-gray-400 hover:text-accent"
            >
              <Plus size={16} />
            </button>
          }
        >
          {showNewList && (
            <div className="mb-1 px-2">
              <input
                autoFocus
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddList();
                  if (e.key === "Escape") setShowNewList(false);
                }}
                onBlur={() => {
                  if (newListName.trim()) handleAddList();
                  else setShowNewList(false);
                }}
                placeholder="Название списка"
                className="w-full rounded-md border border-surface-border bg-surface-secondary px-2 py-1 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              />
            </div>
          )}
          {data.lists.map((list) => (
            <NavItem
              key={list.id}
              icon={
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: list.color }}
                />
              }
              label={list.name}
              count={data.tasks.filter((t) => !t.completed && t.listId === list.id).length}
              active={activeView === `list:${list.id}`}
              onClick={() => handleViewChange(`list:${list.id}`)}
              onDelete={() => deleteList(list.id)}
            />
          ))}
        </Section>

        <Section
          title="Теги"
          action={
            <button
              onClick={() => setShowNewTag(true)}
              className="rounded p-0.5 text-gray-400 hover:text-accent"
            >
              <Plus size={16} />
            </button>
          }
        >
          {showNewTag && (
            <div className="mb-1 px-2">
              <input
                autoFocus
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleAddTag();
                  if (e.key === "Escape") setShowNewTag(false);
                }}
                onBlur={() => {
                  if (newTagName.trim()) handleAddTag();
                  else setShowNewTag(false);
                }}
                placeholder="Название тега"
                className="w-full rounded-md border border-surface-border bg-surface-secondary px-2 py-1 text-sm outline-none focus:border-accent dark:border-surface-dark-border dark:bg-surface-dark-secondary"
              />
            </div>
          )}
          {data.tags.map((tag) => (
            <NavItem
              key={tag.id}
              icon={<Hash size={16} style={{ color: tag.color }} />}
              label={tag.name}
              count={data.tasks.filter((t) => !t.completed && t.tagIds.includes(tag.id)).length}
              active={activeView === `tag:${tag.id}`}
              onClick={() => handleViewChange(`tag:${tag.id}`)}
              onDelete={() => deleteTag(tag.id)}
            />
          ))}
        </Section>
      </nav>
      )}

      {appMode === "calendar" && (
        <div className="flex-1 px-4 pb-4">
          <p className="text-xs text-gray-400">
            Задачи с дедлайном отображаются в календаре. Перетащите задачу на другой день, чтобы изменить дату.
          </p>
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Приоритеты</p>
            {[
              { color: "#fa5252", label: "Высокий" },
              { color: "#fd7e14", label: "Средний" },
              { color: "#228be6", label: "Низкий" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                {item.label}
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

function ModeTab({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-1 items-center justify-center gap-2 rounded-md px-3 py-2 text-sm transition-colors ${
        active
          ? "bg-surface font-medium text-accent shadow-sm dark:bg-surface-dark"
          : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function Section({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex items-center justify-between px-3">
        <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
          {title}
        </span>
        {action}
      </div>
      {children}
    </div>
  );
}

function NavItem({
  icon,
  label,
  count,
  active,
  onClick,
  onDelete,
}: {
  icon: React.ReactNode;
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
  onDelete?: () => void;
}) {
  return (
    <div className="group relative">
      <button
        onClick={onClick}
        className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
          active
            ? "bg-accent/10 font-medium text-accent"
            : "text-gray-600 hover:bg-surface-tertiary dark:text-gray-400 dark:hover:bg-surface-dark-tertiary"
        }`}
      >
        <span className="shrink-0">{icon}</span>
        <span className="flex-1 truncate text-left">{label}</span>
        {count > 0 && (
          <span className="text-xs text-gray-400">{count}</span>
        )}
      </button>
      {onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded p-1 text-gray-400 hover:text-red-500 group-hover:block"
        >
          <Trash2 size={14} />
        </button>
      )}
    </div>
  );
}
