import { Link } from 'react-router-dom';
import { Avatar } from '../components/Avatar';
import { MarkdownView } from '../components/MarkdownView';
import { SocialLinks } from '../components/SocialLinks';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { brandFullName } from '../lib/seo';

export function AboutPage() {
  const { profile, loading, error, reload } = useProfile();
  const siteName = profile?.siteName ?? 'lucas.shao';
  const displayName = profile?.displayName ?? '卢卡斯少';

  useSeo({
    title: `关于 | ${siteName}`,
    description: profile?.seoDescription ?? '了解 lucas.shao / 卢卡斯少。',
    canonicalPath: '/about',
  });

  return (
    <div className="reading-width stack-16">
      <div className="row">
        <Avatar src={profile?.avatarUrl} size="about" />
        <div>
          <h1 className="page-title">{brandFullName(siteName, displayName)}</h1>
          <p className="tagline">{profile?.tagline}</p>
        </div>
      </div>
      {loading ? <div role="status">加载中</div> : null}
      {error ? (
        <div className="alert alert-danger" role="alert">
          加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void reload()}>
            重试
          </button>
        </div>
      ) : null}
      {profile?.aboutMarkdown ? <MarkdownView markdown={profile.aboutMarkdown} /> : <p>{profile?.bio}</p>}
      {profile?.socialLinks ? <SocialLinks links={profile.socialLinks} /> : null}
      <div className="row">
        <Link className="btn btn-primary" to="/articles">
          阅读文章
        </Link>
        <Link className="btn btn-secondary" to="/showcase">
          查看作品
        </Link>
      </div>
    </div>
  );
}
