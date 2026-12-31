'use client';

import { useState, useEffect } from 'react';
import {
  Settings,
  Upload,
  Trash2,
  Save,
  RotateCcw,
  ImageIcon,
  Globe,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useSiteSettings } from '@/components/SiteSettingsProvider';
import AdminPopupModal, { AdminPopupState } from '@/components/AdminPopupModal';
import { DEFAULT_LOGO_PATH, SiteSettings } from '@/lib/siteSettingsShared';

type AssetField = 'logoUrl' | 'siteIconUrl' | 'faviconUrl';

interface AssetMeta {
  field: AssetField;
  title: string;
  subtitle: string;
  accept: string;
  previewHint: string;
  previewBoxClass: string;
}

const ASSET_CARDS: AssetMeta[] = [
  {
    field: 'logoUrl',
    title: 'Website Logo',
    subtitle:
      'Displayed in the main website header, footer, and brand lockups across all public pages.',
    accept: '.png,.jpg,.jpeg,.webp,.avif,image/png,image/jpeg,image/webp',
    previewHint: 'Recommended: Horizontal or stacked brand mark on clean white.',
    previewBoxClass: 'h-32 w-full object-contain p-3',
  },
  {
    field: 'siteIconUrl',
    title: 'Site Icon',
    subtitle:
      'Square icon used for mobile home-screen shortcuts, Apple Touch Icons, and compact brand badges.',
    accept: '.png,.jpg,.jpeg,.webp,.avif,image/png,image/jpeg,image/webp',
    previewHint: 'Recommended: Square 512x512 PNG or JPG.',
    previewBoxClass: 'w-24 h-24 object-contain p-2',
  },
  {
    field: 'faviconUrl',
    title: 'Browser Favicon',
    subtitle:
      'Shown in browser tabs, bookmarks, and address bars alongside your website title.',
    accept:
      '.ico,.png,.jpg,.jpeg,.webp,image/x-icon,image/vnd.microsoft.icon,image/png,image/jpeg,image/webp',
    previewHint: 'Recommended: 32x32 or 64x64 ICO / PNG / JPG.',
    previewBoxClass: 'w-16 h-16 object-contain p-1.5',
  },
];

export default function AdminSettingsPage() {
  const { authHeaders } = useAuth();
  const { settings: contextSettings, setSettings: setContextSettings } =
    useSiteSettings();

  const [siteName, setSiteName] = useState(contextSettings.siteName);
  const [logoUrl, setLogoUrl] = useState(contextSettings.logoUrl);
  const [siteIconUrl, setSiteIconUrl] = useState(contextSettings.siteIconUrl);
  const [faviconUrl, setFaviconUrl] = useState(contextSettings.faviconUrl);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<AssetField | null>(null);
  const [popupBusy, setPopupBusy] = useState(false);

  const [popup, setPopup] = useState<AdminPopupState>({
    open: false,
    variant: 'success',
    title: '',
    message: '',
  });

  const openSuccessPopup = (title: string, message: string) => {
    setPopup({
      open: true,
      variant: 'success',
      title,
      message,
    });
  };

  const openErrorPopup = (title: string, message: string) => {
    setPopup({
      open: true,
      variant: 'error',
      title,
      message,
    });
  };

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const res = await fetch('/api/site-settings', { cache: 'no-store' });
        if (!res.ok) throw new Error('Unable to load site settings.');
        const data = (await res.json()) as { settings?: SiteSettings };
        if (active && data.settings) {
          setSiteName(data.settings.siteName);
          setLogoUrl(data.settings.logoUrl);
          setSiteIconUrl(data.settings.siteIconUrl);
          setFaviconUrl(data.settings.faviconUrl);
          setContextSettings(data.settings);
        }
      } catch (err) {
        if (active) {
          openErrorPopup(
            'Load Failed',
            err instanceof Error ? err.message : 'Failed to load site settings.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSettings();
    return () => {
      active = false;
    };
  }, [setContextSettings]);

  const getFieldValue = (field: AssetField): string => {
    if (field === 'logoUrl') return logoUrl;
    if (field === 'siteIconUrl') return siteIconUrl;
    return faviconUrl;
  };

  const setFieldValue = (field: AssetField, val: string) => {
    if (field === 'logoUrl') setLogoUrl(val);
    else if (field === 'siteIconUrl') setSiteIconUrl(val);
    else setFaviconUrl(val);
  };

  const persistSettings = async (nextValues: {
    siteName: string;
    logoUrl: string;
    siteIconUrl: string;
    faviconUrl: string;
  }) => {
    const res = await fetch('/api/site-settings', {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...authHeaders(),
      },
      body: JSON.stringify(nextValues),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to save site settings.');
    }
    if (data.settings) {
      setSiteName(data.settings.siteName);
      setLogoUrl(data.settings.logoUrl);
      setSiteIconUrl(data.settings.siteIconUrl);
      setFaviconUrl(data.settings.faviconUrl);
      setContextSettings(data.settings);
    }
    return data.settings as SiteSettings;
  };

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      await persistSettings({
        siteName: siteName.trim() || 'Renown Building Designs',
        logoUrl: logoUrl.trim(),
        siteIconUrl: siteIconUrl.trim(),
        faviconUrl: faviconUrl.trim(),
      });
      openSuccessPopup(
        'Settings Saved',
        'Website title, logo, site icon, and favicon have been saved and applied across the website.'
      );
    } catch (err) {
      openErrorPopup(
        'Save Failed',
        err instanceof Error ? err.message : 'Unable to save site settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleAssetUpload = async (
    field: AssetField,
    label: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setUploadingField(field);
      const formData = new FormData();
      formData.append('image', file);
      formData.append('kind', field);

      const uploadRes = await fetch('/api/site-settings/upload', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders(),
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || `Failed to upload ${label}.`);
      }

      const uploadedUrl = String(uploadData.imageUrl || '');
      const nextPayload = {
        siteName: siteName.trim() || 'Renown Building Designs',
        logoUrl: field === 'logoUrl' ? uploadedUrl : logoUrl.trim(),
        siteIconUrl: field === 'siteIconUrl' ? uploadedUrl : siteIconUrl.trim(),
        faviconUrl: field === 'faviconUrl' ? uploadedUrl : faviconUrl.trim(),
      };

      await persistSettings(nextPayload);
      openSuccessPopup(
        `${label} Updated`,
        `${label} was uploaded and saved successfully.`
      );
    } catch (err) {
      openErrorPopup(
        'Upload Failed',
        err instanceof Error ? err.message : `Failed to upload ${label}.`
      );
    } finally {
      setUploadingField(null);
    }
  };

  const requestDeleteAsset = (field: AssetField, label: string) => {
    setPopup({
      open: true,
      variant: 'confirm',
      title: `Delete ${label}?`,
      message: `Are you sure you want to remove the current ${label.toLowerCase()}? You can upload a new image or restore the default Renown logo at any time.`,
      confirmLabel: `Delete ${label}`,
      cancelLabel: 'Keep Current',
      onConfirm: async () => {
        try {
          setPopupBusy(true);
          const res = await fetch(
            `/api/site-settings?field=${encodeURIComponent(field)}`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: authHeaders(),
            }
          );
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || `Failed to delete ${label}.`);
          }
          if (data.settings) {
            setSiteName(data.settings.siteName);
            setLogoUrl(data.settings.logoUrl);
            setSiteIconUrl(data.settings.siteIconUrl);
            setFaviconUrl(data.settings.faviconUrl);
            setContextSettings(data.settings);
          }
          setPopup({
            open: true,
            variant: 'success',
            title: `${label} Deleted`,
            message: `The ${label.toLowerCase()} has been removed from your site settings.`,
          });
        } catch (err) {
          setPopup({
            open: true,
            variant: 'error',
            title: 'Delete Failed',
            message:
              err instanceof Error
                ? err.message
                : `Could not delete ${label.toLowerCase()}.`,
          });
        } finally {
          setPopupBusy(false);
        }
      },
    });
  };

  const handleRestoreDefaults = () => {
    setPopup({
      open: true,
      variant: 'confirm',
      title: 'Restore Default Renown Branding?',
      message:
        'This will set Website Logo, Site Icon, and Favicon to the official Renown Building Designs logo.',
      confirmLabel: 'Restore Default Logo',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          setPopupBusy(true);
          await persistSettings({
            siteName: siteName.trim() || 'Renown Building Designs',
            logoUrl: DEFAULT_LOGO_PATH,
            siteIconUrl: DEFAULT_LOGO_PATH,
            faviconUrl: DEFAULT_LOGO_PATH,
          });
          setPopup({
            open: true,
            variant: 'success',
            title: 'Default Branding Restored',
            message:
              'The official Renown Building Designs logo has been restored for your Website Logo, Site Icon, and Favicon.',
          });
        } catch (err) {
          setPopup({
            open: true,
            variant: 'error',
            title: 'Restore Failed',
            message:
              err instanceof Error
                ? err.message
                : 'Unable to restore default branding.',
          });
        } finally {
          setPopupBusy(false);
        }
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#7D141B] mb-1">
            <Settings className="w-4 h-4" />
            <span>Site Settings</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Logo, Site Icon &amp; Favicon Settings
          </h1>
          <p className="text-xs text-[#7B7E9A] mt-1">
            Upload, preview, update, or delete your website logo, site icon, and
            browser favicon. All changes take effect immediately across public
            pages.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRestoreDefaults}
          disabled={loading || saving || popupBusy}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2E3148] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E0E0EC] rounded-lg transition-colors cursor-pointer shrink-0 disabled:opacity-50"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#7D141B]" />
          <span>Restore Default Renown Logo</span>
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-[#E6E6F2] p-12 text-center text-xs text-[#7B7E9A]">
          Loading site branding settings...
        </div>
      ) : (
        <form onSubmit={handleSaveAll} className="space-y-6">
          {/* Site Title & Browser Tab Preview */}
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-2">
              <label
                htmlFor="site-name-input"
                className="flex items-center gap-2 text-xs font-semibold text-[#2E3148]"
              >
                <Globe className="w-3.5 h-3.5 text-[#7D141B]" />
                <span>Website Name / Metadata Title</span>
              </label>
              <input
                id="site-name-input"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Renown Building Designs"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#7D141B]"
              />
            </div>

            {/* Live Browser Tab Preview */}
            <div className="lg:col-span-5 space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A] block">
                Browser Tab Preview
              </span>
              <div className="bg-[#EFEFF6] border border-[#DFDFEC] rounded-t-xl px-3 pt-2 pb-0">
                <div className="inline-flex items-center gap-2.5 bg-white border border-b-0 border-[#DFDFEC] rounded-t-lg px-3.5 py-2 max-w-full shadow-2xs">
                  {faviconUrl ? (
                    <img
                      src={faviconUrl}
                      alt="Favicon preview"
                      referrerPolicy="no-referrer"
                      className="w-4 h-4 object-contain shrink-0"
                    />
                  ) : (
                    <Globe className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                  )}
                  <span className="text-xs font-medium text-[#2E3148] truncate max-w-[200px]">
                    {siteName || 'Renown Building Designs'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 3 Media Asset Cards: Logo, Site Icon, Favicon */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {ASSET_CARDS.map((card) => {
              const currentUrl = getFieldValue(card.field);
              const isUploading = uploadingField === card.field;

              return (
                <div
                  key={card.field}
                  className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div>
                      <h2 className="text-sm font-bold text-[#2E3148]">
                        {card.title}
                      </h2>
                      <p className="text-xs text-[#6B6E8A] mt-1 leading-relaxed">
                        {card.subtitle}
                      </p>
                    </div>

                    {/* Live Image Preview Container */}
                    <div className="rounded-xl border border-dashed border-[#D5D7E5] bg-[#FAFAFD] min-h-[152px] flex flex-col items-center justify-center p-4 text-center relative overflow-hidden">
                      {currentUrl ? (
                        <div className="flex flex-col items-center gap-2 w-full">
                          <div className="bg-white rounded-lg border border-[#ECECF4] shadow-2xs flex items-center justify-center overflow-hidden">
                            <img
                              src={currentUrl}
                              alt={`${card.title} preview`}
                              referrerPolicy="no-referrer"
                              className={card.previewBoxClass}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-[#7B7E9A] truncate max-w-full px-2">
                            {currentUrl}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-2 text-[#8C8FA8]">
                          <ImageIcon className="w-8 h-8 mx-auto opacity-60" />
                          <p className="text-xs font-medium">
                            No {card.title.toLowerCase()} set
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Direct Image Path / URL Field */}
                    <div className="space-y-1">
                      <label
                        htmlFor={`input-${card.field}`}
                        className="text-[11px] font-semibold text-[#6B6E8A] block"
                      >
                        Image Path or URL
                      </label>
                      <input
                        id={`input-${card.field}`}
                        type="text"
                        value={currentUrl}
                        onChange={(e) =>
                          setFieldValue(card.field, e.target.value)
                        }
                        placeholder="/assets/aistudio/..."
                        className="w-full px-3 py-2 text-xs font-mono bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#7D141B]"
                      />
                      <p className="text-[11px] text-[#8C8FA8]">
                        {card.previewHint}
                      </p>
                    </div>
                  </div>

                  {/* Upload & Delete Action Row */}
                  <div className="pt-3 border-t border-[#EFEFF6] flex items-center gap-2.5">
                    <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1A1D2E] hover:bg-[#7D141B] rounded-lg transition-colors cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {isUploading
                          ? 'Uploading...'
                          : currentUrl
                            ? 'Change Image'
                            : 'Upload Image'}
                      </span>
                      <input
                        type="file"
                        accept={card.accept}
                        disabled={isUploading}
                        onChange={(e) =>
                          handleAssetUpload(card.field, card.title, e)
                        }
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={!currentUrl || popupBusy || isUploading}
                      onClick={() => requestDeleteAsset(card.field, card.title)}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save All Changes Bar */}
          <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-xs text-[#6B6E8A]">
              <Sparkles className="w-4 h-4 text-[#7D141B] shrink-0" />
              <span>
                Save any edited URL paths or website title changes to apply
                them across your live website.
              </span>
            </div>

            <button
              type="submit"
              disabled={saving || uploadingField !== null}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white bg-[#7D141B] hover:bg-[#5E0F14] rounded-lg transition-colors shadow-xs cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Action Message Popup Dialog */}
      <AdminPopupModal
        popup={popup}
        busy={popupBusy}
        onClose={() => setPopup((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
