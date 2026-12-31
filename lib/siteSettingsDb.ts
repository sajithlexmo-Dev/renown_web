import fs from 'fs/promises';
import path from 'path';
import { getSupabaseServer, reportSupabaseFallback } from '@/lib/supabaseServer';
import {
  SiteSettings,
  DEFAULT_LOGO_PATH,
  DEFAULT_SITE_SETTINGS,
} from '@/lib/siteSettingsShared';

export type { SiteSettings };
export { DEFAULT_LOGO_PATH, DEFAULT_SITE_SETTINGS };

const DB_DIR = path.join(process.cwd(), 'data');
const SETTINGS_PATH = path.join(DB_DIR, 'site-settings.json');
const SETTINGS_ROW_ID = 'default-site-settings';

const LEGACY_JPG_LOGO_PATH = '/assets/aistudio/Renown_Logo_jpg_0d1a972b.jpg';

function normalizeUrlField(val: unknown, fallback: string): string {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed === LEGACY_JPG_LOGO_PATH) {
      return DEFAULT_LOGO_PATH;
    }
    // Preserve explicit empty string ("") so deleted images stay deleted
    return trimmed;
  }
  return fallback;
}

async function readLocalSiteSettings(): Promise<SiteSettings> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<SiteSettings>;
    return {
      siteName:
        typeof parsed.siteName === 'string' && parsed.siteName.trim()
          ? parsed.siteName.trim()
          : DEFAULT_SITE_SETTINGS.siteName,
      logoUrl: normalizeUrlField(parsed.logoUrl, DEFAULT_SITE_SETTINGS.logoUrl),
      siteIconUrl: normalizeUrlField(
        parsed.siteIconUrl,
        DEFAULT_SITE_SETTINGS.siteIconUrl
      ),
      faviconUrl: normalizeUrlField(
        parsed.faviconUrl,
        DEFAULT_SITE_SETTINGS.faviconUrl
      ),
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : DEFAULT_SITE_SETTINGS.updatedAt,
    };
  } catch {
    return { ...DEFAULT_SITE_SETTINGS };
  }
}

async function writeLocalSiteSettings(settings: SiteSettings): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${SETTINGS_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(settings, null, 2), 'utf-8');
  await fs.rename(tempPath, SETTINGS_PATH);
}

export async function readSiteSettings(): Promise<SiteSettings> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', SETTINGS_ROW_ID)
      .maybeSingle();

    if (!error && data) {
      return {
        siteName: String(data.site_name || DEFAULT_SITE_SETTINGS.siteName),
        logoUrl: normalizeUrlField(data.logo_url, DEFAULT_SITE_SETTINGS.logoUrl),
        siteIconUrl: normalizeUrlField(
          data.site_icon_url,
          DEFAULT_SITE_SETTINGS.siteIconUrl
        ),
        faviconUrl: normalizeUrlField(
          data.favicon_url,
          DEFAULT_SITE_SETTINGS.faviconUrl
        ),
        updatedAt: String(data.updated_at || DEFAULT_SITE_SETTINGS.updatedAt),
      };
    }

    if (error) {
      reportSupabaseFallback('readSiteSettings', error.message);
    }
  }

  return readLocalSiteSettings();
}

export async function saveSiteSettings(
  next: Omit<SiteSettings, 'updatedAt'>
): Promise<SiteSettings> {
  const settings: SiteSettings = {
    siteName: next.siteName.trim() || DEFAULT_SITE_SETTINGS.siteName,
    logoUrl: next.logoUrl.trim(),
    siteIconUrl: next.siteIconUrl.trim(),
    faviconUrl: next.faviconUrl.trim(),
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('site_settings').upsert({
      id: SETTINGS_ROW_ID,
      site_name: settings.siteName,
      logo_url: settings.logoUrl,
      site_icon_url: settings.siteIconUrl,
      favicon_url: settings.faviconUrl,
      updated_at: settings.updatedAt,
    });

    if (!error) {
      return settings;
    }
    reportSupabaseFallback('saveSiteSettings', error.message);
  }

  await writeLocalSiteSettings(settings);
  return settings;
}
