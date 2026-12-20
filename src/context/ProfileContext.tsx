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
import { DEFAULT_BIO, DEFAULT_TAGLINE } from '../lib/profileCopy';

export const DEFAULT_PROFILE_FALLBACK = {
  siteName: BRAND_NAME,
  displayName: BRAND_NAME,
  tagline: DEFAULT_TAGLINE,
  bio: DEFAULT_BIO,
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
