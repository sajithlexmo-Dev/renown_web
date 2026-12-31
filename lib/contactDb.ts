import fs from 'fs/promises';
import path from 'path';
import { getSupabaseServer, reportSupabaseFallback } from '@/lib/supabaseServer';

export interface ContactEnquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  projectType: string;
  siteLocation: string;
  budgetRange: string;
  projectStage: string;
  message: string;
  createdAt: string;
}

export interface EnquirySettings {
  adminNotificationEmail: string;
  autoReplyEnabled: boolean;
  greetingSubject: string;
  greetingMessage: string;
  updatedAt: string;
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DB_DIR, 'contact-enquiries.json');
const SETTINGS_PATH = path.join(DB_DIR, 'enquiry-settings.json');
const SETTINGS_ROW_ID = 'default-enquiry-settings';

export const DEFAULT_ENQUIRY_SETTINGS: EnquirySettings = {
  adminNotificationEmail: 'info@renownbuildingdesigns.com.au',
  autoReplyEnabled: true,
  greetingSubject: 'Thank you for contacting Renown Building Designs',
  greetingMessage:
    'Hi {name},\n\nThank you for reaching out to Renown Building Designs regarding your {projectType} enquiry in {siteLocation}. Our South Australian design team has received your project details and will review them promptly.\n\nWe aim to respond to every enquiry within one business day to arrange your complimentary initial consultation.\n\nWarm regards,\nRenown Building Designs\n(08) 8340 3217 | 7 Tait St, Renown Park SA 5008',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export function renderGreetingTemplate(
  template: string,
  enquiry: Pick<ContactEnquiry, 'fullName' | 'projectType' | 'siteLocation'>
): string {
  return template
    .replace(/\{name\}/gi, enquiry.fullName || 'there')
    .replace(/\{projectType\}/gi, () =>
      !enquiry.projectType || enquiry.projectType === 'Other'
        ? 'building design'
        : enquiry.projectType
    )
    .replace(/\{siteLocation\}/gi, enquiry.siteLocation || 'South Australia');
}

async function readLocalEnquiries(): Promise<ContactEnquiry[]> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ContactEnquiry[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalEnquiries(list: ContactEnquiry[]): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(list, null, 2), 'utf-8');
  await fs.rename(tempPath, DB_PATH);
}

async function readLocalSettings(): Promise<EnquirySettings> {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(SETTINGS_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<EnquirySettings>;
    return {
      adminNotificationEmail:
        typeof parsed.adminNotificationEmail === 'string' &&
        parsed.adminNotificationEmail.trim()
          ? parsed.adminNotificationEmail.trim()
          : DEFAULT_ENQUIRY_SETTINGS.adminNotificationEmail,
      autoReplyEnabled:
        typeof parsed.autoReplyEnabled === 'boolean'
          ? parsed.autoReplyEnabled
          : DEFAULT_ENQUIRY_SETTINGS.autoReplyEnabled,
      greetingSubject:
        typeof parsed.greetingSubject === 'string' &&
        parsed.greetingSubject.trim()
          ? parsed.greetingSubject.trim()
          : DEFAULT_ENQUIRY_SETTINGS.greetingSubject,
      greetingMessage:
        typeof parsed.greetingMessage === 'string' &&
        parsed.greetingMessage.trim()
          ? parsed.greetingMessage.trim()
          : DEFAULT_ENQUIRY_SETTINGS.greetingMessage,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : DEFAULT_ENQUIRY_SETTINGS.updatedAt,
    };
  } catch {
    return { ...DEFAULT_ENQUIRY_SETTINGS };
  }
}

async function writeLocalSettings(settings: EnquirySettings): Promise<void> {
  await fs.mkdir(DB_DIR, { recursive: true });
  const tempPath = `${SETTINGS_PATH}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(settings, null, 2), 'utf-8');
  await fs.rename(tempPath, SETTINGS_PATH);
}

export async function readEnquirySettings(): Promise<EnquirySettings> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('enquiry_settings')
      .select('*')
      .eq('id', SETTINGS_ROW_ID)
      .maybeSingle();

    if (!error && data) {
      return {
        adminNotificationEmail: String(
          data.admin_notification_email ||
            DEFAULT_ENQUIRY_SETTINGS.adminNotificationEmail
        ),
        autoReplyEnabled: Boolean(data.auto_reply_enabled),
        greetingSubject: String(
          data.greeting_subject || DEFAULT_ENQUIRY_SETTINGS.greetingSubject
        ),
        greetingMessage: String(
          data.greeting_message || DEFAULT_ENQUIRY_SETTINGS.greetingMessage
        ),
        updatedAt: String(
          data.updated_at || DEFAULT_ENQUIRY_SETTINGS.updatedAt
        ),
      };
    }

    if (error) {
      reportSupabaseFallback('readEnquirySettings', error.message);
    }
  }

  return readLocalSettings();
}

export async function saveEnquirySettings(
  next: Omit<EnquirySettings, 'updatedAt'>
): Promise<EnquirySettings> {
  const settings: EnquirySettings = {
    adminNotificationEmail: next.adminNotificationEmail.trim(),
    autoReplyEnabled: Boolean(next.autoReplyEnabled),
    greetingSubject: next.greetingSubject.trim(),
    greetingMessage: next.greetingMessage.trim(),
    updatedAt: new Date().toISOString(),
  };

  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('enquiry_settings').upsert({
      id: SETTINGS_ROW_ID,
      admin_notification_email: settings.adminNotificationEmail,
      auto_reply_enabled: settings.autoReplyEnabled,
      greeting_subject: settings.greetingSubject,
      greeting_message: settings.greetingMessage,
      updated_at: settings.updatedAt,
    });

    if (!error) {
      return settings;
    }
    reportSupabaseFallback('saveEnquirySettings', error.message);
  }

  await writeLocalSettings(settings);
  return settings;
}

export async function readContactEnquiries(): Promise<ContactEnquiry[]> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { data, error } = await supabase
      .from('contact_enquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((row) => ({
        id: String(row.id),
        fullName: String(row.full_name),
        email: String(row.email),
        phone: String(row.phone),
        projectType: String(row.project_type),
        siteLocation: String(row.site_location),
        budgetRange: String(row.budget_range),
        projectStage: String(row.project_stage),
        message: String(row.message || ''),
        createdAt: String(row.created_at),
      }));
    }
    if (error) {
      reportSupabaseFallback('readContactEnquiries', error.message);
    }
  }

  return readLocalEnquiries();
}

export async function saveContactEnquiry(
  enquiry: ContactEnquiry
): Promise<void> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase.from('contact_enquiries').insert({
      id: enquiry.id,
      full_name: enquiry.fullName,
      email: enquiry.email,
      phone: enquiry.phone,
      project_type: enquiry.projectType,
      site_location: enquiry.siteLocation,
      budget_range: enquiry.budgetRange,
      project_stage: enquiry.projectStage,
      message: enquiry.message,
      created_at: enquiry.createdAt,
    });
    if (!error) return;
    reportSupabaseFallback('contact_enquiries', error.message);
  }

  const list = await readLocalEnquiries();
  list.unshift(enquiry);
  await writeLocalEnquiries(list);
}

export async function deleteContactEnquiry(id: string): Promise<boolean> {
  const supabase = getSupabaseServer();
  if (supabase) {
    const { error } = await supabase
      .from('contact_enquiries')
      .delete()
      .eq('id', id);
    if (!error) return true;
    reportSupabaseFallback('deleteContactEnquiry', error.message);
  }

  const list = await readLocalEnquiries();
  const next = list.filter((item) => item.id !== id);
  if (next.length === list.length) return false;
  await writeLocalEnquiries(next);
  return true;
}
