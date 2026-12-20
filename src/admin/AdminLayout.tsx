import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSeo } from '../hooks/useSeo';

const LINKS = [
  { to: '/admin/articles', label: '文章管理' },
  { to: '/admin/projects', label: '作品管理' },
  { to: '/admin/taxonomy', label: '分类与标签' },
  { to: '/admin/settings', label: '站点资料' },
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useSeo({
    title: '管理后台 | lucas.shao',
    description: 'lucas.shao 创作者后台',
    canonicalPath: '/admin/articles',
    noindex: true,
  });

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#admin-main">
        跳到正文
      </a>
      <div className="admin-frame">
        <aside className="admin-sidebar">
          <NavLink to="/" className="brand-mark">
            lucas.shao
          </NavLink>
          <nav className="stack-12" aria-label="后台导航" style={{ marginTop: 24 }}>
            {LINKS.map((link) => (
              <NavLink key={link.to} to={link.to}>
                {link.label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div>
          <header className="admin-topbar">
            <button
              type="button"
              className="btn btn-ghost hide-on-desktop"
              aria-expanded={open}
              onClick={() => setOpen((value) => !value)}
            >
              菜单
            </button>
            <strong>创作者后台</strong>
            <div className="row">
              <span>{admin?.username ?? '管理员'}</span>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  void logout().then(() => navigate('/admin/login'));
                }}
              >
                退出
              </button>
            </div>
          </header>
          {open ? (
            <nav className="stack-12" style={{ padding: 16 }} aria-label="后台移动导航">
              {LINKS.map((link) => (
                <NavLink key={link.to} to={link.to} onClick={() => setOpen(false)}>
                  {link.label}
                </NavLink>
              ))}
            </nav>
          ) : null}
          <main id="admin-main" className="admin-content" tabIndex={-1}>
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}
