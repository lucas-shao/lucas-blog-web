import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { listProjects } from '../api/publicApi';
import type { ProjectPublic } from '../api/types';
import { ProjectCard } from '../components/ProjectCard';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { resolveBrandNameFromProfile } from '../lib/brand';

export function ShowcasePage() {
  const { profile } = useProfile();
  const location = useLocation();
  const [projects, setProjects] = useState<ProjectPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const [highlight, setHighlight] = useState<string>('');

  const brandName = resolveBrandNameFromProfile(profile);

  useSeo({
    title: `作品 | ${brandName}`,
    description: profile?.seoDescription ?? '查看卢卡斯少正在打造的产品。',
    canonicalPath: '/showcase',
    siteName: brandName,
  });

  async function load() {
    setLoading(true);
    setError(null);
    try {
      setProjects(await listProjects());
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (loading || projects.length === 0) {
      return;
    }
    const slug = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!slug) {
      setMissing(false);
      return;
    }
    const node = document.getElementById(slug);
    if (!node) {
      setMissing(true);
      return;
    }
    setMissing(false);
    node.scrollIntoView({ block: 'start' });
    node.focus();
    setHighlight(slug);
    const timer = window.setTimeout(() => setHighlight(''), 1600);
    return () => window.clearTimeout(timer);
  }, [loading, projects, location.hash]);

  return (
    <div className="stack-16">
      <h1 className="page-title">作品集</h1>
      {missing ? <div className="alert alert-warning">未找到该作品</div> : null}
      {loading ? <div role="status">加载中</div> : null}
      {error ? (
        <div className="alert alert-danger" role="alert">
          加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void load()}>
            重试
          </button>
        </div>
      ) : null}
      {!loading && !error && projects.length === 0 ? (
        <div className="empty-state">
          <h2>暂无公开作品</h2>
          <Link className="btn btn-secondary" to="/articles">
            浏览文章
          </Link>
        </div>
      ) : (
        <div className="plain-list">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              highlight={highlight === project.slug}
              variant="plain"
              headingLevel="h2"
            />
          ))}
        </div>
      )}
    </div>
  );
}
