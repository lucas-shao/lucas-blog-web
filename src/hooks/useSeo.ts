import { useEffect } from 'react';
import { applySeo, type SeoInput } from '../lib/seo';

export function useSeo(input: SeoInput): void {
  useEffect(() => {
    applySeo(input);
  }, [input]);
}
