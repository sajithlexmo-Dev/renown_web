'use client';

import { useState, useEffect } from 'react';
import {
  SlidersHorizontal,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Lock,
  Shield,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';
import {
  ADMIN_PAGE_DEFINITIONS,
  AdminPageKey,
  DEFAULT_USER_PAGE_ACCESS,
  PageAccessMap,
  normalizePageAccess,
} from '@/lib/accessControlShared';

type AccessFilter = 'all' | 'enabled' | 'disabled';

export default function AdminAccessControlPage() {
  const { authHeaders, setPageAccess: setContextPageAccess, refreshStatus } =
    useAuth();
  const { searchQuery } = useAdminSearch();

  const [accessMap, setAccessMap] = useState<PageAccessMap>({
    ...DEFAULT_USER_PAGE_ACCESS,
  });
  const [loading, setLoading] = useState(true);
  const [savingKey, setSavingKey] = useState<AdminPageKey | 'reset' | null>(
    null
  );
  const [filter, setFilter] = useState<AccessFilter>('all');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch('/api/admin/access-control', {
          cache: 'no-store',
          credentials: 'include',
          headers: authHeaders(),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data.error || 'Unable to load access control settings.'
          );
        }
        if (active && data.pageAccess) {
          const normalized = normalizePageAccess(data.pageAccess);
          setAccessMap(normalized);
          setContextPageAccess(normalized);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Failed to load access control configuration.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [authHeaders, setContextPageAccess]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setErrorMsg('');
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? '' : curr));
    }, 3500);
  };

  const persistAccessMap = async (
    nextMap: PageAccessMap,
    actionKey: AdminPageKey | 'reset',
    successMessage: string
  ) => {
    const previous = accessMap;
    setAccessMap(nextMap);
    setSavingKey(actionKey);
    setErrorMsg('');

    try {
      const res = await fetch('/api/admin/access-control', {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ pageAccess: nextMap }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to update page access.');
      }

      const saved = normalizePageAccess(data.pageAccess || nextMap);
      setAccessMap(saved);
      setContextPageAccess(saved);
      await refreshStatus();
      showTempFeedback(successMessage);
    } catch (err) {
      setAccessMap(previous);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to save access control change.'
      );
    } finally {
      setSavingKey(null);
    }
  };

  const handleTogglePage = async (pageKey: AdminPageKey, label: string) => {
    if (pageKey === 'accessControl') return;
    const nextEnabled = !accessMap[pageKey];
    const nextMap: PageAccessMap = {
      ...accessMap,
      [pageKey]: nextEnabled,
    };
    await persistAccessMap(
      nextMap,
      pageKey,
      `${label} access for User accounts switched ${nextEnabled ? 'ON' : 'OFF'}.`
    );
  };

  const handleResetDefaults = async () => {
    await persistAccessMap(
      { ...DEFAULT_USER_PAGE_ACCESS },
      'reset',
      'Reset User role page access back to default settings.'
    );
  };

  const configurablePages = ADMIN_PAGE_DEFINITIONS.filter((p) => !p.adminOnly);
  const enabledCount = configurablePages.filter(
    (p) => accessMap[p.key]
  ).length;

  const q = searchQuery.trim().toLowerCase();
  const filteredPages = ADMIN_PAGE_DEFINITIONS.filter((def) => {
    const matchesSearch =
      !q ||
      def.label.toLowerCase().includes(q) ||
      def.href.toLowerCase().includes(q) ||
      def.description.toLowerCase().includes(q) ||
      def.group.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (def.adminOnly) return filter === 'all';
    const isOn = Boolean(accessMap[def.key]);
    if (filter === 'enabled') return isOn;
    if (filter === 'disabled') return !isOn;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF] mb-1">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Administration</span>
            <span aria-hidden="true">/</span>
            <span>Access Control</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Page Access Control
          </h1>
          <p className="text-xs text-[#7B7E9A] mt-1">
            Switch logged-in admin pages ON or OFF for User accounts, including
            Settings and User Accounts. Changes apply immediately.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-[#2E3148] tabular-nums whitespace-nowrap">
            {enabledCount} / {configurablePages.length} Enabled
          </span>

          <button
            type="button"
            disabled={loading || savingKey !== null}
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2E3148] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E0E0EC] rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#5969FF]" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Role Policy Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-[#5969FF]/10 text-[#5969FF] flex items-center justify-center shrink-0">
            <Shield className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#2E3148]">
              Admin Role · Full Access
            </h2>
            <p className="text-xs text-[#6B6E8A] leading-relaxed">
              Administrators retain access to every page, including Settings,
              User Accounts, and Access Control, regardless of user restrictions.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-lg bg-[#7D141B]/10 text-[#7D141B] flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-bold text-[#2E3148]">
              User Role · Controlled Access
            </h2>
            <p className="text-xs text-[#6B6E8A] leading-relaxed">
              Limited User accounts can only open pages switched ON below.
              Disabled pages are hidden from their sidebar and blocked on both
              UI routes and API endpoints.
            </p>
          </div>
        </div>
      </div>

      {/* Status Alerts */}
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

      {/* Access Switch Matrix Table */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECECF4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F4F4FA] rounded-lg">
            {(
              [
                { id: 'all', label: 'All Pages' },
                { id: 'enabled', label: `Enabled (${enabledCount})` },
                {
                  id: 'disabled',
                  label: `Disabled (${configurablePages.length - enabledCount})`,
                },
              ] as { id: AccessFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? 'bg-white text-[#2E3148] shadow-xs'
                    : 'text-[#6B6E8A] hover:text-[#2E3148]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-[#7B7E9A]">
            Toggle any switch to update User access
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-12 bg-[#F7F7FC] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredPages.length === 0 ? (
          <div className="p-10 text-center text-xs text-[#7B7E9A]">
            No pages match your current filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECECF4] bg-[#FAFAFD] text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A]">
                  <th className="py-3 px-5">Admin Page</th>
                  <th className="py-3 px-4">Section</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Permissions Scope</th>
                  <th className="py-3 px-5 text-right">User Access</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF4] text-xs">
                {filteredPages.map((page) => {
                  const isLocked = Boolean(page.adminOnly);
                  const enabled = isLocked ? false : Boolean(accessMap[page.key]);
                  const isSavingThis = savingKey === page.key;

                  return (
                    <tr
                      key={page.key}
                      className="hover:bg-[#F8F8FC] transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-[#2E3148] whitespace-nowrap">
                        {page.label}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6E8A] whitespace-nowrap">
                        {page.group}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#5969FF] whitespace-nowrap">
                        {page.href}
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6E8A] min-w-[240px]">
                        {page.description}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6B6E8A]">
                            <Lock className="w-3.5 h-3.5" />
                            <span>Admin Only</span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={`Switch ${page.label} access ${
                              enabled ? 'off' : 'on'
                            }`}
                            disabled={savingKey !== null}
                            onClick={() =>
                              handleTogglePage(page.key, page.label)
                            }
                            className="inline-flex items-center gap-2.5 cursor-pointer disabled:opacity-60"
                          >
                            <span
                              className={`w-7 text-right text-xs font-bold tabular-nums ${
                                enabled ? 'text-[#16A34A]' : 'text-[#7B7E9A]'
                              }`}
                            >
                              {isSavingThis ? '...' : enabled ? 'ON' : 'OFF'}
                            </span>
                            <span
                              className={`relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full transition-colors ${
                                enabled ? 'bg-[#16A34A]' : 'bg-[#CBD5E1]'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
                                  enabled ? 'translate-x-5' : 'translate-x-1'
                                }`}
                              />
                            </span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
