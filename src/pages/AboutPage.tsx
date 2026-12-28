import { Avatar } from '../components/Avatar';
import { MarkdownView } from '../components/MarkdownView';
import { SocialLinks } from '../components/SocialLinks';
import { PUBLIC_SHOW_SOCIAL_LINKS } from '../config/features';
import { useProfile } from '../context/ProfileContext';
import { useSeo } from '../hooks/useSeo';
import { resolveBrandNameFromProfile } from '../lib/brand';
import { resolveAboutBody, resolveTagline } from '../lib/profileCopy';
import { collectSameAs, profilePageJsonLd } from '../lib/seo';

export function AboutPage() {
  const { profile, loading, error, reload } = useProfile();
  const brandName = resolveBrandNameFromProfile(profile);
  const tagline = resolveTagline(profile?.tagline);
  const aboutBody = resolveAboutBody({
    aboutMarkdown: profile?.aboutMarkdown,
    bio: profile?.bio,
  });

  const seoDescription = profile?.seoDescription ?? tagline;

  useSeo({
    title: `关于 | ${brandName}`,
    description: seoDescription,
    canonicalPath: '/about',
    siteName: brandName,
    jsonLd: profilePageJsonLd({
      name: brandName,
      description: seoDescription,
      sameAs: collectSameAs(profile?.socialLinks),
      image: profile?.avatarUrl,
    }),
  });

  return (
    <div className="about-page reading-width">
      <header className="about-hero">
        <Avatar src={profile?.avatarUrl} size="about" />
        <div className="about-hero-copy">
          <h1 className="page-title">{brandName}</h1>
          <p className="tagline">{tagline}</p>
        </div>
      </header>
      {loading ? <div role="status">加载中</div> : null}
      {error ? (
        <div className="alert alert-danger" role="alert">
          加载失败
          <button type="button" className="btn btn-secondary" onClick={() => void reload()}>
            重试
          </button>
        </div>
      ) : null}
      <div className="about-body">
        {aboutBody.kind === 'markdown' ? (
          <MarkdownView markdown={aboutBody.markdown} />
        ) : (
          <p>{aboutBody.text}</p>
        )}
      </div>
      {PUBLIC_SHOW_SOCIAL_LINKS && profile?.socialLinks ? (
        <SocialLinks links={profile.socialLinks} />
      ) : null}
    </div>
  );
}
