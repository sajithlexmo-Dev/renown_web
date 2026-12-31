import nodemailer from 'nodemailer';
import type { ContactEnquiry, EnquirySettings } from '@/lib/contactDb';
import { renderGreetingTemplate } from '@/lib/contactDb';

export type EmailProvider = 'brevo' | 'smtp' | 'resend' | 'none';

export interface EmailDeliveryResult {
  provider: EmailProvider;
  adminEmailSent: boolean;
  greetingEmailSent: boolean;
  error?: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeHeaderLine(raw: string): string {
  return raw.replace(/[\r\n]+/g, ' ').trim();
}

export function getEmailTransportStatus(): {
  configured: boolean;
  provider: EmailProvider;
} {
  if (process.env.BREVO_API_KEY?.trim()) {
    return { configured: true, provider: 'brevo' };
  }
  const hasSmtp = Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
  if (hasSmtp) {
    return { configured: true, provider: 'smtp' };
  }
  if (process.env.RESEND_API_KEY?.trim()) {
    return { configured: true, provider: 'resend' };
  }
  return { configured: false, provider: 'none' };
}

function buildAdminNotificationHtml(enquiry: ContactEnquiry): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #171C22; max-width: 640px; margin: 0 auto; border: 1px solid #E5E3DC; border-radius: 12px; overflow: hidden;">
      <div style="background: #14181F; color: #FFFFFF; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #C89D5C; font-weight: 700;">Renown Building Designs</p>
        <h2 style="margin: 6px 0 0; font-size: 20px;">New Website Enquiry Received</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF; font-size: 14px; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 6px 0; color: #6B7280; width: 150px;"><strong>Full Name:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.fullName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Email Address:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.email)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Phone Number:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.phone)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Project Type:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.projectType)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Site Location:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.siteLocation)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Budget Range:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.budgetRange)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B7280;"><strong>Project Stage:</strong></td><td style="padding: 6px 0;">${escapeHtml(enquiry.projectStage)}</td></tr>
        </table>
        <div style="margin-top: 16px; padding: 14px; background: #FAF9F5; border: 1px solid #EAE8E1; border-radius: 8px;">
          <p style="margin: 0 0 6px; font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #8B6338; font-weight: 700;">Client Message</p>
          <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(enquiry.message || 'No additional notes provided.')}</p>
        </div>
      </div>
    </div>
  `;
}

function buildClientGreetingHtml(
  renderedSubject: string,
  renderedBody: string
): string {
  return `
    <div style="font-family: Arial, Helvetica, sans-serif; color: #171C22; max-width: 640px; margin: 0 auto; border: 1px solid #E5E3DC; border-radius: 12px; overflow: hidden;">
      <div style="background: #14181F; color: #FFFFFF; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; text-transform: uppercase; letter-spacing: 0.14em; color: #C89D5C; font-weight: 700;">Renown Building Designs</p>
        <h2 style="margin: 6px 0 0; font-size: 20px;">${escapeHtml(renderedSubject)}</h2>
      </div>
      <div style="padding: 24px; background: #FFFFFF; font-size: 14px; line-height: 1.7; color: #374151;">
        <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(renderedBody)}</p>
      </div>
      <div style="padding: 14px 24px; background: #FAF9F5; border-top: 1px solid #EAE8E1; font-size: 12px; color: #6B7280;">
        Renown Building Designs · 7 Tait St, Renown Park SA 5008 · (08) 8340 3217
      </div>
    </div>
  `;
}

async function sendViaBrevo(params: {
  senderEmail: string;
  senderName: string;
  toEmail: string;
  toName?: string;
  replyToEmail?: string;
  replyToName?: string;
  subject: string;
  textContent: string;
  htmlContent: string;
}): Promise<boolean> {
  const apiKey = process.env.BREVO_API_KEY?.trim();
  if (!apiKey) return false;

  const payload: Record<string, unknown> = {
    sender: {
      name: sanitizeHeaderLine(params.senderName || 'Renown Building Designs'),
      email: sanitizeHeaderLine(params.senderEmail),
    },
    to: [
      {
        email: sanitizeHeaderLine(params.toEmail),
        ...(params.toName ? { name: sanitizeHeaderLine(params.toName) } : {}),
      },
    ],
    subject: sanitizeHeaderLine(params.subject),
    htmlContent: params.htmlContent,
    textContent: params.textContent,
  };

  if (params.replyToEmail) {
    payload.replyTo = {
      email: sanitizeHeaderLine(params.replyToEmail),
      ...(params.replyToName
        ? { name: sanitizeHeaderLine(params.replyToName) }
        : {}),
    };
  }

  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'api-key': apiKey,
      'content-type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    console.error('Brevo API send failed:', res.status, errText);
    return false;
  }

  return true;
}

async function sendViaResend(params: {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return false;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: params.from,
      to: [params.to],
      reply_to: params.replyTo,
      subject: params.subject,
      text: params.text,
      html: params.html,
    }),
  });

  return res.ok;
}

export async function sendEnquiryEmails(
  enquiry: ContactEnquiry,
  settings: EnquirySettings
): Promise<EmailDeliveryResult> {
  const transport = getEmailTransportStatus();
  if (!transport.configured) {
    return {
      provider: 'none',
      adminEmailSent: false,
      greetingEmailSent: false,
    };
  }

  const adminSubject = sanitizeHeaderLine(
    `New Enquiry: ${enquiry.fullName} — ${enquiry.projectType}`
  );
  const adminText = [
    'New Website Enquiry Received',
    `Full Name: ${enquiry.fullName}`,
    `Email: ${enquiry.email}`,
    `Phone: ${enquiry.phone}`,
    `Project Type: ${enquiry.projectType}`,
    `Site Location: ${enquiry.siteLocation}`,
    `Budget Range: ${enquiry.budgetRange}`,
    `Project Stage: ${enquiry.projectStage}`,
    '',
    'Message:',
    enquiry.message || 'No additional notes provided.',
  ].join('\n');
  const adminHtml = buildAdminNotificationHtml(enquiry);

  const renderedGreetingSubject = sanitizeHeaderLine(
    renderGreetingTemplate(settings.greetingSubject, enquiry)
  );
  const renderedGreetingBody = renderGreetingTemplate(
    settings.greetingMessage,
    enquiry
  );
  const greetingHtml = buildClientGreetingHtml(
    renderedGreetingSubject,
    renderedGreetingBody
  );

  const brevoSenderEmail =
    process.env.BREVO_SENDER_EMAIL?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    settings.adminNotificationEmail.trim() ||
    'info@renownbuildingdesigns.com.au';
  const brevoSenderName =
    process.env.BREVO_SENDER_NAME?.trim() || 'Renown Building Designs';

  const defaultFrom =
    process.env.SMTP_FROM?.trim() ||
    process.env.BREVO_SENDER_EMAIL?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'Renown Building Designs <info@renownbuildingdesigns.com.au>';

  try {
    if (transport.provider === 'brevo') {
      const adminEmailSent = settings.adminNotificationEmail.trim()
        ? await sendViaBrevo({
            senderEmail: brevoSenderEmail,
            senderName: brevoSenderName,
            toEmail: settings.adminNotificationEmail.trim(),
            toName: 'Renown Admin',
            replyToEmail: enquiry.email,
            replyToName: enquiry.fullName,
            subject: adminSubject,
            textContent: adminText,
            htmlContent: adminHtml,
          })
        : false;

      const greetingEmailSent =
        settings.autoReplyEnabled && enquiry.email.trim()
          ? await sendViaBrevo({
              senderEmail: brevoSenderEmail,
              senderName: brevoSenderName,
              toEmail: enquiry.email,
              toName: enquiry.fullName,
              replyToEmail: settings.adminNotificationEmail.trim() || brevoSenderEmail,
              replyToName: brevoSenderName,
              subject: renderedGreetingSubject,
              textContent: renderedGreetingBody,
              htmlContent: greetingHtml,
            })
          : false;

      return {
        provider: 'brevo',
        adminEmailSent,
        greetingEmailSent,
      };
    }

    if (transport.provider === 'smtp') {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST?.trim(),
        port: Number(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER?.trim(),
          pass: process.env.SMTP_PASS?.trim(),
        },
      });

      let adminEmailSent = false;
      let greetingEmailSent = false;

      if (settings.adminNotificationEmail.trim()) {
        await transporter.sendMail({
          from: defaultFrom,
          to: sanitizeHeaderLine(settings.adminNotificationEmail),
          replyTo: sanitizeHeaderLine(enquiry.email),
          subject: adminSubject,
          text: adminText,
          html: adminHtml,
        });
        adminEmailSent = true;
      }

      if (settings.autoReplyEnabled && enquiry.email.trim()) {
        await transporter.sendMail({
          from: defaultFrom,
          to: sanitizeHeaderLine(enquiry.email),
          replyTo: sanitizeHeaderLine(
            settings.adminNotificationEmail || defaultFrom
          ),
          subject: renderedGreetingSubject,
          text: renderedGreetingBody,
          html: greetingHtml,
        });
        greetingEmailSent = true;
      }

      return {
        provider: 'smtp',
        adminEmailSent,
        greetingEmailSent,
      };
    }

    const adminEmailSent = settings.adminNotificationEmail.trim()
      ? await sendViaResend({
          from: defaultFrom,
          to: sanitizeHeaderLine(settings.adminNotificationEmail),
          replyTo: sanitizeHeaderLine(enquiry.email),
          subject: adminSubject,
          text: adminText,
          html: adminHtml,
        })
      : false;

    const greetingEmailSent =
      settings.autoReplyEnabled && enquiry.email.trim()
        ? await sendViaResend({
            from: defaultFrom,
            to: sanitizeHeaderLine(enquiry.email),
            replyTo: sanitizeHeaderLine(settings.adminNotificationEmail),
            subject: renderedGreetingSubject,
            text: renderedGreetingBody,
            html: greetingHtml,
          })
        : false;

    return {
      provider: 'resend',
      adminEmailSent,
      greetingEmailSent,
    };
  } catch (error) {
    console.error('Enquiry email dispatch error:', error);
    return {
      provider: transport.provider,
      adminEmailSent: false,
      greetingEmailSent: false,
      error: error instanceof Error ? error.message : 'Email dispatch failed',
    };
  }
}
