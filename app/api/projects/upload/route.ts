import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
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
    const auth = await requireAdminAuth(req, 'projects');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for Projects.' },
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
    const rawFiles = [
      ...formData.getAll('images'),
      ...formData.getAll('image'),
    ].filter((entry): entry is File => entry instanceof File);

    if (rawFiles.length === 0) {
      return NextResponse.json(
        { error: 'Please select at least one image file to upload.' },
        { status: 400 }
      );
    }

    if (rawFiles.length > 15) {
      return NextResponse.json(
        { error: 'You can upload up to 15 images per batch.' },
        { status: 400 }
      );
    }

    const uploadDir = path.resolve(process.cwd(), 'public', 'uploads', 'projects');
    const validatedFiles: Array<{
      buffer: Buffer;
      filename: string;
    }> = [];

    for (const file of rawFiles) {
      const validated = await validateImageUploadFile(file, {
        maxBytes: 6 * 1024 * 1024,
      });
      if (!validated.ok) {
        await logSuspiciousActivity('Rejected project upload', file.name);
        return NextResponse.json(
          { error: `${file.name}: ${validated.error}` },
          { status: 400 }
        );
      }

      const unique = crypto.randomBytes(3).toString('hex');
      const filename = `${Date.now()}-${unique}-${validated.safeBaseName}${validated.canonicalExt}`;
      validatedFiles.push({ buffer: validated.buffer, filename });
    }

    const imageUrls: string[] = [];
    for (const entry of validatedFiles) {
      const savedPath = await writeConfinedUpload(
        uploadDir,
        entry.filename,
        entry.buffer
      );
      if (!savedPath) {
        return NextResponse.json(
          { error: 'Invalid upload path.' },
          { status: 400 }
        );
      }
      imageUrls.push(`/uploads/projects/${entry.filename}`);
    }

    return NextResponse.json(
      { imageUrls, imageUrl: imageUrls[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error('Project upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload project images.' },
      { status: 500 }
    );
  }
}
