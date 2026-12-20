import { useEffect, useId, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { currentYearInShanghai } from '../lib/datetime';
import { brandFullName } from '../lib/seo';
import { useProfile } from '../context/ProfileContext';

const NAV = [
  { to: '/', label: '首页' },
  { to: '/articles', label: '文章' },
  { to: '/showcase', label: '作品' },
  { to: '/about', label: '关于' },
];

export function PublicLayout() {
  const { profile } = useProfile();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const siteName = profile?.siteName ?? 'lucas.shao';
  const displayName = profile?.displayName ?? '卢卡斯少';

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="page-shell">
      <a className="skip-link" href="#main">
        跳到正文
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <NavLink to="/" className="brand-mark">
            {siteName}
          </NavLink>
          <nav className="nav-desktop" aria-label="主导航">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <button
            type="button"
            className="menu-button hide-on-desktop"
            aria-expanded={open}
            aria-controls={menuId}
            aria-label={open ? '关闭菜单' : '打开菜单'}
            onClick={() => setOpen((value) => !value)}
          >
            ☰
          </button>
        </div>
      </header>
      {open ? (
        <>
          <div className="drawer-scrim" onClick={() => setOpen(false)} />
          <nav id={menuId} className="nav-drawer hide-on-desktop" aria-label="移动导航">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </>
      ) : null}
      <main id="main" className="page-main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <span>
            © {currentYearInShanghai()} {brandFullName(siteName, displayName)}
          </span>
        </div>
      </footer>
    </div>
  );
}
