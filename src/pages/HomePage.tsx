import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listArticles, listProjects } from '../api/publicApi';
import type { ArticleListItem, ProjectPublic } from '../api/types';
import { Avatar } from '../components/Avatar';
import { ProjectCard } from '../components/ProjectCard';
import { SocialLinks } from '../components/SocialLinks';
import { PUBLIC_SHOW_SOCIAL_LINKS } from '../config/features';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { formatPublicDate, readingTimeLabel } from '../lib/datetime';
import { backfillFeatured } from '../lib/featured';
import { resolveBrandNameFromProfile } from '../lib/brand';
import { resolveTagline } from '../lib/profileCopy';
import { collectSameAs, personJsonLd, websiteJsonLd } from '../lib/seo';

export function HomePage() {
  const { profile, loading: profileLoading, error: profileError, reload } = useProfile();
  const [articles, setArticles] = useState<ArticleListItem[]>([]);
  const [projects, setProjects] = useState<ProjectPublic[]>([]);
  const [articleError, setArticleError] = useState<string | null>(null);
  const [projectError, setProjectError] = useState<string | null>(null);
  const [articleLoading, setArticleLoading] = useState(true);
  const [projectLoading, setProjectLoading] = useState(true);

  const brandName = resolveBrandNameFromProfile(profile);
  const tagline = resolveTagline(profile?.tagline);

  const seoDescription = profile?.seoDescription ?? tagline;

  useSeo({
    title: `${brandName} · ${tagline}`,
    description: seoDescription,
    canonicalPath: '/',
    siteName: brandName,
    jsonLd: [
      websiteJsonLd({ name: brandName, description: seoDescription }),
      personJsonLd({
        name: brandName,
        sameAs: collectSameAs(profile?.socialLinks),
        image: profile?.avatarUrl,
        description: seoDescription,
      }),
    ],
  });

  async function loadArticles() {
    setArticleLoading(true);
    setArticleError(null);
    try {
      const featured = await listArticles({ featured: true, pageSize: 3 });
      let items = featured.items;
      if (items.length < 3) {
        const latest = await listArticles({ pageSize: 3 });
        items = backfillFeatured(items, latest.items, 3);
      }
      setArticles(items);
    } catch (err) {
      setArticleError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setArticleLoading(false);
    }
  }

  async function loadProjects() {
    setProjectLoading(true);
    setProjectError(null);
    try {
      const featured = await listProjects({ featured: true, limit: 3 });
      let items = featured;
      if (items.length < 3) {
        const all = await listProjects({ limit: 3 });
        items = backfillFeatured(items, all, 3);
      }
      setProjects(items);
    } catch (err) {
      setProjectError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setProjectLoading(false);
    }
  }

  useEffect(() => {
    void loadArticles();
    void loadProjects();
  }, []);

  return (
    <div className="stack-32">
      <section className="home-intro">
        <Avatar src={profile?.avatarUrl} size="lg" />
        <div className="home-intro-copy">
          <h1 className="hero-name">{brandName}</h1>
          <p className="tagline">{tagline}</p>
          {profileError ? (
            <div className="alert alert-warning" role="alert">
              资料加载失败
              <button type="button" className="btn btn-secondary" onClick={() => void reload()}>
                重试
              </button>
            </div>
          ) : null}
          {profileLoading ? <div className="skeleton" aria-hidden="true" /> : null}
        </div>
      </section>

      {articleLoading ? (
        <div role="status">加载中</div>
      ) : articleError ? (
        <div className="alert alert-danger" role="alert">
          精选文章加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void loadArticles()}>
            重试
          </button>
        </div>
      ) : articles.length > 0 ? (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">精选文章</h2>
            <Link className="section-more" to="/articles">
              全部文章
            </Link>
          </div>
          <div className="plain-list">
            {articles.map((article) => (
              <article className="plain-list-item" key={article.id}>
                <h3>
                  <Link to={`/articles/${article.slug}`}>{article.title}</Link>
                </h3>
                <p className="secondary clamp-2">{article.summary}</p>
                <p className="meta">
                  <time dateTime={article.publishedAt}>{formatPublicDate(article.publishedAt)}</time>
                  {' · '}
                  {readingTimeLabel(article.readingTimeMinutes)}
                  {article.category ? (
                    <>
                      {' · '}
                      <Link to={`/articles?category=${article.category.slug}`}>{article.category.name}</Link>
                    </>
                  ) : null}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {projectLoading ? (
        <div role="status">加载中</div>
      ) : projectError ? (
        <div className="alert alert-danger" role="alert">
          精选作品加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void loadProjects()}>
            重试
          </button>
        </div>
      ) : projects.length > 0 ? (
        <section className="section">
          <div className="section-head">
            <h2 className="section-title">精选作品</h2>
            <Link className="section-more" to="/showcase">
              全部作品
            </Link>
          </div>
          <div className="plain-list">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} variant="plain" />
            ))}
          </div>
        </section>
      ) : null}

      {PUBLIC_SHOW_SOCIAL_LINKS && profile?.socialLinks?.some((link) => link.isVisible) ? (
        <section className="section">
          <h2 className="section-title">社交与联系</h2>
          <div className="section-body">
            <SocialLinks links={profile.socialLinks} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
