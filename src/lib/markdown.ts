import { slugifyHeading } from './slug';

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

const DANGEROUS_HTML = /<\s*(script|iframe|object|embed|link|meta|style)[\s\S]*?>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const DANGEROUS_HTML_SELF = /<\s*(script|iframe|object|embed|link|meta)[^>]*\/?\s*>/gi;
const EVENT_HANDLER = /\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi;
const DANGEROUS_PROTOCOL = /^\s*(javascript|vbscript|data\s*:\s*text\/html)/i;

export function isDangerousUrl(url: string | null | undefined): boolean {
  if (!url) {
    return false;
  }
  const trimmed = url.trim();
  if (DANGEROUS_PROTOCOL.test(trimmed)) {
    return true;
  }
  try {
    const decoded = decodeURIComponent(trimmed);
    return DANGEROUS_PROTOCOL.test(decoded);
  } catch {
    return DANGEROUS_PROTOCOL.test(trimmed);
  }
}

export function sanitizeMarkdownSource(markdown: string): string {
  return markdown
    .replace(DANGEROUS_HTML, '')
    .replace(DANGEROUS_HTML_SELF, '')
    .replace(EVENT_HANDLER, '')
    .replace(/\]\(\s*(javascript|vbscript|data\s*:\s*text\/html)[^)]*\)/gi, '](#)');
}

export function sanitizeUrl(url: string | null | undefined): string {
  if (!url || isDangerousUrl(url)) {
    return '';
  }
  return url;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .trim();
}

export function extractToc(markdown: string): TocItem[] {
  const source = sanitizeMarkdownSource(markdown);
  const lines = source.split(/\r?\n/);
  const items: TocItem[] = [];
  const used = new Map<string, number>();
  let inFence = false;
  let fenceMarker = '';

  for (const line of lines) {
    const fence = line.match(/^(`{3,}|~{3,})/);
    if (fence) {
      const marker = fence[1] ?? '';
      if (!inFence) {
        inFence = true;
        fenceMarker = marker[0] ?? '`';
      } else if (marker.startsWith(fenceMarker)) {
        inFence = false;
        fenceMarker = '';
      }
      continue;
    }
    if (inFence) {
      continue;
    }
    const heading = line.match(/^(#{1,3})\s+(.+?)\s*#*\s*$/);
    if (!heading) {
      continue;
    }
    const hashes = heading[1] ?? '';
    const rawLevel = hashes.length;
    const level = rawLevel === 1 ? 2 : rawLevel;
    if (level !== 2 && level !== 3) {
      continue;
    }
    const text = stripInlineMarkdown(heading[2] ?? '');
    if (!text) {
      continue;
    }
    const base = slugifyHeading(text);
    const count = used.get(base) ?? 0;
    used.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    items.push({ id, text, level: level as 2 | 3 });
  }
  return items;
}

export function assignHeadingIds(markdown: string): Map<string, string[]> {
  const toc = extractToc(markdown);
  const map = new Map<string, string[]>();
  for (const item of toc) {
    const list = map.get(item.text) ?? [];
    list.push(item.id);
    map.set(item.text, list);
  }
  return map;
}

export function languageLabel(lang: string | undefined): string {
  if (!lang) {
    return 'text';
  }
  return lang;
}
