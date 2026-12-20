import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest, clearCsrfToken, fetchCsrfToken } from '../src/api/client';
import { ApiError } from '../src/api/types';

afterEach(() => {
  clearCsrfToken();
  vi.unstubAllGlobals();
});

describe('API client CSRF and error handling', () => {
  it('unwraps the OK envelope', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () =>
          JSON.stringify({ code: 'OK', message: 'OK', data: { status: 'UP' }, requestId: 'r1' }),
      }),
    );
    await expect(apiRequest('/health')).resolves.toEqual({ status: 'UP' });
  });

  it('fetches CSRF and attaches X-XSRF-TOKEN on admin writes', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('/admin/auth/csrf')) {
        return {
          ok: true,
          status: 200,
          headers: new Headers(),
          text: async () =>
            JSON.stringify({
              code: 'OK',
              message: 'OK',
              data: { token: 'csrf-1', headerName: 'X-XSRF-TOKEN', parameterName: '_csrf' },
              requestId: 'r2',
            }),
        };
      }
      expect(init?.credentials).toBe('include');
      expect((init?.headers as Record<string, string>)['X-XSRF-TOKEN']).toBe('csrf-1');
      return {
        ok: true,
        status: 200,
        headers: new Headers(),
        text: async () =>
          JSON.stringify({
            code: 'OK',
            message: 'OK',
            data: { id: '1', username: 'lucas', lastLoginAt: null },
            requestId: 'r3',
          }),
      };
    });
    vi.stubGlobal('fetch', fetchMock);
    await fetchCsrfToken(true);
    await apiRequest('/admin/auth/login', {
      method: 'POST',
      admin: true,
      csrf: true,
      body: { username: 'lucas', password: 'secret' },
    });
    expect(fetchMock).toHaveBeenCalled();
  });

  it('maps field errors from VALIDATION_ERROR', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        headers: new Headers(),
        text: async () =>
          JSON.stringify({
            code: 'VALIDATION_ERROR',
            message: '校验失败',
            data: null,
            requestId: 'r4',
            errors: [{ field: 'slug', message: 'slug 已存在' }],
          }),
      }),
    );
    await expect(apiRequest('/admin/articles', { method: 'POST', body: {} })).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    } satisfies Partial<ApiError>);
  });
});
