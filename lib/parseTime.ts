export interface ParsedTaskInput {
  title: string;
  dueTime?: string;
  endTime?: string;
}

function normalizeTime(raw: string): string | null {
  const cleaned = raw.replace(/\./g, ":").trim();
  const match = cleaned.match(/^(\d{1,2})(?::(\d{2}))?$/);
  if (!match) return null;

  const hours = parseInt(match[1], 10);
  const minutes = match[2] ? parseInt(match[2], 10) : 0;

  if (hours > 23 || minutes > 59) return null;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function extractRange(
  input: string,
  pattern: RegExp
): { start: string; end: string; rest: string } | null {
  const match = input.match(pattern);
  if (!match) return null;

  const start = normalizeTime(match[1]);
  const end = normalizeTime(match[2]);
  if (!start || !end) return null;

  const rest = input.slice(0, match.index!) + input.slice(match.index! + match[0].length);
  return { start, end, rest: rest.trim() };
}

function extractSingle(
  input: string,
  pattern: RegExp
): { time: string; rest: string } | null {
  const match = input.match(pattern);
  if (!match) return null;

  const time = normalizeTime(match[1]);
  if (!time) return null;

  const rest = input.slice(0, match.index!) + input.slice(match.index! + match[0].length);
  return { time, rest: rest.trim() };
}

const RANGE_PATTERNS = [
  /^(\d{1,2}(?::\d{2})?)\s*[-–—]\s*(\d{1,2}(?::\d{2})?)\s+/,
  /^с\s+(\d{1,2}(?::\d{2})?)\s+до\s+(\d{1,2}(?::\d{2})?)\s+/i,
  /\s+(\d{1,2}(?::\d{2})?)\s*[-–—]\s*(\d{1,2}(?::\d{2})?)$/,
  /\s+с\s+(\d{1,2}(?::\d{2})?)\s+до\s+(\d{1,2}(?::\d{2})?)$/i,
];

const SINGLE_PATTERNS = [
  /^в\s+(\d{1,2}(?::\d{2})?)\s+/i,
  /^(\d{1,2}[:.]\d{2})\s+/,
  /^(\d{1,2})\s+(?=[^\d:])/,
  /\s+в\s+(\d{1,2}(?::\d{2})?)$/i,
  /\s+(\d{1,2}[:.]\d{2})$/,
  /\s+(\d{1,2})$/,
];

export function parseTaskInput(input: string): ParsedTaskInput {
  let text = input.trim();
  if (!text) return { title: "" };

  for (const pattern of RANGE_PATTERNS) {
    const result = extractRange(text, pattern);
    if (result) {
      return {
        title: result.rest.replace(/\s+/g, " ").trim(),
        dueTime: result.start,
        endTime: result.end,
      };
    }
  }

  for (const pattern of SINGLE_PATTERNS) {
    const result = extractSingle(text, pattern);
    if (result) {
      return {
        title: result.rest.replace(/\s+/g, " ").trim(),
        dueTime: result.time,
      };
    }
  }

  return { title: text };
}

export function formatTimeRange(dueTime?: string, endTime?: string): string {
  if (!dueTime) return "";
  if (endTime) return `${dueTime.slice(0, 5)}–${endTime.slice(0, 5)}`;
  return dueTime.slice(0, 5);
}

export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}
