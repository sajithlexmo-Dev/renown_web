'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  ArrowUpRight,
  AlertCircle,
  MailCheck,
} from 'lucide-react';
import ProjectQuestionFields, {
  ChoicePill,
} from '@/components/ProjectQuestionFields';
import {
  PROJECT_TYPES,
  getProjectType,
  type ProjectAnswers,
} from '@/lib/projectQuestions';

interface ContactFormProps {
  initialService?: string;
  initialProject?: string;
}

interface SubmissionGreeting {
  subject: string;
  message: string;
  autoReplyEnabled: boolean;
  emailSent: boolean;
}

export default function ContactForm({
  initialService,
  initialProject,
}: ContactFormProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('');
  // Answers are kept per project type so switching types never loses them.
  const [answersByType, setAnswersByType] = useState<
    Record<string, ProjectAnswers>
  >({});
  const [siteLocation, setSiteLocation] = useState('');
  const [message, setMessage] = useState(() => {
    if (initialService) return `Enquiry regarding: ${initialService}. `;
    if (initialProject) return `Inspired by your project: ${initialProject}. `;
    return '';
  });

  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [greeting, setGreeting] = useState<SubmissionGreeting | null>(null);

  const projectConfig = getProjectType(projectType);
  const projectAnswers = answersByType[projectType] ?? {};

  const handleAnswerChange = (questionId: string, value: string | string[]) => {
    setAnswersByType((prev) => ({
      ...prev,
      [projectType]: { ...prev[projectType], [questionId]: value },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          projectType,
          projectAnswers,
          siteLocation: siteLocation.trim(),
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit your enquiry.');
      }

      setGreeting({
        subject:
          typeof data.greetingSubject === 'string'
            ? data.greetingSubject
            : 'Thank you for contacting Renown Building Designs',
        message:
          typeof data.greetingMessage === 'string' ? data.greetingMessage : '',
        autoReplyEnabled: Boolean(data.autoReplyEnabled),
        emailSent: Boolean(data.emailDelivery?.greetingEmailSent),
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Failed to submit enquiry. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setGreeting(null);
    setFullName('');
    setEmail('');
    setPhone('');
    setProjectType('');
    setAnswersByType({});
    setSiteLocation('');
    setMessage('');
  };

  if (submitted) {
    return (
      <div
        id="enquiry-form"
        className="p-8 sm:p-10 bg-white rounded-3xl border border-[#E5E5E5] shadow-sm space-y-6 text-black"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-black">
              Enquiry Received With Thanks
            </h3>
            <p className="text-sm text-black/70">
              Thank you, <strong className="text-black">{fullName}</strong>.
              Your details for{' '}
              <strong className="text-black">
                {siteLocation || 'South Australia'}
              </strong>{' '}
              have been forwarded to our team.
            </p>
          </div>
        </div>

        {/* Admin-configured Client Greeting Message */}
        {greeting?.autoReplyEnabled && greeting.message && (
          <div className="p-5 rounded-2xl bg-white border border-[#E5E5E5] space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E5E5] pb-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7D141B]">
                <MailCheck className="w-4 h-4 text-[#7D141B]" />
                <span>{greeting.subject}</span>
              </span>
              {greeting.emailSent && (
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  Copy sent to {email}
                </span>
              )}
            </div>
            <p className="text-base sm:text-[18px] text-black/80 leading-relaxed whitespace-pre-wrap">
              {greeting.message}
            </p>
          </div>
        )}

        <div className="p-4 rounded-2xl bg-white border border-[#E5E5E5] text-xs text-black/70 grid grid-cols-1 sm:grid-cols-2 gap-2">
          <p>
            <strong className="text-black">Project Type:</strong>{' '}
            {projectType}
          </p>
          <p>
            <strong className="text-black">Contact:</strong> {phone}
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-3 bg-white border border-black/20 hover:border-[#7D141B] rounded-full pl-6 pr-2 py-2 text-xs font-bold text-black transition-colors cursor-pointer"
          >
            <span>Submit Another Enquiry</span>
            <span className="w-8 h-8 rounded-full bg-[#7D141B] text-white flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      id="enquiry-form"
      className="space-y-5 text-black"
    >
      {submitError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Row 1: Full Name & Phone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label
            htmlFor="contact-full-name"
            className="block text-xs font-bold text-black"
          >
            Full Name *
          </label>
          <input
            id="contact-full-name"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your Name *"
            className="w-full px-6 py-3.5 text-sm bg-white border border-[#E5E5E5] rounded-full text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="contact-phone"
            className="block text-xs font-bold text-black"
          >
            Phone *
          </label>
          <input
            id="contact-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone"
            className="w-full px-6 py-3.5 text-sm bg-white border border-[#E5E5E5] rounded-full text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors"
          />
        </div>
      </div>

      {/* Row 2: Email Address & Site Location */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-2">
          <label
            htmlFor="contact-email"
            className="block text-xs font-bold text-black"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="w-full px-6 py-3.5 text-sm bg-white border border-[#E5E5E5] rounded-full text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="contact-site-location"
            className="block text-xs font-bold text-black"
          >
            Site Location (Suburb or Address) *
          </label>
          <input
            id="contact-site-location"
            type="text"
            required
            value={siteLocation}
            onChange={(e) => setSiteLocation(e.target.value)}
            placeholder="e.g. Renown Park, Prospect, Adelaide Hills"
            className="w-full px-6 py-3.5 text-sm bg-white border border-[#E5E5E5] rounded-full text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors"
          />
        </div>
      </div>

      {/* Row 3: Project Type & its follow-up questions */}
      <fieldset className="min-w-0">
        <legend className="block text-xs font-bold text-black mb-2">
          What type of project are you planning? *
        </legend>
        <div className="flex flex-wrap gap-2">
          {PROJECT_TYPES.map(({ label }) => (
            <ChoicePill
              key={label}
              type="radio"
              name="project-type"
              label={label}
              checked={projectType === label}
              required
              onChange={() => setProjectType(label)}
            />
          ))}
        </div>
      </fieldset>

      {projectConfig && (
        <ProjectQuestionFields
          key={projectConfig.label}
          config={projectConfig}
          answers={projectAnswers}
          onChange={handleAnswerChange}
        />
      )}

      {/* Row 4: Your Message */}
      <div className="space-y-2">
        <label
          htmlFor="contact-message"
          className="block text-xs font-bold text-black"
        >
          {projectType === 'Other' ? 'Description *' : 'Your Message *'}
        </label>
        <textarea
          id="contact-message"
          rows={5}
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your vision, your site, desired timeline, or any specific constraints..."
          className="w-full px-6 py-4 text-sm bg-white border border-[#E5E5E5] rounded-3xl text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors resize-y"
        />
      </div>

      {/* Submit Pill Button with Circular Crimson Arrow */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-4 bg-white border border-black/20 hover:border-[#7D141B] rounded-full pl-6 pr-2 py-2 text-sm font-bold text-black shadow-xs transition-all cursor-pointer disabled:opacity-50"
        >
          <span>{submitting ? 'Sending Message...' : 'Send Message'}</span>
          <span className="w-9 h-9 rounded-full bg-[#7D141B] text-white flex items-center justify-center shrink-0">
            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
          </span>
        </button>
      </div>
    </form>
  );
}
