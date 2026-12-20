import { ApiError, type ApiEnvelope, type CsrfPayload, type FieldError } from './types';

const API_PREFIX = '/api/v1';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  admin?: boolean;
  csrf?: boolean;
  formData?: FormData;
  signal?: AbortSignal;
}

let csrfToken: string | null = null;
let csrfInflight: Promise<string> | null = null;
let unauthenticatedHandler: (() => void) | null = null;

export function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
}

export function setUnauthenticatedHandler(handler: (() => void) | null): void {
  unauthenticatedHandler = handler;
}

export function clearCsrfToken(): void {
  csrfToken = null;
  csrfInflight = null;
}

export function peekCsrfToken(): string | null {
  return csrfToken;
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const base = getApiBaseUrl();
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${API_PREFIX}${normalized}`;
  if (!query) {
    return url;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '') {
      continue;
    }
    params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseEnvelope<T>(response: Response): Promise<ApiEnvelope<T>> {
  const text = await response.text();
  if (!text) {
    return {
      code: response.ok ? 'OK' : 'INTERNAL_ERROR',
      message: response.ok ? 'OK' : '请求失败',
      data: null as T,
      requestId: response.headers.get('X-Request-Id') ?? '',
    };
  }
  try {
    return JSON.parse(text) as ApiEnvelope<T>;
  } catch {
    throw new ApiError({
      status: response.status,
      code: 'INTERNAL_ERROR',
      message: '服务器返回了无法解析的响应',
      requestId: response.headers.get('X-Request-Id'),
    });
  }
}

export async function fetchCsrfToken(force = false): Promise<string> {
  if (!force && csrfToken) {
    return csrfToken;
  }
  if (!force && csrfInflight) {
    return csrfInflight;
  }
  csrfInflight = (async () => {
    const response = await fetch(buildUrl('/admin/auth/csrf'), {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    const envelope = await parseEnvelope<CsrfPayload>(response);
    if (!response.ok || envelope.code !== 'OK' || !envelope.data?.token) {
      throw new ApiError({
        status: response.status,
        code: envelope.code || 'INTERNAL_ERROR',
        message: envelope.message || '无法获取安全令牌',
        requestId: envelope.requestId,
        errors: envelope.errors,
      });
    }
    csrfToken = envelope.data.token;
    return csrfToken;
  })();
  try {
    return await csrfInflight;
  } finally {
    csrfInflight = null;
  }
}

function isWrite(method: HttpMethod): boolean {
  return method === 'POST' || method === 'PUT' || method === 'DELETE';
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? 'GET';
  const needsCsrf = Boolean(options.csrf ?? (options.admin && isWrite(method)));
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (needsCsrf) {
    const token = await fetchCsrfToken();
    headers['X-XSRF-TOKEN'] = token;
  }

  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json; charset=UTF-8';
    body = JSON.stringify(options.body);
  }

  const response = await fetch(buildUrl(path, options.query), {
    method,
    credentials: 'include',
    headers,
    body,
    signal: options.signal,
  });

  const envelope = await parseEnvelope<T>(response);

  if (response.status === 401 && envelope.code === 'UNAUTHENTICATED') {
    unauthenticatedHandler?.();
  }

  if (response.status === 403 && needsCsrf) {
    clearCsrfToken();
  }

  if (!response.ok || envelope.code !== 'OK') {
    throw new ApiError({
      status: response.status,
      code: envelope.code || 'INTERNAL_ERROR',
      message: envelope.message || '请求失败',
      requestId: envelope.requestId || response.headers.get('X-Request-Id'),
      errors: envelope.errors as FieldError[] | undefined,
    });
  }

  return envelope.data;
}

export function fieldErrorMap(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) {
    return {};
  }
  const map: Record<string, string> = {};
  for (const item of error.errors) {
    if (item.field && !map[item.field]) {
      map[item.field] = item.message;
    }
  }
  return map;
}
