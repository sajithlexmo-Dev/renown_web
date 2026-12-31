import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { requireAdminAuth } from '@/lib/authDb';
import { isSafeMediaUrl, sanitizeSingleLineText } from '@/lib/security';
import {
  readSiteSettings,
  saveSiteSettings,
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
} from '@/lib/siteSettingsDb';

export const dynamic = 'force-dynamic';

async function cleanupUploadedFileIfUnused(
  removedUrl: string,
  remainingSettings: SiteSettings
) {
  if (!removedUrl.startsWith('/uploads/')) return;
  const stillReferenced =
    remainingSettings.logoUrl === removedUrl ||
    remainingSettings.siteIconUrl === removedUrl ||
    remainingSettings.faviconUrl === removedUrl;
  if (stillReferenced) return;

  try {
    const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
    const filename = removedUrl.replace(/^\/uploads\//, '');
    const targetPath = path.resolve(uploadDir, filename);
    if (targetPath.startsWith(uploadDir + path.sep)) {
      await fs.unlink(targetPath);
    }
  } catch {
    // Ignore if file already missing
  }
}

export async function GET() {
  try {
    const settings = await readSiteSettings();
    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Failed to read site settings:', error);
    return NextResponse.json(
      { error: 'Failed to load site settings.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'settings');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Settings.' }, { status: 403 });
    }

    const body = await req.json();
    const current = await readSiteSettings();

    const parsedSiteName =
      typeof body.siteName === 'string'
        ? sanitizeSingleLineText(body.siteName, 120)
        : '';
    const siteName =
      parsedSiteName || current.siteName || DEFAULT_SITE_SETTINGS.siteName;

    const logoUrl =
      typeof body.logoUrl === 'string' ? body.logoUrl.trim() : current.logoUrl;
    const siteIconUrl =
      typeof body.siteIconUrl === 'string'
        ? body.siteIconUrl.trim()
        : current.siteIconUrl;
    const faviconUrl =
      typeof body.faviconUrl === 'string'
        ? body.faviconUrl.trim()
        : current.faviconUrl;

    if (
      !isSafeMediaUrl(logoUrl, true) ||
      !isSafeMediaUrl(siteIconUrl, true) ||
      !isSafeMediaUrl(faviconUrl, true)
    ) {
      return NextResponse.json(
        { error: 'Please provide valid image paths or URLs.' },
        { status: 400 }
      );
    }

    const settings = await saveSiteSettings({
      siteName,
      logoUrl,
      siteIconUrl,
      faviconUrl,
    });

    return NextResponse.json({ saved: true, settings });
  } catch (error) {
    console.error('Failed to update site settings:', error);
    return NextResponse.json(
      { error: 'Failed to save site settings.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'settings');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Settings.' }, { status: 403 });
    }

    const fieldParam = req.nextUrl.searchParams.get('field');
    let field = fieldParam;
    if (!field) {
      try {
        const body = await req.json();
        field = body?.field || null;
      } catch {
        field = null;
      }
    }

    if (
      field !== 'logoUrl' &&
      field !== 'siteIconUrl' &&
      field !== 'faviconUrl' &&
      field !== 'all'
    ) {
      return NextResponse.json(
        { error: 'Specify field=logoUrl, siteIconUrl, faviconUrl, or all.' },
        { status: 400 }
      );
    }

    const current = await readSiteSettings();
    const removedUrls: string[] = [];

    const nextPayload = {
      siteName: current.siteName,
      logoUrl: current.logoUrl,
      siteIconUrl: current.siteIconUrl,
      faviconUrl: current.faviconUrl,
    };

    if (field === 'logoUrl' || field === 'all') {
      if (current.logoUrl) removedUrls.push(current.logoUrl);
      nextPayload.logoUrl = '';
    }
    if (field === 'siteIconUrl' || field === 'all') {
      if (current.siteIconUrl) removedUrls.push(current.siteIconUrl);
      nextPayload.siteIconUrl = '';
    }
    if (field === 'faviconUrl' || field === 'all') {
      if (current.faviconUrl) removedUrls.push(current.faviconUrl);
      nextPayload.faviconUrl = '';
    }

    const settings = await saveSiteSettings(nextPayload);

    await Promise.all(
      removedUrls.map((url) => cleanupUploadedFileIfUnused(url, settings))
    );

    return NextResponse.json({ deleted: true, field, settings });
  } catch (error) {
    console.error('Failed to delete site asset:', error);
    return NextResponse.json(
      { error: 'Failed to delete site asset.' },
      { status: 500 }
    );
  }
}
