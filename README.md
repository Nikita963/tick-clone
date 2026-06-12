# Task Planner — TickTick Clone

Минималистичный планировщик задач на Next.js с сохранением в LocalStorage.

## Запуск

Node.js установлен локально в `~/.local/node`. Добавьте в `~/.zshrc`:

```bash
export PATH="$HOME/.local/node/bin:$PATH"
```

Затем перезапустите терминал и выполните:

```bash
cd "/Users/nikitaperfilev/Desktop/тик тик"
npm install   # уже выполнено, нужно только при первом запуске
npm run dev
```

Или без настройки PATH:

```bash
./dev.sh
```

Откройте [http://localhost:3000](http://localhost:3000).

## Возможности

- **Смарт-списки**: Входные, Сегодня, Семь дней, Все
- **Пользовательские списки и теги**
- **Быстрое добавление** с синтаксисом: `!` / `!!` / `!!!` для приоритета, `@today` / `@tomorrow` / `@2025-06-12` для даты
- **Детали задачи**: описание, дедлайн, приоритет, подзадачи, теги
- **Dark mode** с переключателем в сайдбаре
- **LocalStorage** — данные сохраняются локально

## Стек

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Lucide Icons
