import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getProfile } from '../api/publicApi';
import type { SiteProfile } from '../api/types';
import { BRAND_NAME } from '../lib/brand';

export const DEFAULT_PROFILE_FALLBACK = {
  siteName: BRAND_NAME,
  displayName: BRAND_NAME,
  tagline: '一人公司 × AI 产品实战，记录从想法到上线的全过程。',
  bio: '独立开发者，持续用 AI 打造真实产品，并公开记录实践过程。',
} as const;

interface ProfileContextValue {
  profile: SiteProfile | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<SiteProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '加载失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(
    () => ({ profile, loading, error, reload }),
    [profile, loading, error, reload],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) {
    throw new Error('useProfile must be used within ProfileProvider');
  }
  return ctx;
}
