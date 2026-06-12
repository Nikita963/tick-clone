"use client";

import { useApp } from "@/context/AppContext";
import { QuickAdd } from "@/components/QuickAdd";
import { TaskItem } from "@/components/TaskItem";
import { SMART_LIST_LABELS, SmartListId } from "@/types";
import { groupTasksByDate } from "@/lib/utils";

export function TaskListPanel() {
  const { activeView, filteredTasks, data, addTask } = useApp();

  const title = getViewTitle(activeView, data.lists, data.tags);
  const groups = groupTasksByDate(filteredTasks);

  const getListName = (listId: string | null) => {
    if (!listId) return undefined;
    return data.lists.find((l) => l.id === listId)?.name;
  };

  return (
    <main className="flex min-w-0 flex-1 flex-col bg-surface-secondary dark:bg-surface-dark-secondary">
      <header className="border-b border-surface-border px-6 py-5 dark:border-surface-dark-border">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-0.5 text-sm text-gray-400">
          {filteredTasks.length}{" "}
          {pluralize(filteredTasks.length, "задача", "задачи", "задач")}
        </p>
      </header>

      <QuickAdd onAdd={addTask} />

      <div className="flex-1 overflow-y-auto px-2 py-2">
        {filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-sm">Нет задач</p>
            <p className="mt-1 text-xs">Добавьте новую задачу выше</p>
          </div>
        ) : (
          groups.map((group) => (
            <div key={group.key} className="mb-4">
              <h3 className="mb-1 px-4 text-xs font-medium uppercase tracking-wider text-gray-400">
                {group.label}
              </h3>
              {group.tasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  listName={
                    activeView === "all" || activeView === "week" || activeView === "today"
                      ? getListName(task.listId)
                      : undefined
                  }
                />
              ))}
            </div>
          ))
        )}
      </div>
    </main>
  );
}

function getViewTitle(
  view: string,
  lists: { id: string; name: string }[],
  tags: { id: string; name: string }[]
): string {
  if (view in SMART_LIST_LABELS) {
    return SMART_LIST_LABELS[view as SmartListId];
  }
  if (view.startsWith("list:")) {
    return lists.find((l) => l.id === view.slice(5))?.name ?? "Список";
  }
  if (view.startsWith("tag:")) {
    return tags.find((t) => t.id === view.slice(4))?.name ?? "Тег";
  }
  return "Задачи";
}

function pluralize(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 19) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}
