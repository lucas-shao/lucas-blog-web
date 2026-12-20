const SHANGHAI = 'Asia/Shanghai';

function partsInShanghai(iso: string): Record<string, string> {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return {};
  }
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: SHANGHAI,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  const bag: Record<string, string> = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== 'literal') {
      bag[part.type] = part.value;
    }
  }
  return bag;
}

export function formatPublicDate(iso: string | null | undefined): string {
  if (!iso) {
    return '';
  }
  const parts = partsInShanghai(iso);
  if (!parts.year) {
    return '';
  }
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function formatAdminDateTime(iso: string | null | undefined): string {
  if (!iso) {
    return '';
  }
  const parts = partsInShanghai(iso);
  if (!parts.year) {
    return '';
  }
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}`;
}

export function isUpdatedAfterPublish(
  updatedAt: string | null | undefined,
  publishedAt: string | null | undefined,
): boolean {
  if (!updatedAt || !publishedAt) {
    return false;
  }
  const updated = Date.parse(updatedAt);
  const published = Date.parse(publishedAt);
  if (Number.isNaN(updated) || Number.isNaN(published)) {
    return false;
  }
  return updated > published;
}

export function currentYearInShanghai(): number {
  const parts = partsInShanghai(new Date().toISOString());
  return Number(parts.year) || new Date().getFullYear();
}

export function readingTimeLabel(minutes: number | null | undefined): string {
  const value = Math.max(1, Math.floor(minutes ?? 1));
  return `预计阅读 ${value} 分钟`;
}
