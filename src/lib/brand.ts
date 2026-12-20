export const BRAND_NAME = '卢卡斯少';

const LEGACY_BRAND_PATTERN = /lucas\.shao/i;

export function isLegacyBrandValue(value: string | null | undefined): boolean {
  if (!value) {
    return false;
  }
  return LEGACY_BRAND_PATTERN.test(value.trim());
}

export function resolveBrandName(
  siteName?: string | null,
  displayName?: string | null,
): string {
  const display = displayName?.trim() ?? '';
  const site = siteName?.trim() ?? '';

  if (display === BRAND_NAME || site === BRAND_NAME) {
    return BRAND_NAME;
  }
  if (!display && !site) {
    return BRAND_NAME;
  }
  if (isLegacyBrandValue(display) || isLegacyBrandValue(site)) {
    return BRAND_NAME;
  }
  if (display && !isLegacyBrandValue(display)) {
    return display;
  }
  if (site && !isLegacyBrandValue(site)) {
    return site;
  }
  return BRAND_NAME;
}

export function resolveBrandNameFromProfile(
  profile?: { siteName?: string | null; displayName?: string | null } | null,
): string {
  return resolveBrandName(profile?.siteName, profile?.displayName);
}
