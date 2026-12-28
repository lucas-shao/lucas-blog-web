import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { bootstrapCsrf, login } from '../api/adminApi';
import { ApiError } from '../api/types';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';
import { consumeAdminTarget, isSafeAdminRedirect } from '../lib/authRedirect';

export function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { markLoggedIn, admin } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [csrfReady, setCsrfReady] = useState(false);
  const [csrfError, setCsrfError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);

  useSeo({
    title: '管理员登录 | 卢卡斯少',
    description: '卢卡斯少创作者后台登录',
    canonicalPath: '/admin/login',
    noindex: true,
    jsonLd: null,
  });

  async function initCsrf() {
    setCsrfError(null);
    setCsrfReady(false);
    try {
      await bootstrapCsrf();
      setCsrfReady(true);
    } catch (err) {
      setCsrfError(err instanceof Error ? err.message : '无法初始化登录');
    }
  }

  useEffect(() => {
    void initCsrf();
  }, []);

  useEffect(() => {
    if (admin) {
      const redirect = params.get('redirect');
      navigate(isSafeAdminRedirect(redirect) ? redirect : consumeAdminTarget(), { replace: true });
    }
  }, [admin, navigate, params]);

  useEffect(() => {
    if (lockSeconds <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setLockSeconds((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockSeconds]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!username.trim() || !password) {
      setError('请填写账号和密码');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const me = await login(username.trim(), password);
      markLoggedIn(me);
      const redirect = params.get('redirect');
      navigate(isSafeAdminRedirect(redirect) ? redirect : consumeAdminTarget(), { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.code === 'INVALID_CREDENTIALS') {
        setPassword('');
        setError('账号或密码错误');
      } else if (err instanceof ApiError && err.code === 'TOO_MANY_REQUESTS') {
        setError('尝试过多，请稍后重试');
        setLockSeconds(15 * 60);
      } else {
        setError(err instanceof Error ? err.message : '登录失败');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-card stack-16" onSubmit={(event) => void onSubmit(event)}>
        <h1 className="section-title">管理员登录</h1>
        {csrfError ? (
          <div className="alert alert-danger" role="alert">
            {csrfError}
            <button type="button" className="btn btn-secondary" onClick={() => void initCsrf()}>
              重试
            </button>
          </div>
        ) : null}
        <label className="field">
          <span>账号</span>
          <input
            name="username"
            autoComplete="username"
            maxLength={64}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>密码</span>
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error ? (
          <div className="alert alert-danger" role="alert">
            {error}
            {lockSeconds > 0 ? `（剩余 ${Math.ceil(lockSeconds / 60)} 分钟）` : ''}
          </div>
        ) : null}
        <button
          type="submit"
          className="btn btn-primary btn-lg"
          disabled={!csrfReady || busy || lockSeconds > 0}
          aria-busy={busy}
        >
          登录
        </button>
      </form>
    </div>
  );
}
