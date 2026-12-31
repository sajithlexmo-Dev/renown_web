import { NextRequest, NextResponse } from 'next/server';
import { requireAdminAuth } from '@/lib/authDb';
import {
  readEnquirySettings,
  saveEnquirySettings,
} from '@/lib/contactDb';
import { getEmailTransportStatus } from '@/lib/emailMailer';
import {
  isValidEmail,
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
      return NextResponse.json({ error: 'Access denied for Enquiries.' }, { status: 403 });
    }

    const settings = await readEnquirySettings();
    const transport = getEmailTransportStatus();
    return NextResponse.json({ settings, transport });
  } catch (error) {
    console.error('Failed to read enquiry settings:', error);
    return NextResponse.json(
      { error: 'Failed to load enquiry settings.' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const auth = await requireAdminAuth(req, 'enquiries');
    if (!auth.authenticated) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (!auth.authorized) {
      return NextResponse.json({ error: 'Access denied for Enquiries.' }, { status: 403 });
    }

    const body = await req.json();
    const adminNotificationEmail = sanitizeSingleLineText(
      body.adminNotificationEmail,
      160
    );
    const autoReplyEnabled = Boolean(body.autoReplyEnabled);
    const greetingSubject = sanitizeSingleLineText(body.greetingSubject, 200);
    const greetingMessage = sanitizeTextInput(body.greetingMessage, 4000);

    if (!isValidEmail(adminNotificationEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid admin notification email address.' },
        { status: 400 }
      );
    }

    if (!greetingSubject || !greetingMessage) {
      return NextResponse.json(
        { error: 'Greeting subject and greeting message are required.' },
        { status: 400 }
      );
    }

    const settings = await saveEnquirySettings({
      adminNotificationEmail,
      autoReplyEnabled,
      greetingSubject,
      greetingMessage,
    });
    const transport = getEmailTransportStatus();

    return NextResponse.json({ saved: true, settings, transport });
  } catch (error) {
    console.error('Failed to save enquiry settings:', error);
    return NextResponse.json(
      { error: 'Failed to update enquiry settings.' },
      { status: 500 }
    );
  }
}
