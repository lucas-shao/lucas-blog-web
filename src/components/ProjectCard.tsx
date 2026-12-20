import { Link } from 'react-router-dom';
import type { ProjectPublic } from '../api/types';
import { isHttpUrl, PROJECT_STATUS_LABEL } from '../lib/labels';

export function ProjectCard({
  project,
  highlight = false,
  variant = 'card',
}: {
  project: ProjectPublic;
  highlight?: boolean;
  variant?: 'card' | 'plain';
}) {
  const className = [
    variant === 'plain' ? 'plain-list-item project-plain' : 'card project-card',
    highlight ? 'highlight-card' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <article id={project.slug} className={className} tabIndex={-1}>
      {variant === 'card' && project.coverUrl ? (
        <img className="project-cover" src={project.coverUrl} alt="" />
      ) : null}
      <div className="project-plain-head">
        <h3>
          <Link to={`/showcase#${project.slug}`}>{project.name}</Link>
        </h3>
        <span className="meta">{PROJECT_STATUS_LABEL[project.status]}</span>
      </div>
      <p className="secondary">{project.summary}</p>
      {project.techStack.length > 0 ? (
        <p className="meta">{project.techStack.join(' · ')}</p>
      ) : null}
      <div className="row actions">
        {isHttpUrl(project.productUrl) ? (
          <a href={project.productUrl ?? undefined} target="_blank" rel="noopener noreferrer">
            访问产品
          </a>
        ) : null}
        {isHttpUrl(project.githubUrl) ? (
          <a href={project.githubUrl ?? undefined} target="_blank" rel="noopener noreferrer">
            查看源码
          </a>
        ) : null}
        {project.articleCount > 0 ? (
          <Link to={`/articles?project=${encodeURIComponent(project.slug)}`}>
            打造日志（{project.articleCount}）
          </Link>
        ) : null}
      </div>
    </article>
  );
}
