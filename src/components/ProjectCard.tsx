import { Link } from 'react-router-dom';
import type { ProjectPublic } from '../api/types';
import { isHttpUrl } from '../lib/labels';
import { ProjectStatusBadge } from './StatusBadge';

export function ProjectCard({
  project,
  highlight = false,
}: {
  project: ProjectPublic;
  highlight?: boolean;
}) {
  return (
    <article
      id={project.slug}
      className={`card project-card${highlight ? ' highlight-card' : ''}`}
      tabIndex={-1}
    >
      {project.coverUrl ? (
        <img className="project-cover" src={project.coverUrl} alt="" />
      ) : (
        <div className="logo-fallback" aria-hidden="true">
          {project.name.slice(0, 1)}
        </div>
      )}
      <div className="row">
        <h3>
          <Link to={`/showcase#${project.slug}`}>{project.name}</Link>
        </h3>
        <ProjectStatusBadge status={project.status} />
      </div>
      <p className="secondary">{project.summary}</p>
      {project.techStack.length > 0 ? (
        <div className="row">
          {project.techStack.map((tech) => (
            <span className="static-tag" key={tech}>
              {tech}
            </span>
          ))}
        </div>
      ) : null}
      <div className="row actions">
        {isHttpUrl(project.productUrl) ? (
          <a className="btn btn-secondary" href={project.productUrl ?? undefined} target="_blank" rel="noopener noreferrer">
            访问产品
          </a>
        ) : null}
        {isHttpUrl(project.githubUrl) ? (
          <a className="btn btn-ghost" href={project.githubUrl ?? undefined} target="_blank" rel="noopener noreferrer">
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
