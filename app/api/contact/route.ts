import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  saveContactEnquiry,
  readContactEnquiries,
  deleteContactEnquiry,
  readEnquirySettings,
  renderGreetingTemplate,
} from '@/lib/contactDb';
import { formatProjectAnswers } from '@/lib/projectQuestions';
import { sendEnquiryEmails } from '@/lib/emailMailer';
import { requireAdminAuth, logSuspiciousActivity } from '@/lib/authDb';
import { checkRateLimit, RATE_LIMITS } from '@/lib/rateLimit';
import {
  getClientIp,
  isSameOriginOrCustomHeader,
  isValidEmail,
  isValidPhone,
  sanitizeSingleLineText,
  sanitizeTextInput,
} from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'enquiries');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for Enquiries.' },
        { status: 403 }
      );
    }

    const enquiries = await readContactEnquiries();
    return NextResponse.json({ enquiries });
  } catch (error) {
    console.error('Failed to read contact enquiries:', error);
    return NextResponse.json(
      { error: 'Failed to load enquiries.' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!isSameOriginOrCustomHeader(req)) {
      await logSuspiciousActivity('Cross-site contact submit blocked', getClientIp(req));
      return NextResponse.json(
        { error: 'Invalid request origin.' },
        { status: 403 }
      );
    }

    const ip = getClientIp(req);
    const limit = checkRateLimit(
      `contact:${ip}`,
      RATE_LIMITS.contact.maxRequests,
      RATE_LIMITS.contact.windowMs
    );
    if (!limit.allowed) {
      await logSuspiciousActivity('Contact form rate limit', ip);
      return NextResponse.json(
        {
          error:
            'Too many enquiry submissions from your connection. Please wait a few minutes and try again.',
        },
        {
          status: 429,
          headers: { 'Retry-After': String(limit.retryAfterSeconds) },
        }
      );
    }

    const body = await req.json();
    const fullName = sanitizeSingleLineText(body.fullName, 120);
    const email = sanitizeSingleLineText(body.email, 160);
    const phone = sanitizeSingleLineText(body.phone, 40);
    const projectType = sanitizeSingleLineText(body.projectType, 100);
    const siteLocation = sanitizeSingleLineText(body.siteLocation, 160);
    const budgetRange = sanitizeSingleLineText(body.budgetRange, 80);
    const projectStage = sanitizeSingleLineText(body.projectStage, 100);
    const clientMessage = sanitizeTextInput(body.message, 2000);
    const projectDetails = formatProjectAnswers(
      projectType,
      body.projectAnswers,
      sanitizeSingleLineText
    );
    // Stored inside the message so answers reach the admin panel and emails
    // without needing a database change.
    const message = projectDetails
      ? `Project details\n${projectDetails}\n\nMessage\n${clientMessage || 'None provided.'}`
      : clientMessage;

    if (fullName.length < 2 || !email || !phone || siteLocation.length < 2) {
      return NextResponse.json(
        { error: 'Full name, email, phone, and site location are required.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: 'Please provide a valid contact phone number.' },
        { status: 400 }
      );
    }

    const enquiry = {
      id: `enq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      fullName,
      email,
      phone,
      projectType: projectType || 'General Enquiry',
      siteLocation,
      budgetRange: budgetRange || 'Not specified',
      projectStage: projectStage || 'Just exploring ideas',
      message,
      createdAt: new Date().toISOString(),
    };

    await saveContactEnquiry(enquiry);

    const settings = await readEnquirySettings();
    const emailDelivery = await sendEnquiryEmails(enquiry, settings);

    const greetingSubject = renderGreetingTemplate(
      settings.greetingSubject,
      enquiry
    );
    const greetingMessage = settings.autoReplyEnabled
      ? renderGreetingTemplate(settings.greetingMessage, enquiry)
      : '';

    return NextResponse.json(
      {
        saved: true,
        id: enquiry.id,
        greetingSubject,
        greetingMessage,
        autoReplyEnabled: settings.autoReplyEnabled,
        emailDelivery: {
          provider: emailDelivery.provider,
          adminEmailSent: emailDelivery.adminEmailSent,
          greetingEmailSent: emailDelivery.greetingEmailSent,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Failed to save contact enquiry:', error);
    return NextResponse.json(
      { error: 'Failed to submit enquiry.' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'enquiries');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json(
        { error: 'Access denied for Enquiries.' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id')?.trim();
    if (!id) {
      return NextResponse.json(
        { error: 'Enquiry ID is required.' },
        { status: 400 }
      );
    }

    await deleteContactEnquiry(id);
    const enquiries = await readContactEnquiries();
    return NextResponse.json({ deleted: true, enquiries });
  } catch (error) {
    console.error('Failed to delete contact enquiry:', error);
    return NextResponse.json(
      { error: 'Failed to delete enquiry.' },
      { status: 500 }
    );
  }
}
