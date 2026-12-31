'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
} from 'react';
import {
  SiteSettings,
  DEFAULT_SITE_SETTINGS,
} from '@/lib/siteSettingsShared';

interface SiteSettingsContextValue {
  settings: SiteSettings;
  setSettings: (next: SiteSettings) => void;
  refreshSiteSettings: () => Promise<void>;
}

const FALLBACK_SETTINGS: SiteSettings = DEFAULT_SITE_SETTINGS;

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: FALLBACK_SETTINGS,
  setSettings: () => {},
  refreshSiteSettings: async () => {},
});

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}

function syncHeadLink(rel: string, href: string) {
  if (typeof document === 'undefined') return;
  const existing = document.querySelectorAll<HTMLLinkElement>(
    `link[rel="${rel}"]`
  );
  if (!href) {
    existing.forEach((el) => el.parentNode?.removeChild(el));
    return;
  }
  if (existing.length > 0) {
    existing.forEach((el) => {
      el.href = href;
    });
  } else {
    const link = document.createElement('link');
    link.rel = rel;
    link.href = href;
    document.head.appendChild(link);
  }
}

export function SiteSettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings: SiteSettings;
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);

  const refreshSiteSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/site-settings', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data?.settings) {
        setSettings(data.settings);
      }
    } catch {
      // Preserve current settings if request fails
    }
  }, []);

  useEffect(() => {
    syncHeadLink('icon', settings.faviconUrl);
    syncHeadLink('shortcut icon', settings.faviconUrl);
    syncHeadLink('apple-touch-icon', settings.siteIconUrl || settings.faviconUrl);
  }, [settings.faviconUrl, settings.siteIconUrl]);

  return (
    <SiteSettingsContext.Provider
      value={{ settings, setSettings, refreshSiteSettings }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}
