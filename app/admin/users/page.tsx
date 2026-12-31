'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Users,
  UserPlus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  X,
  Shield,
  UserCheck,
  Copy,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { useAdminSearch } from '@/components/AdminShell';
import AdminPopupModal, { AdminPopupState } from '@/components/AdminPopupModal';
import type { SafeUserRecord } from '@/lib/authDb';
import type { UserRole } from '@/lib/accessControlShared';

type FilterTab = 'all' | 'admin' | 'user' | 'active' | 'inactive';

interface UserFormState {
  id?: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  active: boolean;
  password: string;
}

const EMPTY_FORM: UserFormState = {
  username: '',
  fullName: '',
  email: '',
  role: 'user',
  active: true,
  password: '',
};

export default function AdminUsersPage() {
  const { authHeaders, userId: currentUserId, username: currentUsername, role: currentRole } =
    useAuth();
  const { searchQuery, setSearchQuery } = useAdminSearch();

  const [users, setUsers] = useState<SafeUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<FilterTab>('all');
  const [busyUserId, setBusyUserId] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<SafeUserRecord | null>(null);
  const [form, setForm] = useState<UserFormState>(EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState('');

  const [createdRecoveryInfo, setCreatedRecoveryInfo] = useState<{
    username: string;
    recoveryCode: string;
  } | null>(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);

  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [popup, setPopup] = useState<AdminPopupState>({
    open: false,
    variant: 'confirm',
    title: '',
    message: '',
  });
  const [popupBusy, setPopupBusy] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/users', {
        cache: 'no-store',
        credentials: 'include',
        headers: authHeaders(),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to load user accounts.');
      }
      setUsers(Array.isArray(data.users) ? data.users : []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to load user accounts.'
      );
    } finally {
      setLoading(false);
    }
  }, [authHeaders]);

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const res = await fetch('/api/admin/users', {
          cache: 'no-store',
          credentials: 'include',
          headers: authHeaders(),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Unable to load user accounts.');
        }
        if (active) {
          setUsers(Array.isArray(data.users) ? data.users : []);
          setErrorMsg('');
        }
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Failed to load user accounts.'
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
  }, [authHeaders]);

  useEffect(() => {
    if (!modalOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        setModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modalOpen, submitting]);

  const showTempFeedback = (msg: string) => {
    setFeedback(msg);
    setErrorMsg('');
    setTimeout(() => {
      setFeedback((curr) => (curr === msg ? '' : curr));
    }, 4000);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowPassword(false);
    setModalError('');
    setModalOpen(true);
  };

  const openEditModal = (user: SafeUserRecord) => {
    setEditingUser(user);
    setForm({
      id: user.id,
      username: user.username,
      fullName: user.fullName || '',
      email: user.email || '',
      role: user.role,
      active: user.active,
      password: '',
    });
    setShowPassword(false);
    setModalError('');
    setModalOpen(true);
  };

  const isCurrentUser = (u: SafeUserRecord) => {
    if (currentUserId && u.id === currentUserId) return true;
    if (
      currentUsername &&
      u.username.toLowerCase() === currentUsername.toLowerCase()
    ) {
      return true;
    }
    return false;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError('');

    const usernameClean = form.username.trim();
    if (usernameClean.length < 3) {
      setModalError('Username must be at least 3 characters.');
      return;
    }

    if (!editingUser && form.password.length < 8) {
      setModalError('Password must be at least 8 characters long.');
      return;
    }

    if (editingUser && form.password && form.password.length < 8) {
      setModalError('New password must be at least 8 characters long.');
      return;
    }

    try {
      setSubmitting(true);
      const isEdit = Boolean(editingUser);
      const res = await fetch('/api/admin/users', {
        method: isEdit ? 'PATCH' : 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(
          isEdit
            ? {
                id: editingUser!.id,
                username: usernameClean,
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                role: form.role,
                active: form.active,
                ...(form.password ? { password: form.password } : {}),
              }
            : {
                username: usernameClean,
                fullName: form.fullName.trim(),
                email: form.email.trim(),
                role: form.role,
                active: form.active,
                password: form.password,
              }
        ),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error || `Unable to ${isEdit ? 'update' : 'create'} user.`
        );
      }

      if (Array.isArray(data.users)) {
        setUsers(data.users);
      } else {
        await loadUsers();
      }

      setModalOpen(false);
      if (!isEdit && data.recoveryCode) {
        setCreatedRecoveryInfo({
          username: data.user?.username || usernameClean,
          recoveryCode: data.recoveryCode,
        });
        setCopiedRecovery(false);
      }
      showTempFeedback(
        isEdit
          ? `Updated user "${usernameClean}".`
          : `Added new user "${usernameClean}".`
      );
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : 'Failed to save user account.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuickRoleChange = async (
    user: SafeUserRecord,
    nextRole: UserRole
  ) => {
    if (user.role === nextRole) return;
    try {
      setBusyUserId(user.id);
      setErrorMsg('');
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ id: user.id, role: nextRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not update user role.');
      }
      if (Array.isArray(data.users)) {
        setUsers(data.users);
      }
      showTempFeedback(
        `Changed role for "${user.username}" to ${nextRole === 'admin' ? 'Admin' : 'User'}.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to change user role.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const handleQuickActiveToggle = async (user: SafeUserRecord) => {
    const nextActive = !user.active;
    try {
      setBusyUserId(user.id);
      setErrorMsg('');
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ id: user.id, active: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not change user status.');
      }
      if (Array.isArray(data.users)) {
        setUsers(data.users);
      }
      showTempFeedback(
        `"${user.username}" is now ${nextActive ? 'Active' : 'Inactive'}.`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update user status.'
      );
    } finally {
      setBusyUserId(null);
    }
  };

  const requestDeleteUser = (user: SafeUserRecord) => {
    setPopup({
      open: true,
      variant: 'confirm',
      title: `Delete User "${user.username}"?`,
      message: `Are you sure you want to permanently remove "${user.username}"? They will immediately lose all portal access.`,
      confirmLabel: 'Delete User',
      cancelLabel: 'Cancel',
      onConfirm: async () => {
        try {
          setPopupBusy(true);
          const res = await fetch(
            `/api/admin/users?id=${encodeURIComponent(user.id)}`,
            {
              method: 'DELETE',
              credentials: 'include',
              headers: authHeaders(),
            }
          );
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Could not delete user.');
          }
          if (Array.isArray(data.users)) {
            setUsers(data.users);
          }
          setPopup({ open: false, variant: 'confirm', title: '', message: '' });
          showTempFeedback(`Deleted user "${user.username}".`);
        } catch (err) {
          setPopup({
            open: true,
            variant: 'error',
            title: 'Delete Failed',
            message:
              err instanceof Error ? err.message : 'Failed to delete user.',
          });
        } finally {
          setPopupBusy(false);
        }
      },
    });
  };

  const handleCopyRecovery = async () => {
    if (!createdRecoveryInfo) return;
    try {
      await navigator.clipboard.writeText(createdRecoveryInfo.recoveryCode);
      setCopiedRecovery(true);
      setTimeout(() => setCopiedRecovery(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const activeCount = users.filter((u) => u.active).length;
  const inactiveCount = users.length - activeCount;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  const q = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      !q ||
      u.username.toLowerCase().includes(q) ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q);
    if (!matchesSearch) return false;
    if (filterTab === 'admin') return u.role === 'admin';
    if (filterTab === 'user') return u.role === 'user';
    if (filterTab === 'active') return u.active;
    if (filterTab === 'inactive') return !u.active;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header Card */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] p-5 shadow-[0_1px_3px_rgba(18,22,40,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#5969FF] mb-1">
            <Users className="w-4 h-4" />
            <span>Administration</span>
            <span aria-hidden="true">/</span>
            <span>User Accounts</span>
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">User Accounts</h1>
          <p className="text-xs text-[#7B7E9A] mt-1">
            Add, edit, and remove studio portal accounts, assign Admin or User
            roles, and switch account access Active or Inactive.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-2 text-xs text-[#6B6E8A] tabular-nums">
            <span>{users.length} Total</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#16A34A] font-semibold">
              {activeCount} Active
            </span>
            <span aria-hidden="true">·</span>
            <span>{inactiveCount} Inactive</span>
          </div>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add New User</span>
          </button>
        </div>
      </div>

      {/* Feedback & Error Alerts */}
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

      {/* Newly Created Recovery Code Notice */}
      {createdRecoveryInfo && (
        <div className="bg-white rounded-xl border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-[#2E3148]">
              Recovery Code for &ldquo;{createdRecoveryInfo.username}&rdquo;
            </p>
            <p className="text-xs text-[#6B6E8A]">
              Save this one-time recovery code if the user ever needs to reset
              their password from the login page.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <code className="px-3 py-1.5 rounded-md bg-[#F7F7FC] border border-[#E0E0EC] text-xs font-mono font-bold text-[#2E3148] tracking-wider">
              {createdRecoveryInfo.recoveryCode}
            </code>
            <button
              type="button"
              onClick={handleCopyRecovery}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2E3148] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E0E0EC] rounded-md cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedRecovery ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCreatedRecoveryInfo(null)}
              aria-label="Dismiss recovery code"
              className="p-1.5 text-[#7B7E9A] hover:text-[#2E3148] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar + Users Table */}
      <div className="bg-white rounded-xl border border-[#E6E6F2] shadow-[0_1px_3px_rgba(18,22,40,0.04)] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#ECECF4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#F4F4FA] rounded-lg overflow-x-auto">
            {(
              [
                { id: 'all', label: `All (${users.length})` },
                { id: 'admin', label: `Admins (${adminCount})` },
                { id: 'user', label: `Users (${users.length - adminCount})` },
                { id: 'active', label: `Active (${activeCount})` },
                { id: 'inactive', label: `Inactive (${inactiveCount})` },
              ] as { id: FilterTab; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-white text-[#2E3148] shadow-xs'
                    : 'text-[#6B6E8A] hover:text-[#2E3148]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-xs text-[#7B7E9A] tabular-nums">
            Showing {filteredUsers.length} of {users.length} accounts
          </span>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((row) => (
              <div
                key={row}
                className="h-12 bg-[#F7F7FC] rounded-lg animate-pulse"
              />
            ))}
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-xs text-[#7B7E9A]">
              {users.length === 0
                ? 'No user accounts have been created yet.'
                : 'No user accounts match your current search or filter.'}
            </p>
            {users.length === 0 ? (
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add First User</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFilterTab('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#2E3148] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E0E0EC] rounded-lg transition-colors cursor-pointer"
              >
                <span>Show All Users</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#ECECF4] bg-[#FAFAFD] text-[11px] font-semibold uppercase tracking-wider text-[#7B7E9A]">
                  <th className="py-3 px-5">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Login</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECECF4] text-xs">
                {filteredUsers.map((u) => {
                  const self = isCurrentUser(u);
                  const isBusy = busyUserId === u.id;
                  const isEnvManaged = Boolean(u.isEnvManaged);
                  const cannotModifyAdmin =
                    isEnvManaged ||
                    (currentRole !== 'admin' && u.role === 'admin');

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-[#F8F8FC] transition-colors"
                    >
                      {/* User Details */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                              u.role === 'admin'
                                ? 'bg-[#5969FF]/12 text-[#5969FF]'
                                : 'bg-[#F0F1F8] text-[#4B4F6B]'
                            }`}
                          >
                            {u.role === 'admin' ? (
                              <Shield className="w-4 h-4" />
                            ) : (
                              <UserCheck className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#2E3148] truncate">
                              {u.fullName || u.username}
                              {self && (
                                <span className="ml-1.5 text-[11px] font-medium text-[#5969FF]">
                                  (You)
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-[#7B7E9A] truncate">
                              @{u.username}
                              {u.email
                                ? ` · ${u.email}`
                                : isEnvManaged
                                  ? ' · Primary Admin Account'
                                  : ''}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Interactive Role Selector */}
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Role for ${u.username}`}
                          value={u.role}
                          disabled={isBusy || cannotModifyAdmin}
                          title={
                            isEnvManaged
                              ? 'Primary server-configured Admin role cannot be changed here'
                              : undefined
                          }
                          onChange={(e) =>
                            handleQuickRoleChange(u, e.target.value as UserRole)
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-white border border-[#E0E0EC] rounded-md text-[#2E3148] focus:outline-none focus:border-[#5969FF] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <option value="admin" disabled={currentRole !== 'admin'}>
                            Admin
                          </option>
                          <option value="user">User</option>
                        </select>
                      </td>

                      {/* Interactive Active / Inactive Switch */}
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={u.active}
                          aria-label={`Toggle active status for ${u.username}`}
                          disabled={isBusy || self || cannotModifyAdmin}
                          onClick={() => handleQuickActiveToggle(u)}
                          title={
                            isEnvManaged
                              ? 'Primary server-configured Admin cannot be deactivated here'
                              : self
                                ? 'Your current active session cannot be deactivated'
                                : u.active
                                  ? 'Click to set Inactive'
                                  : 'Click to set Active'
                          }
                          className="inline-flex items-center gap-2.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span
                            className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                              u.active ? 'bg-[#16A34A]' : 'bg-[#CBD5E1]'
                            }`}
                          >
                            <span
                              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform shadow-xs ${
                                u.active ? 'translate-x-4.5' : 'translate-x-1'
                              }`}
                            />
                          </span>
                          <span
                            className={`font-semibold whitespace-nowrap ${
                              u.active ? 'text-[#16A34A]' : 'text-[#6B6E8A]'
                            }`}
                          >
                            {u.active ? 'Active' : 'Inactive'}
                          </span>
                        </button>
                      </td>

                      {/* Last Login */}
                      <td className="py-3.5 px-4 text-[#6B6E8A] tabular-nums whitespace-nowrap">
                        {u.lastLoginAt
                          ? new Date(u.lastLoginAt).toLocaleString()
                          : 'Never signed in'}
                      </td>

                      {/* Edit & Delete Actions */}
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={isBusy || cannotModifyAdmin}
                            title={
                              isEnvManaged
                                ? 'Managed via server configuration'
                                : `Edit ${u.username}`
                            }
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2E3148] bg-[#F7F7FC] hover:bg-[#EFEFF9] border border-[#E0E0EC] rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            disabled={isBusy || self || cannotModifyAdmin}
                            onClick={() => requestDeleteUser(u)}
                            title={
                              isEnvManaged
                                ? 'Primary server-configured Admin cannot be deleted'
                                : self
                                  ? 'You cannot delete your own active account'
                                  : `Delete ${u.username}`
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit User Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="user-modal-title"
          onClick={() => {
            if (!submitting) setModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-2xl border border-[#E6E6F2] shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#EFEFF6] flex items-center justify-between">
              <h2
                id="user-modal-title"
                className="text-sm font-bold text-[#2E3148]"
              >
                {editingUser
                  ? `Edit User: ${editingUser.username}`
                  : 'Add New User Account'}
              </h2>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setModalOpen(false)}
                aria-label="Close user modal"
                className="p-1.5 rounded-lg text-[#6B7280] hover:text-black hover:bg-[#F3F4F8] cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              {modalError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="user-fullname"
                    className="block text-xs font-semibold text-[#2E3148]"
                  >
                    Full Name
                  </label>
                  <input
                    id="user-fullname"
                    type="text"
                    value={form.fullName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder="e.g. Sarah Mitchell"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="user-username"
                    className="block text-xs font-semibold text-[#2E3148]"
                  >
                    Username *
                  </label>
                  <input
                    id="user-username"
                    type="text"
                    required
                    value={form.username}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, username: e.target.value }))
                    }
                    placeholder="e.g. sarah.m"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="user-email"
                  className="block text-xs font-semibold text-[#2E3148]"
                >
                  Email Address
                </label>
                <input
                  id="user-email"
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="Optional team email"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="user-role"
                    className="block text-xs font-semibold text-[#2E3148]"
                  >
                    Role *
                  </label>
                  <select
                    id="user-role"
                    value={form.role}
                    disabled={currentRole !== 'admin'}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        role: e.target.value as UserRole,
                      }))
                    }
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF] cursor-pointer disabled:opacity-50"
                  >
                    <option value="user">User (Limited Access)</option>
                    <option value="admin">Admin (Full Access)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-[#2E3148]">
                    Account Status
                  </span>
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={Boolean(editingUser && isCurrentUser(editingUser))}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, active: true }))
                      }
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                        form.active
                          ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                          : 'bg-white border-[#E0E0EC] text-[#6B6E8A]'
                      }`}
                    >
                      Active
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(editingUser && isCurrentUser(editingUser))}
                      onClick={() =>
                        setForm((prev) => ({ ...prev, active: false }))
                      }
                      className={`flex-1 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                        !form.active
                          ? 'bg-rose-50 border-rose-300 text-rose-800'
                          : 'bg-white border-[#E0E0EC] text-[#6B6E8A]'
                      }`}
                    >
                      Inactive
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="user-password"
                  className="block text-xs font-semibold text-[#2E3148]"
                >
                  {editingUser
                    ? 'New Password (leave blank to keep current)'
                    : 'Password *'}
                </label>
                <div className="relative">
                  <input
                    id="user-password"
                    type={showPassword ? 'text' : 'password'}
                    required={!editingUser}
                    minLength={editingUser ? undefined : 8}
                    value={form.password}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, password: e.target.value }))
                    }
                    placeholder={
                      editingUser
                        ? 'Leave blank to keep existing password'
                        : 'Minimum 8 characters'
                    }
                    className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-[#FAFAFD] border border-[#E0E0EC] rounded-lg text-[#2E3148] focus:outline-none focus:border-[#5969FF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-[#6B6E8A] hover:text-[#2E3148] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFEFF6] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#4B5563] bg-white border border-[#D8DAE5] hover:bg-[#F3F4F8] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {submitting
                    ? 'Saving...'
                    : editingUser
                      ? 'Save Changes'
                      : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Popup */}
      <AdminPopupModal
        popup={popup}
        busy={popupBusy}
        onClose={() => {
          if (!popupBusy) {
            setPopup((prev) => ({ ...prev, open: false }));
          }
        }}
      />
    </div>
  );
}
