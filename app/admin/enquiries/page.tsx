'use client';

import { useState, useEffect } from 'react';
import {
  Inbox,
  Mail,
  Phone,
  MapPin,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Send,
  Save,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';
import type { ContactEnquiry, EnquirySettings } from '@/lib/contactDb';

const PLACEHOLDER_TOKENS = [
  { token: '{name}', label: 'Client Name' },
  { token: '{projectType}', label: 'Project Type' },
  { token: '{siteLocation}', label: 'Site Location' },
];

export default function AdminEnquiriesPage() {
  const { authHeaders } = useAuth();
  const { searchQuery } = useAdminSearch();
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Email & Auto-Greeting Settings
  const [adminNotificationEmail, setAdminNotificationEmail] = useState(
    'info@renownbuildingdesigns.com.au'
  );
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [greetingSubject, setGreetingSubject] = useState(
    'Thank you for contacting Renown Building Designs'
  );
  const [greetingMessage, setGreetingMessage] = useState('');
  const [transportProvider, setTransportProvider] = useState<
    'brevo' | 'smtp' | 'resend' | 'none'
  >('none');
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [enqRes, setRes] = await Promise.all([
          fetch('/api/contact', {
            cache: 'no-store',
            credentials: 'include',
            headers: authHeaders(),
          }),
          fetch('/api/contact/settings', {
            cache: 'no-store',
            credentials: 'include',
            headers: authHeaders(),
          }),
        ]);

        if (!enqRes.ok) throw new Error('Unable to load enquiries');
        const enqData = await enqRes.json();

        if (active) {
          setEnquiries(
            Array.isArray(enqData.enquiries) ? enqData.enquiries : []
          );
        }

        if (setRes.ok && active) {
          const setData = (await setRes.json()) as {
            settings?: EnquirySettings;
            transport?: { provider?: 'brevo' | 'smtp' | 'resend' | 'none' };
          };
          if (setData.settings) {
            setAdminNotificationEmail(setData.settings.adminNotificationEmail);
            setAutoReplyEnabled(setData.settings.autoReplyEnabled);
            setGreetingSubject(setData.settings.greetingSubject);
            setGreetingMessage(setData.settings.greetingMessage);
          }
          if (setData.transport?.provider) {
            setTransportProvider(setData.transport.provider);
          }
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Failed to load enquiries.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, [authHeaders]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSavingSettings(true);
      setErrorMsg('');
      const res = await fetch('/api/contact/settings', {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({
          adminNotificationEmail: adminNotificationEmail.trim(),
          autoReplyEnabled,
          greetingSubject: greetingSubject.trim(),
          greetingMessage: greetingMessage.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save enquiry settings.');
      }
      if (data.settings) {
        setAdminNotificationEmail(data.settings.adminNotificationEmail);
        setAutoReplyEnabled(data.settings.autoReplyEnabled);
        setGreetingSubject(data.settings.greetingSubject);
        setGreetingMessage(data.settings.greetingMessage);
      }
      if (data.transport?.provider) {
        setTransportProvider(data.transport.provider);
      }
      setStatusMsg(
        'Admin notification email and client greeting message saved.'
      );
      setTimeout(() => setStatusMsg(''), 4000);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save greeting settings.'
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleInsertPlaceholder = (token: string) => {
    setGreetingMessage((prev) =>
      prev.endsWith(' ') || prev.endsWith('\n') || prev === ''
        ? `${prev}${token}`
        : `${prev} ${token}`
    );
  };

  const handleDelete = async (id: string) => {
    try {
      setErrorMsg('');
      const res = await fetch(`/api/contact?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not delete enquiry.');

      setEnquiries(Array.isArray(data.enquiries) ? data.enquiries : []);
      setConfirmDeleteId(null);
      setStatusMsg('Enquiry deleted from database.');
      setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete enquiry.'
      );
    }
  };

  const previewSubject = greetingSubject
    .replace(/\{name\}/gi, 'Cameron Smith')
    .replace(/\{projectType\}/gi, 'New home')
    .replace(/\{siteLocation\}/gi, 'Renown Park');

  const previewBody = greetingMessage
    .replace(/\{name\}/gi, 'Cameron Smith')
    .replace(/\{projectType\}/gi, 'New home')
    .replace(/\{siteLocation\}/gi, 'Renown Park');

  const projectTypes = Array.from(
    new Set(enquiries.map((e) => e.projectType))
  );

  const q = searchQuery.trim().toLowerCase();
  const visibleEnquiries = enquiries.filter((item) => {
    const matchesType =
      filterType === 'All' || item.projectType === filterType;
    const matchesSearch =
      !q ||
      item.fullName.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q) ||
      item.siteLocation.toLowerCase().includes(q) ||
      item.projectType.toLowerCase().includes(q) ||
      item.message.toLowerCase().includes(q);
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-5">
      {/* Page Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF]">
            <Inbox className="w-4 h-4" />
            <span>Client Enquiries &amp; Auto-Greeting</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Consultation &amp; Project Enquiries
          </h1>
          <p className="text-xs text-[#7B7E9A]">
            Configure admin email alerts, customise the greeting sent to
            clients on submission, and manage incoming enquiries.
          </p>
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          aria-label="Filter enquiries by project type"
          className="px-3.5 py-2 text-xs font-semibold bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
        >
          <option value="All">All Project Types ({enquiries.length})</option>
          {projectTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Email Notification & Client Greeting Builder */}
      <section className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECECF4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Send className="w-4 h-4 text-[#5969FF]" />
            <h2 className="text-sm font-semibold text-[#2E3148]">
              Enquiry Notification &amp; Client Greeting Message
            </h2>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-semibold ${
              transportProvider !== 'none'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-[#F3F3FA] text-[#565A78]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>
              {transportProvider === 'brevo'
                ? 'Brevo Email Dispatch Active'
                : transportProvider === 'smtp'
                ? 'SMTP Email Dispatch Active'
                : transportProvider === 'resend'
                ? 'Resend Email Dispatch Active'
                : 'On-Screen Greeting Active (Set BREVO_API_KEY or Brevo SMTP_* in server env for email delivery)'}
            </span>
          </span>
        </div>

        <form onSubmit={handleSaveSettings} className="p-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Form Controls */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label className="block text-xs font-semibold text-[#2E3148] mb-1.5">
                    Admin Notification Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={adminNotificationEmail}
                    onChange={(e) => setAdminNotificationEmail(e.target.value)}
                    placeholder="e.g. info@renownbuildingdesigns.com.au"
                    className="w-full px-3.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                  />
                </div>

                <label className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#F7F7FC] border border-[#E0E0EC] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={autoReplyEnabled}
                    onChange={(e) => setAutoReplyEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#5969FF] rounded"
                  />
                  <span className="text-xs font-semibold text-[#2E3148]">
                    Send greeting to enquiry submitter
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2E3148] mb-1.5">
                  Greeting Subject *
                </label>
                <input
                  type="text"
                  required
                  value={greetingSubject}
                  onChange={(e) => setGreetingSubject(e.target.value)}
                  placeholder="Thank you for contacting Renown Building Designs"
                  className="w-full px-3.5 py-2 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-semibold text-[#2E3148]">
                    Client Greeting Message *
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-[#7B7E9A]">Insert:</span>
                    {PLACEHOLDER_TOKENS.map((item) => (
                      <button
                        key={item.token}
                        type="button"
                        onClick={() => handleInsertPlaceholder(item.token)}
                        className="px-2 py-0.5 rounded bg-[#E6E8FE] hover:bg-[#D5D9FD] text-[#5969FF] text-[11px] font-semibold transition-colors cursor-pointer"
                      >
                        + {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={6}
                  required
                  value={greetingMessage}
                  onChange={(e) => setGreetingMessage(e.target.value)}
                  placeholder="Write the greeting message sent to everyone who submits the Contact Us enquiry form..."
                  className="w-full px-3.5 py-2.5 text-xs bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg text-[#2E3148] leading-relaxed focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>
                    {savingSettings ? 'Saving...' : 'Save Greeting Settings'}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Live Preview */}
            <div className="lg:col-span-5">
              <div className="h-full rounded-xl border border-[#ECECF4] bg-[#FAFAFD] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[#ECECF4] pb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5969FF]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Client Greeting Preview</span>
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                      autoReplyEnabled
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {autoReplyEnabled ? 'Enabled' : 'Disabled'}
                  </span>
                </div>

                <div className="bg-white rounded-lg border border-[#E6E6F2] p-4 space-y-2.5">
                  <p className="text-[11px] text-[#7B7E9A]">
                    Admin copy alerts:{' '}
                    <strong className="text-[#2E3148]">
                      {adminNotificationEmail}
                    </strong>
                  </p>
                  <div className="border-t border-[#ECECF4] pt-2.5 space-y-1.5">
                    <p className="text-xs font-bold text-[#2E3148]">
                      {previewSubject || 'Greeting Subject'}
                    </p>
                    <p className="text-xs text-[#4B4F6B] leading-relaxed whitespace-pre-wrap">
                      {previewBody ||
                        'Your personalised client greeting will appear here.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>

      {/* Enquiries List */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECECF4] flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#2E3148]">
            Inbox ({visibleEnquiries.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-12 text-center text-xs text-[#7B7E9A]">
            Loading enquiries from database...
          </div>
        ) : visibleEnquiries.length === 0 ? (
          <div className="p-12 text-center space-y-1.5">
            <p className="text-sm font-semibold text-[#2E3148]">
              No enquiries found
            </p>
            <p className="text-xs text-[#7B7E9A]">
              New client enquiries submitted on the Contact page will appear
              here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#ECECF4]">
            {visibleEnquiries.map((item) => {
              const isConfirming = confirmDeleteId === item.id;
              return (
                <div
                  key={item.id}
                  className="p-5 hover:bg-[#FAFAFD] transition-colors space-y-3"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-sm font-bold text-[#2E3148]">
                          {item.fullName}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-[#E6E8FE] text-[#5969FF] text-[11px] font-semibold">
                          {item.projectType}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#6B6E8A]">
                        <span className="inline-flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-[#9A9BB3]" />
                          <a
                            href={`mailto:${item.email}`}
                            className="hover:text-[#5969FF]"
                          >
                            {item.email}
                          </a>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-[#9A9BB3]" />
                          <span className="tabular-nums">{item.phone}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#9A9BB3]" />
                          <span>{item.siteLocation}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#9A9BB3]" />
                          <span className="tabular-nums">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {isConfirming ? (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="px-2.5 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 text-xs text-[#6B6E8A] hover:text-[#2E3148] cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(item.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 bg-white hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-[#4B4F6B] bg-[#F6F6FB] px-3.5 py-2 rounded-lg border border-[#ECECF4]">
                    <span>
                      <strong>Budget:</strong> {item.budgetRange}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      <strong>Stage:</strong> {item.projectStage}
                    </span>
                  </div>

                  {item.message && (
                    <p className="text-xs text-[#4B4F6B] leading-relaxed whitespace-pre-line">
                      {item.message}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
