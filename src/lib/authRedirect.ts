const STORAGE_KEY = 'lucas-admin-return-to';
const DRAFT_KEY = 'lucas-admin-unsaved';

export function isSafeAdminRedirect(target: string | null | undefined): target is string {
  if (!target) {
    return false;
  }
  if (!target.startsWith('/admin')) {
    return false;
  }
  if (target.startsWith('//') || target.includes('://')) {
    return false;
  }
  if (target === '/admin/login' || target.startsWith('/admin/login?') || target.startsWith('/admin/login#')) {
    return false;
  }
  return target.startsWith('/admin/');
}

export function rememberAdminTarget(pathWithSearchHash: string): void {
  if (isSafeAdminRedirect(pathWithSearchHash)) {
    sessionStorage.setItem(STORAGE_KEY, pathWithSearchHash);
  }
}

export function consumeAdminTarget(): string {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  sessionStorage.removeItem(STORAGE_KEY);
  return isSafeAdminRedirect(stored) ? stored : '/admin/articles';
}

export function peekAdminTarget(): string | null {
  const stored = sessionStorage.getItem(STORAGE_KEY);
  return isSafeAdminRedirect(stored) ? stored : null;
}

export function saveUnsavedDraft(key: string, value: unknown): void {
  try {
    const current = readUnsavedDrafts();
    current[key] = value;
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(current));
  } catch {
    // Ignore quota / private-mode failures; in-memory form state still remains until navigation.
  }
}

export function loadUnsavedDraft<T>(key: string): T | null {
  const current = readUnsavedDrafts();
  return (current[key] as T | undefined) ?? null;
}

export function clearUnsavedDraft(key: string): void {
  const current = readUnsavedDrafts();
  delete current[key];
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(current));
}

export function clearAllUnsavedDrafts(): void {
  sessionStorage.removeItem(DRAFT_KEY);
}

function readUnsavedDrafts(): Record<string, unknown> {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    if (!raw) {
      return {};
    }
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}
