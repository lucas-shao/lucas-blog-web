import { useEffect } from 'react';
import { applySeo, clearArticleMeta, clearJsonLd, type SeoInput } from '../lib/seo';

export function useSeo(input: SeoInput): void {
  const payload = JSON.stringify(input);
  useEffect(() => {
    applySeo(JSON.parse(payload) as SeoInput);
    return () => {
      clearJsonLd();
      clearArticleMeta();
    };
  }, [payload]);
}
