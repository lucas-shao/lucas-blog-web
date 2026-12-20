import type { SocialLink } from '../api/types';
import { PUBLIC_SHOW_SOCIAL_LINKS } from '../config/features';
import { CopyButton } from './CopyButton';

export function SocialLinks({ links }: { links: SocialLink[] }) {
  if (!PUBLIC_SHOW_SOCIAL_LINKS) {
    return null;
  }
  const visible = links.filter((link) => link.isVisible).sort((a, b) => a.sortOrder - b.sortOrder);
  if (visible.length === 0) {
    return null;
  }
  return (
    <div className="social-list">
      {visible.map((link) => {
        const copyLabel = link.platform === 'EMAIL' ? '复制邮箱' : '复制账号';
        const isExternal = Boolean(link.url) && link.platform !== 'EMAIL';
        return (
          <div className="social-item" key={link.id}>
            <strong>{link.label}</strong>
            {link.platform === 'EMAIL' && link.url ? (
              <a href={link.url}>{link.value}</a>
            ) : isExternal ? (
              <a href={link.url ?? undefined} target="_blank" rel="noopener noreferrer">
                {link.value}
              </a>
            ) : (
              <span>{link.value}</span>
            )}
            <CopyButton value={link.value} label={copyLabel} />
            {isExternal ? <span className="hint">如无法打开，请复制账号后在浏览器访问</span> : null}
          </div>
        );
      })}
    </div>
  );
}
