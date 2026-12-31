'use client';

import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Database,
  Link2,
  Check,
  AlertCircle,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';
import type { AuthLoginLog } from '@/lib/authDb';

interface SecurityOverview {
  storageMode: 'supabase' | 'local';
  loginSlug: string;
  adminProfile: {
    username: string;
    createdAt: string | null;
    lastLoginAt: string | null;
  };
  loginHistory: AuthLoginLog[];
}

export default function AdminSecurityPage() {
  const { authHeaders, setLoginSlug } = useAuth();
  const { searchQuery } = useAdminSearch();
  const [info, setInfo] = useState<SecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [slugInput, setSlugInput] = useState('');
  const [savingSlug, setSavingSlug] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSecurityInfo() {
      try {
        const res = await fetch('/api/admin/overview', {
          cache: 'no-store',
          credentials: 'include',
          headers: authHeaders(),
        });
        if (!res.ok) throw new Error('Unable to load security settings.');
        const data = (await res.json()) as SecurityOverview;
        if (active) {
          setInfo(data);
          setSlugInput(data.loginSlug || '');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Failed to load security overview.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSecurityInfo();
    return () => {
      active = false;
    };
  }, [authHeaders]);

  const handleSaveSlug = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setFeedback('');

    const clean = slugInput.trim().toLowerCase().replace(/^\/+|\/+$/g, '');
    if (clean.length < 5) {
      setErrorMsg('Hidden login URL slug must be at least 5 characters.');
      return;
    }

    try {
      setSavingSlug(true);
      const res = await fetch('/api/auth/portal-slug', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ loginSlug: clean }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not update login URL slug.');
      }
      setLoginSlug(data.loginSlug);
      setSlugInput(data.loginSlug);
      setInfo((prev) =>
        prev ? { ...prev, loginSlug: data.loginSlug } : prev
      );
      setFeedback(`Hidden login URL updated to /${data.loginSlug}`);
      setTimeout(() => setFeedback(''), 4000);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update login URL slug.'
      );
    } finally {
      setSavingSlug(false);
    }
  };

  const q = searchQuery.trim().toLowerCase();
  const filteredLogs = (info?.loginHistory || []).filter(
    (log) =>
      !q ||
      log.username.toLowerCase().includes(q) ||
      (log.success ? 'success' : 'failed').includes(q)
  );

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF] mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Portal Security</span>
        </div>
        <h1 className="text-xl font-bold text-[#2E3148]">
          Database, Hidden Login URL & Access Logs
        </h1>
        <p className="text-xs text-[#7B7E9A] mt-1">
          Configure your dynamic hidden login URL slug and review recent sign-in
          attempts recorded in the database.
        </p>
      </div>

      {feedback && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {loading || !info ? (
        <div className="bg-white rounded-xl border border-[#E6E6F2] p-12 text-center text-xs text-[#7B7E9A]">
          Loading security configuration...
        </div>
      ) : (
        <>
          {/* Two-Column Settings Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Hidden Login URL Card */}
            <form
              onSubmit={handleSaveSlug}
              className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] space-y-4"
            >
              <div className="flex items-center gap-2">
                <Link2 className="w-4 h-4 text-[#5969FF]" />
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Hidden Portal Login URL
                </h2>
              </div>

              <p className="text-xs text-[#6B6E8A] leading-relaxed">
                This slug is stored in the database and is never linked from the
                public website. Changing it immediately invalidates the old login
                path.
              </p>

              <div className="flex items-center gap-2">
                <div className="flex-1 flex items-center bg-[#F7F7FC] border border-[#E0E0EC] rounded-lg px-3 py-2 focus-within:border-[#5969FF]">
                  <span className="text-xs font-mono text-[#7B7E9A]">/</span>
                  <input
                    type="text"
                    value={slugInput}
                    onChange={(e) =>
                      setSlugInput(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                      )
                    }
                    placeholder="custom-portal-slug"
                    className="w-full pl-1 text-xs font-mono text-[#2E3148] bg-transparent focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingSlug}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors disabled:opacity-50 cursor-pointer shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{savingSlug ? 'Saving...' : 'Save URL'}</span>
                </button>
              </div>
            </form>

            {/* Database & Account Card */}
            <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] space-y-4">
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-[#5969FF]" />
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Database & Admin Account
                </h2>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex items-center justify-between py-1.5 border-b border-[#ECECF4]">
                  <span className="text-[#7B7E9A]">Database Backend</span>
                  <span
                    className={`font-semibold ${
                      info.storageMode === 'supabase'
                        ? 'text-emerald-700'
                        : 'text-amber-700'
                    }`}
                  >
                    {info.storageMode === 'supabase'
                      ? 'Supabase PostgreSQL Connected'
                      : 'Local Fallback (Add Secrets to Connect Supabase)'}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5 border-b border-[#ECECF4]">
                  <span className="text-[#7B7E9A]">Admin Username</span>
                  <span className="font-semibold text-[#2E3148]">
                    {info.adminProfile.username}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1.5">
                  <span className="text-[#7B7E9A]">Last Successful Login</span>
                  <span className="text-[#4B4F6B] tabular-nums">
                    {info.adminProfile.lastLoginAt
                      ? new Date(info.adminProfile.lastLoginAt).toLocaleString()
                      : 'Active session'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Login History Table */}
          <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
            <div className="px-5 py-4 border-b border-[#ECECF4] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#5969FF]" />
                <h2 className="text-sm font-semibold text-[#2E3148]">
                  Recent Sign-In Activity ({filteredLogs.length})
                </h2>
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="p-10 text-center text-xs text-[#7B7E9A]">
                No sign-in logs recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#ECECF4] bg-[#FAFAFD] text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A]">
                      <th className="py-3 px-5">Username</th>
                      <th className="py-3 px-4">Outcome</th>
                      <th className="py-3 px-5 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECECF4] text-xs">
                    {filteredLogs.slice(0, 20).map((log) => (
                      <tr key={log.id} className="hover:bg-[#F8F8FC]">
                        <td className="py-3 px-5 font-medium text-[#2E3148]">
                          {log.username}
                        </td>
                        <td className="py-3 px-4">
                          {log.success ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Success</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-rose-600 font-semibold">
                              <XCircle className="w-3.5 h-3.5" />
                              <span>Failed</span>
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-5 text-right text-[#7B7E9A] tabular-nums">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
