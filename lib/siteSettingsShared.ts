export interface SiteSettings {
  siteName: string;
  logoUrl: string;
  siteIconUrl: string;
  faviconUrl: string;
  updatedAt: string;
}

export const DEFAULT_LOGO_PATH = '/images/renown-logo.png';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'Renown Building Designs',
  logoUrl: DEFAULT_LOGO_PATH,
  siteIconUrl: DEFAULT_LOGO_PATH,
  faviconUrl: DEFAULT_LOGO_PATH,
  updatedAt: '2026-01-01T00:00:00.000Z',
};
