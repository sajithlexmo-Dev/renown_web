import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { requireAdminAuth, logSuspiciousActivity } from '@/lib/authDb';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import { getClientIp } from '@/lib/security';
import {
  validateImageUploadFile,
  writeConfinedUpload,
} from '@/lib/uploadSecurity';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'settings');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for Settings.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `upload:${ip}`,
      RATE_LIMITS.upload.maxRequests,
      RATE_LIMITS.upload.windowMs
    );
    if (!limit.allowed) {
      await logSuspiciousActivity('Upload rate limit exceeded', ip);
      return NextResponse.json(
        { error: 'Too many upload requests. Please try again shortly.' },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const formData = await req.formData();
    const file = formData.get('image');
    const kind =
      String(formData.get('kind') || 'brand')
        .replace(/[^a-z0-9_-]/gi, '')
        .slice(0, 24) || 'brand';

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Please select an image file to upload.' },
        { status: 400 }
      );
    }

    const validated = await validateImageUploadFile(file, {
      maxBytes: 4 * 1024 * 1024,
      allowIco: true,
    });
    if (!validated.ok) {
      await logSuspiciousActivity('Rejected brand asset upload', file.name);
      return NextResponse.json({ error: validated.error }, { status: 400 });
    }

    const uploadDir = path.resolve(process.cwd(), 'public', 'uploads');
    const filename = `${Date.now()}-${kind}-${validated.safeBaseName}${validated.canonicalExt}`;
    const savedPath = await writeConfinedUpload(
      uploadDir,
      filename,
      validated.buffer
    );
    if (!savedPath) {
      return NextResponse.json({ error: 'Invalid upload path.' }, { status: 400 });
    }

    return NextResponse.json(
      { imageUrl: `/uploads/${filename}` },
      { status: 201 }
    );
  } catch (error) {
    console.error('Brand asset upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload image.' },
      { status: 500 }
    );
  }
}
