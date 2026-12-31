import fs from 'fs/promises';
import path from 'path';

export interface ValidatedUploadResult {
  ok: true;
  buffer: Buffer;
  canonicalExt: '.jpg' | '.png' | '.webp' | '.avif' | '.ico';
  safeBaseName: string;
}

export interface RejectedUploadResult {
  ok: false;
  error: string;
}

const STANDARD_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const ICO_MIMES = new Set([
  'image/x-icon',
  'image/vnd.microsoft.icon',
  'image/ico',
]);

function detectImageFormat(
  buf: Buffer,
  allowIco: boolean
): '.jpg' | '.png' | '.webp' | '.avif' | '.ico' | null {
  if (buf.length < 12) {
    // ICO files can occasionally be small headers (>= 6 bytes)
    if (
      allowIco &&
      buf.length >= 6 &&
      buf[0] === 0x00 &&
      buf[1] === 0x00 &&
      (buf[2] === 0x01 || buf[2] === 0x02) &&
      buf[3] === 0x00
    ) {
      return '.ico';
    }
    return null;
  }

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }

  // AVIF: ....ftypavif / ....ftypavis / ....ftypmif1
  if (buf.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buf.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1' || brand === 'msf1') {
      return '.avif';
    }
  }

  // ICO / CUR: 00 00 01 00 or 00 00 02 00
  if (
    allowIco &&
    buf[0] === 0x00 &&
    buf[1] === 0x00 &&
    (buf[2] === 0x01 || buf[2] === 0x02) &&
    buf[3] === 0x00
  ) {
    return '.ico';
  }

  return null;
}

export async function validateImageUploadFile(
  file: File,
  options: { maxBytes: number; allowIco?: boolean }
): Promise<ValidatedUploadResult | RejectedUploadResult> {
  const allowIco = Boolean(options.allowIco);

  if (file.size <= 0) {
    return { ok: false, error: 'Uploaded file is empty.' };
  }

  if (file.size > options.maxBytes) {
    const mb = Math.round(options.maxBytes / (1024 * 1024));
    return { ok: false, error: `Image size must be under ${mb} MB.` };
  }

  const normalizedMime = file.type.trim().toLowerCase();
  const isAllowedMime =
    STANDARD_IMAGE_MIMES.has(normalizedMime) ||
    (allowIco && ICO_MIMES.has(normalizedMime));

  if (!isAllowedMime) {
    return {
      ok: false,
      error: allowIco
        ? 'Supported formats: PNG, JPG, WebP, AVIF, or ICO.'
        : 'Only JPG, PNG, WebP, or AVIF images are supported.',
    };
  }

  const rawExt = path.extname(file.name).toLowerCase();
  const allowedExts = new Set(
    allowIco
      ? ['.jpg', '.jpeg', '.png', '.webp', '.avif', '.ico']
      : ['.jpg', '.jpeg', '.png', '.webp', '.avif']
  );
  if (rawExt && !allowedExts.has(rawExt)) {
    return {
      ok: false,
      error: 'Unsupported file extension.',
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const detectedExt = detectImageFormat(buffer, allowIco);
  if (!detectedExt) {
    return {
      ok: false,
      error: 'File content does not match a valid supported image format.',
    };
  }

  // Ensure MIME family agrees with binary magic bytes
  if (
    (detectedExt === '.jpg' &&
      normalizedMime !== 'image/jpeg' &&
      normalizedMime !== 'image/jpg') ||
    (detectedExt === '.png' && normalizedMime !== 'image/png') ||
    (detectedExt === '.webp' && normalizedMime !== 'image/webp') ||
    (detectedExt === '.avif' && normalizedMime !== 'image/avif') ||
    (detectedExt === '.ico' && !ICO_MIMES.has(normalizedMime))
  ) {
    return {
      ok: false,
      error: 'Image file header does not match declared file type.',
    };
  }

  const baseNameRaw = path
    .basename(file.name, rawExt)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);

  return {
    ok: true,
    buffer,
    canonicalExt: detectedExt,
    safeBaseName: baseNameRaw || 'image',
  };
}

export async function writeConfinedUpload(
  uploadDir: string,
  filename: string,
  buffer: Buffer
): Promise<string | null> {
  const resolvedDir = path.resolve(uploadDir);
  await fs.mkdir(resolvedDir, { recursive: true });
  const targetPath = path.resolve(resolvedDir, filename);
  if (!targetPath.startsWith(resolvedDir + path.sep)) {
    return null;
  }
  await fs.writeFile(targetPath, buffer);
  return targetPath;
}
