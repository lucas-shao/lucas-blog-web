import { Link } from 'react-router-dom';
import { useSeo } from '../hooks/useSeo';

export function NotFoundPage() {
  useSeo({
    title: '页面不存在 | 卢卡斯少',
    description: '页面不存在或已下线',
    canonicalPath: '/404',
    noindex: true,
    jsonLd: null,
  });

  return (
    <div className="empty-state">
      <h1 className="hero-name">404</h1>
      <p>页面不存在或已下线</p>
      <div className="row" style={{ justifyContent: 'center' }}>
        <Link className="btn btn-primary" to="/">
          返回首页
        </Link>
        <Link className="btn btn-secondary" to="/articles">
          浏览文章
        </Link>
      </div>
    </div>
  );
}
