'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Clock,
  ShieldCheck,
  Star,
  Images,
  FolderKanban,
  MessageSquareQuote,
  Inbox,
  ArrowRight,
  Layers,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';
import type { GalleryCategory, GalleryItem } from '@/lib/galleryDb';
import type { ProjectCategory, ProjectRecord } from '@/lib/projectsDb';
import type { TestimonialItem } from '@/lib/testimonialsDb';
import type { ContactEnquiry } from '@/lib/contactDb';
import { COMPANY_INFO } from '@/lib/siteData';

interface OverviewPayload {
  storageMode: 'supabase' | 'local';
  loginSlug: string;
  adminProfile: {
    username: string;
    createdAt: string | null;
    lastLoginAt: string | null;
  };
  gallery: {
    categories: GalleryCategory[];
    items: GalleryItem[];
  };
  projects?: {
    categories: ProjectCategory[];
    items: ProjectRecord[];
  };
  testimonials: TestimonialItem[];
  enquiries: ContactEnquiry[];
}

export default function AdminDashboardPage() {
  const { authHeaders, canAccessPage } = useAuth();
  const { searchQuery } = useAdminSearch();
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOverview() {
      try {
        const res = await fetch('/api/admin/overview', {
          cache: 'no-store',
          credentials: 'include',
          headers: authHeaders(),
        });
        if (!res.ok) throw new Error('Unable to load dashboard metrics.');
        const payload = (await res.json()) as OverviewPayload;
        if (active) setData(payload);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error ? err.message : 'Dashboard failed to load.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOverview();
    return () => {
      active = false;
    };
  }, [authHeaders]);

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="h-44 bg-white rounded-xl border border-[#E6E6F2] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-28 bg-white rounded-xl border border-[#E6E6F2] animate-pulse"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-64 bg-white rounded-xl border border-[#E6E6F2] animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (errorMsg || !data) {
    return (
      <div className="bg-white rounded-xl border border-rose-200 p-6 text-sm text-rose-700">
        {errorMsg || 'Unable to display studio overview.'}
      </div>
    );
  }

  const categories = Array.isArray(data.gallery?.categories)
    ? data.gallery.categories
    : [];
  const items = Array.isArray(data.gallery?.items) ? data.gallery.items : [];
  const rawTestimonials = data.testimonials as
    | TestimonialItem[]
    | { items?: TestimonialItem[] }
    | undefined;
  const testimonials = Array.isArray(rawTestimonials)
    ? rawTestimonials
    : Array.isArray(rawTestimonials?.items)
    ? rawTestimonials.items
    : [];
  const enquiries = Array.isArray(data.enquiries) ? data.enquiries : [];
  const projectItems = Array.isArray(data.projects?.items)
    ? data.projects.items
    : [];

  const avgRating =
    testimonials.length > 0
      ? testimonials.reduce(
          (acc, t) => acc + Math.min(5, Math.max(1, Number(t.rating) || 5)),
          0
        ) / testimonials.length
      : 0;

  const fiveStarCount = testimonials.filter((t) => Number(t.rating) === 5).length;
  const fiveStarPct =
    testimonials.length > 0
      ? Math.round((fiveStarCount / testimonials.length) * 100)
      : 0;

  // Category counts from real database
  const categoryStats = categories.map((cat) => ({
    id: cat.id,
    name: cat.name,
    count: items.filter((item) => item.category === cat.name).length,
  }));
  const maxCategoryCount = Math.max(
    1,
    ...categoryStats.map((c) => c.count)
  );

  // Star rating distribution (5 down to 1)
  const ratingBars = [5, 4, 3, 2, 1].map((stars) => {
    const count = testimonials.filter((t) => Number(t.rating) === stars).length;
    const pct =
      testimonials.length > 0
        ? Math.round((count / testimonials.length) * 100)
        : 0;
    return { stars, count, pct };
  });

  // Search filter for recent enquiries table
  const q = searchQuery.trim().toLowerCase();
  const filteredEnquiries = q
    ? enquiries.filter(
        (enq) =>
          enq.fullName.toLowerCase().includes(q) ||
          enq.siteLocation.toLowerCase().includes(q) ||
          enq.projectType.toLowerCase().includes(q) ||
          enq.email.toLowerCase().includes(q)
      )
    : enquiries;

  // Donut circumference math (r = 52)
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const fiveStarArc = (fiveStarPct / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* 1. Top Studio Profile Summary Card (mirrors reference top card structure) */}
      <section className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-[#E6E6F2] bg-[#14181F] shrink-0">
            <img
              src="/images/hero_modern_exterior.jpg"
              alt="Renown Building Designs Studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-bold text-[#2E3148] tracking-tight">
                {COMPANY_INFO.name}
              </h1>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(avgRating)
                        ? 'fill-[#F5A623] text-[#F5A623]'
                        : 'text-[#DCDCE8]'
                    }`}
                  />
                ))}
                <span className="ml-1.5 text-xs font-medium text-[#6B6E8A] tabular-nums">
                  {testimonials.length} Reviews
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#6B6E8A]">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#5969FF]" />
                <span>{COMPANY_INFO.address}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#5969FF]" />
                <span>{COMPANY_INFO.openingHours}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#5969FF]" />
                <span>{COMPANY_INFO.license}</span>
              </span>
            </div>

            {/* Clean inline category tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {categories.slice(0, 5).map((cat) => (
                <span
                  key={cat.id}
                  className="px-2.5 py-1 rounded text-[11px] font-medium bg-[#F3F3FA] text-[#565A78]"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          </div>

          <div className="shrink-0 flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/projects"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Manage Projects</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/admin/gallery"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#2E3148] bg-[#F3F3FA] hover:bg-[#E7E8F5] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Gallery</span>
            </Link>
          </div>
        </div>

        {/* Bottom Divided Category Count Strip (real database counts) */}
        <div className="border-t border-[#ECECF4] grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[#ECECF4] bg-[#FAFAFD]">
          {categoryStats.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              href="/admin/gallery"
              className="px-5 py-3.5 flex items-center justify-center gap-2.5 hover:bg-[#F3F3FA] transition-colors"
            >
              <Layers className="w-4 h-4 text-[#5969FF] shrink-0" />
              <span className="text-xs font-medium text-[#6B6E8A] truncate">
                {cat.name}
              </span>
              <span className="text-sm font-bold text-[#2E3148] tabular-nums">
                {cat.count}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 2. 4 KPI Cards Row (mirrors reference 4 metric cards) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <Link
          href="/admin/gallery"
          className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] hover:border-[#5969FF]/40 transition-colors flex items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#7B7E9A]">
              Gallery Projects
            </p>
            <p className="text-2xl sm:text-[28px] font-bold text-[#2E3148] tabular-nums leading-none">
              {items.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#E0F4FC] text-[#1FA2D6] flex items-center justify-center shrink-0">
            <Images className="w-5 h-5" />
          </div>
        </Link>

        <Link
          href="/admin/projects"
          className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] hover:border-[#5969FF]/40 transition-colors flex items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#7B7E9A]">
              Published Projects
            </p>
            <p className="text-2xl sm:text-[28px] font-bold text-[#2E3148] tabular-nums leading-none">
              {projectItems.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#E6E8FE] text-[#5969FF] flex items-center justify-center shrink-0">
            <FolderKanban className="w-5 h-5" />
          </div>
        </Link>

        <Link
          href="/admin/testimonials"
          className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] hover:border-[#5969FF]/40 transition-colors flex items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#7B7E9A]">
              Client Testimonials
            </p>
            <p className="text-2xl sm:text-[28px] font-bold text-[#2E3148] tabular-nums leading-none">
              {testimonials.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#FDE8EE] text-[#FF407B] flex items-center justify-center shrink-0">
            <MessageSquareQuote className="w-5 h-5" />
          </div>
        </Link>

        <Link
          href="/admin/enquiries"
          className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] hover:border-[#5969FF]/40 transition-colors flex items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-[#7B7E9A]">
              Contact Enquiries
            </p>
            <p className="text-2xl sm:text-[28px] font-bold text-[#2E3148] tabular-nums leading-none">
              {enquiries.length}
            </p>
          </div>
          <div className="w-12 h-12 rounded-full bg-[#FFF3DC] text-[#F5A623] flex items-center justify-center shrink-0">
            <Inbox className="w-5 h-5" />
          </div>
        </Link>
      </section>

      {/* 3. 3-Column Visual Breakdown Row (100% Real Data Charts matching reference) */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Card A: Donut Chart — 5-Star Client Satisfaction */}
        <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col">
          <div className="px-5 py-4 border-b border-[#ECECF4]">
            <h2 className="text-sm font-semibold text-[#2E3148]">
              Client Rating Share
            </h2>
          </div>
          <div className="p-6 flex-1 flex flex-col items-center justify-center gap-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg
                className="w-36 h-36 -rotate-90"
                viewBox="0 0 132 132"
                aria-label="Client rating donut chart"
              >
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#5969FF"
                  strokeWidth="16"
                />
                <circle
                  cx="66"
                  cy="66"
                  r={radius}
                  fill="none"
                  stroke="#FF407B"
                  strokeWidth="16"
                  strokeDasharray={`${fiveStarArc} ${circumference}`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs font-semibold text-[#5969FF]">
                  5-Star
                </span>
                <span className="text-lg font-bold text-[#2E3148] tabular-nums">
                  {fiveStarPct}%
                </span>
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs text-[#6B6E8A]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#FF407B]" />
                <span>5 Stars ({fiveStarCount})</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#5969FF]" />
                <span>Avg {avgRating.toFixed(2)} / 5</span>
              </span>
            </div>
          </div>
        </div>

        {/* Card B: Horizontal Progress Bars — Testimonials by Star Rating */}
        <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col">
          <div className="px-5 py-4 border-b border-[#ECECF4]">
            <h2 className="text-sm font-semibold text-[#2E3148]">
              Testimonials by Rating
            </h2>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-center space-y-4">
            {ratingBars.map((row) => (
              <div key={row.stars} className="flex items-center gap-3">
                <span className="w-14 text-xs font-medium text-[#6B6E8A] tabular-nums shrink-0">
                  {row.stars} Stars
                </span>
                <div className="flex-1 h-2 bg-[#EFEFF6] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#FF407B] rounded-full transition-all duration-300"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs font-semibold text-[#2E3148] tabular-nums shrink-0">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Card C: Horizontal Bar Chart — Projects by Category */}
        <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col">
          <div className="px-5 py-4 border-b border-[#ECECF4]">
            <h2 className="text-sm font-semibold text-[#2E3148]">
              Projects by Category
            </h2>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-center space-y-3.5">
            {categoryStats.length === 0 ? (
              <p className="text-xs text-[#6B6E8A] text-center py-6">
                No gallery categories created yet.
              </p>
            ) : (
              categoryStats.slice(0, 6).map((cat) => {
                const widthPct = Math.round((cat.count / maxCategoryCount) * 100);
                return (
                  <div key={cat.id} className="flex items-center gap-3">
                    <span className="w-24 text-xs font-medium text-[#6B6E8A] truncate shrink-0">
                      {cat.name}
                    </span>
                    <div className="flex-1 h-3.5 bg-[#F4F4FA] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#5969FF] rounded-sm transition-all duration-300"
                        style={{ width: `${Math.max(widthPct, cat.count > 0 ? 8 : 0)}%` }}
                      />
                    </div>
                    <span className="w-6 text-right text-xs font-semibold text-[#2E3148] tabular-nums shrink-0">
                      {cat.count}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* 4. Recent Enquiries Table (shown when user has Enquiries access) */}
      {canAccessPage('enquiries') && (
      <section className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#ECECF4] flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-[#2E3148]">
            Recent Client Enquiries ({filteredEnquiries.length})
          </h2>
          <Link
            href="/admin/enquiries"
            className="text-xs font-semibold text-[#5969FF] hover:text-[#4252E0] inline-flex items-center gap-1"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {filteredEnquiries.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#7B7E9A]">
            {enquiries.length === 0
              ? 'No client enquiries submitted yet. Submissions from the Contact page will appear here.'
              : 'No enquiries match your current search.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECECF4] bg-[#FAFAFD] text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A]">
                  <th className="py-3 px-5">Client</th>
                  <th className="py-3 px-4">Project Type</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Budget</th>
                  <th className="py-3 px-5 text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF4] text-xs">
                {filteredEnquiries.slice(0, 6).map((enq) => (
                  <tr
                    key={enq.id}
                    className="hover:bg-[#F8F8FC] transition-colors"
                  >
                    <td className="py-3 px-5">
                      <p className="font-semibold text-[#2E3148]">
                        {enq.fullName}
                      </p>
                      <p className="text-[11px] text-[#7B7E9A]">{enq.email}</p>
                    </td>
                    <td className="py-3 px-4 text-[#4B4F6B]">
                      {enq.projectType}
                    </td>
                    <td className="py-3 px-4 text-[#4B4F6B]">
                      {enq.siteLocation}
                    </td>
                    <td className="py-3 px-4 text-[#4B4F6B] tabular-nums">
                      {enq.budgetRange}
                    </td>
                    <td className="py-3 px-5 text-right text-[#7B7E9A] tabular-nums whitespace-nowrap">
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      )}
    </div>
  );
}
