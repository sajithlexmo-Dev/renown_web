'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
  Copy,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';
import { getFirstAllowedAdminPath } from '@/lib/accessControlShared';

type AuthMode = 'login' | 'forgot' | 'setup' | 'recovery-shown';

interface PortalLoginClientProps {
  initialSlug: string;
}

export default function PortalLoginClient({
  initialSlug,
}: PortalLoginClientProps) {
  const router = useRouter();
  const {
    loading,
    authenticated,
    role,
    pageAccess,
    needsSetup,
    envManaged,
    setSession,
  } = useAuth();

  const [mode, setMode] = useState<AuthMode>('login');

  // Login fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // First-run setup fields (only when no admin exists in DB & no env passcode)
  const [setupSlug, setSetupSlug] = useState(initialSlug);
  const [setupUsername, setSetupUsername] = useState('');
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirmPassword, setSetupConfirmPassword] = useState('');
  const [showSetupPassword, setShowSetupPassword] = useState(false);
  const [issuedRecoveryCode, setIssuedRecoveryCode] = useState('');
  const [savedSlug, setSavedSlug] = useState(initialSlug);
  const [copiedCode, setCopiedCode] = useState(false);

  // Forgot password fields (2-step expiring reset token flow)
  const [resetUsername, setResetUsername] = useState('');
  const [recoveryCode, setRecoveryCode] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [resetExpiresAt, setResetExpiresAt] = useState<number | null>(null);
  const [resetSecondsLeft, setResetSecondsLeft] = useState<number>(0);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!loading && authenticated && mode !== 'recovery-shown') {
      const targetPath = getFirstAllowedAdminPath(role, pageAccess) || '/admin';
      router.replace(targetPath);
    }
  }, [loading, authenticated, role, pageAccess, mode, router]);

  useEffect(() => {
    if (!resetExpiresAt) return;
    const timer = setInterval(() => {
      const secs = Math.max(0, Math.floor((resetExpiresAt - Date.now()) / 1000));
      setResetSecondsLeft(secs);
    }, 1000);
    return () => clearInterval(timer);
  }, [resetExpiresAt]);

  const activeMode: AuthMode =
    mode === 'recovery-shown'
      ? 'recovery-shown'
      : !loading && needsSetup && !envManaged
      ? 'setup'
      : mode === 'forgot'
      ? 'forgot'
      : 'login';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          username: username.trim(),
          password,
          rememberMe,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Invalid username or password.');
      }

      setSession(
        data.token,
        data.username,
        initialSlug,
        data.role,
        data.pageAccess,
        data.userId
      );
      const targetPath =
        getFirstAllowedAdminPath(data.role, data.pageAccess) || '/admin';
      router.push(targetPath);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFirstRunSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanedSlug = setupSlug
      .trim()
      .toLowerCase()
      .replace(/^\/+|\/+$/g, '');

    if (cleanedSlug.length < 5) {
      setErrorMsg('Private login URL slug must be at least 5 characters.');
      return;
    }

    if (setupPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (setupPassword !== setupConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          username: setupUsername.trim(),
          password: setupPassword,
          loginSlug: cleanedSlug,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not complete admin setup.');
      }

      const persistedSlug = data.loginSlug || cleanedSlug;
      setSavedSlug(persistedSlug);
      setSession(
        data.token,
        data.username,
        persistedSlug,
        data.role,
        data.pageAccess,
        data.userId
      );
      setIssuedRecoveryCode(data.recoveryCode);
      setMode('recovery-shown');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          action: 'request',
          username: resetUsername.trim(),
          recoveryCode: recoveryCode.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not verify recovery code.');
      }

      setResetToken(data.resetToken || '');
      setResetExpiresAt(Number(data.expiresAt) || Date.now() + 15 * 60 * 1000);
      setResetSecondsLeft(Number(data.expiresInSeconds) || 900);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Verification failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!resetToken || resetSecondsLeft <= 0) {
      setErrorMsg(
        'Your reset link has expired. Please verify your recovery code again.'
      );
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setErrorMsg('New passwords do not match.');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          action: 'confirm',
          resetToken,
          newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Password reset failed.');
      }

      setSuccessMsg(
        data.message ||
          'Password updated. You can now log in with your new password.'
      );
      setUsername(resetUsername.trim());
      setPassword('');
      setRecoveryCode('');
      setResetToken('');
      setResetExpiresAt(null);
      setResetSecondsLeft(0);
      setNewPassword('');
      setConfirmNewPassword('');
      setMode('login');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to reset password.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyRecoveryCode = async () => {
    if (!issuedRecoveryCode) return;
    try {
      await navigator.clipboard.writeText(issuedRecoveryCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div className="fixed inset-0 z-[100] min-h-screen w-full bg-white overflow-y-auto flex items-center justify-center px-6 py-12">
      {/* Subtle Bottom Decorative Corner Accents matching design reference */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed inset-0 overflow-hidden"
      >
        {/* Bottom-left violet circles */}
        <span className="absolute -bottom-3 left-[8%] w-16 h-16 rounded-full bg-[#7C4DFF]/90" />
        <span className="absolute bottom-14 left-[5%] w-4 h-4 rounded-full bg-[#7C4DFF]/85" />
        <span className="absolute bottom-24 left-[11%] w-2.5 h-2.5 rounded-full bg-[#7C4DFF]/80" />
        <span className="absolute bottom-4 left-[19%] w-7 h-7 rounded-full bg-[#7C4DFF]/85" />

        {/* Bottom-right amber circles & gentle violet arc */}
        <span className="absolute bottom-14 right-[6%] w-14 h-14 rounded-full bg-[#F5B700]" />
        <span className="absolute bottom-28 right-[3%] w-3 h-3 rounded-full bg-[#F5B700]/90" />
        <span className="absolute bottom-6 right-[4%] w-4 h-4 rounded-full bg-[#F5B700]" />
        <span className="absolute bottom-24 right-[20%] w-6 h-6 rounded-full bg-[#F5B700]" />
        <span className="hidden sm:block absolute -bottom-36 -right-12 w-[420px] h-[280px] rounded-full border-[3px] border-[#7C4DFF]/85 rotate-[-14deg]" />
      </div>

      {/* Centered Auth Card */}
      <div className="relative z-10 w-full max-w-[390px]">
        {loading ? (
          <div className="text-center py-12 text-sm text-[#6B7280]">
            Verifying access...
          </div>
        ) : activeMode === 'recovery-shown' ? (
          <div className="space-y-6 bg-white">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-bold text-[#171C22]">
                Save Your Recovery Code
              </h1>
              <p className="text-xs text-[#596270] leading-relaxed">
                Keep your private login URL and one-time recovery code safe. You
                need this recovery code to reset your password via Forgot
                Password.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E2DFD7] text-xs text-[#374151] flex items-center justify-between gap-2">
              <span className="font-semibold text-[#6B7280]">Private URL:</span>
              <code className="font-mono font-bold text-[#171C22]">
                /{savedSlug}
              </code>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#D1CDC7] flex items-center justify-between gap-3">
              <code className="text-sm font-mono font-bold text-[#171C22] tracking-wider">
                {issuedRecoveryCode}
              </code>
              <button
                type="button"
                onClick={handleCopyRecoveryCode}
                className="px-3 py-1.5 text-xs font-semibold text-[#171C22] bg-white hover:bg-[#EFECE6] border border-[#D1CDC7] rounded-lg inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => router.push('/admin')}
              className="w-full py-3 rounded-lg bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors cursor-pointer"
            >
              Continue to Admin Panel
            </button>
          </div>
        ) : activeMode === 'setup' ? (
          <div className="space-y-6">
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl sm:text-[28px] font-bold text-[#171C22]">
                Claim Admin Portal
              </h1>
              <p className="text-xs text-[#6B7280]">
                Choose your hidden login URL path, admin username, and password.
                Everything is hashed and stored in the database.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleFirstRunSetup} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#171C22]">
                  Private Login URL Slug *
                </label>
                <div className="flex items-center bg-[#EAEAEA] rounded-md px-3.5 focus-within:ring-2 focus-within:ring-[#ECC219]">
                  <span className="text-sm text-[#6B7280] select-none">/</span>
                  <input
                    type="text"
                    required
                    value={setupSlug}
                    onChange={(e) =>
                      setSetupSlug(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                      )
                    }
                    placeholder="e.g. my-private-portal"
                    className="w-full pl-1 py-3 text-sm bg-transparent text-[#171C22] placeholder-[#8E8E8E] focus:outline-none font-mono"
                  />
                </div>
                <p className="text-[11px] text-[#6B7280]">
                  Saved in the database. Avoid public words like login or admin.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#171C22]">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={setupUsername}
                  onChange={(e) => setSetupUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full px-3.5 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#171C22]">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showSetupPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={setupPassword}
                    onChange={(e) => setSetupPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPassword((v) => !v)}
                    aria-label={
                      showSetupPassword ? 'Hide password' : 'Show password'
                    }
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-[#596270] hover:text-[#171C22] cursor-pointer"
                  >
                    {showSetupPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#171C22]">
                  Confirm Password *
                </label>
                <input
                  type={showSetupPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={setupConfirmPassword}
                  onChange={(e) => setSetupConfirmPassword(e.target.value)}
                  placeholder="Confirm your password"
                  className="w-full px-3.5 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-md bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Saving to Database...' : 'Save Admin Credentials'}
              </button>
            </form>
          </div>
        ) : activeMode === 'forgot' ? (
          <div className="space-y-6">
            <div className="text-center space-y-1.5">
              <h1 className="text-2xl sm:text-[28px] font-bold text-[#171C22]">
                Reset Password
              </h1>
              <p className="text-xs text-[#6B7280]">
                {envManaged
                  ? 'Credentials are currently managed via server Secrets (ADMIN_PASSCODE).'
                  : resetToken
                    ? 'Enter your new password before your temporary reset window expires.'
                    : 'Verify your username and recovery code to receive a 15-minute expiring reset token.'}
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!resetToken ? (
              <form onSubmit={handleVerifyResetCode} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#171C22]">
                    Username *
                  </label>
                  <input
                    type="text"
                    required
                    value={resetUsername}
                    onChange={(e) => setResetUsername(e.target.value)}
                    placeholder="Enter your Username"
                    className="w-full px-3.5 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#171C22]">
                    Recovery Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={recoveryCode}
                    onChange={(e) => setRecoveryCode(e.target.value)}
                    placeholder="RNW-XXXX-XXXX-XXXX"
                    className="w-full px-3.5 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] font-mono focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || envManaged}
                  className="w-full py-3 rounded-md bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting
                    ? 'Verifying Recovery Code...'
                    : 'Verify & Continue'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPasswordReset} className="space-y-4">
                <div
                  className={`p-3 rounded-lg border text-xs flex items-center justify-between ${
                    resetSecondsLeft > 0
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                      : 'bg-rose-50 border-rose-200 text-rose-700'
                  }`}
                >
                  <span className="font-medium">
                    {resetSecondsLeft > 0
                      ? 'Reset link expires in'
                      : 'Reset link expired'}
                  </span>
                  <span className="font-mono font-bold tabular-nums">
                    {`${String(Math.floor(resetSecondsLeft / 60)).padStart(
                      2,
                      '0'
                    )}:${String(resetSecondsLeft % 60).padStart(2, '0')}`}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#171C22]">
                    New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password (min 8 chars)"
                      className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={
                        showNewPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-[#596270] hover:text-[#171C22] cursor-pointer"
                    >
                      {showNewPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#171C22]">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Confirm new password"
                      className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      aria-label={
                        showConfirmPassword ? 'Hide password' : 'Show password'
                      }
                      className="absolute inset-y-0 right-0 px-3 flex items-center text-[#596270] hover:text-[#171C22] cursor-pointer"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {resetSecondsLeft > 0 ? (
                  <button
                    type="submit"
                    disabled={submitting || envManaged}
                    className="w-full py-3 rounded-md bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {submitting ? 'Updating Password...' : 'Update Password'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setResetToken('');
                      setResetExpiresAt(null);
                      setErrorMsg('');
                    }}
                    className="w-full py-3 rounded-md bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors cursor-pointer"
                  >
                    Request New Reset Link
                  </button>
                )}
              </form>
            )}

            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setResetToken('');
                  setResetExpiresAt(null);
                  setResetSecondsLeft(0);
                  setMode('login');
                }}
                className="inline-flex items-center gap-1.5 text-xs text-[#6B7280] hover:text-[#171C22] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Login</span>
              </button>
            </div>
          </div>
        ) : (
          /* STANDARD LOGIN VIEW (Matches uploaded mockup) */
          <div className="space-y-6">
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#171C22] text-center">
              Welcome Back
            </h1>

            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="login-username"
                  className="block text-xs font-semibold text-[#171C22]"
                >
                  Username *
                </label>
                <input
                  id="login-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter your Username"
                  className="w-full px-3.5 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#171C22]"
                >
                  Password *
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your Password"
                    className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#EAEAEA] rounded-md text-[#171C22] placeholder-[#8E8E8E] focus:outline-none focus:ring-2 focus:ring-[#ECC219]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute inset-y-0 right-0 px-3 flex items-center text-[#596270] hover:text-[#171C22] transition-colors cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#374151] cursor-pointer select-none pt-0.5">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-3.5 h-3.5 rounded border-[#D1D5DB] accent-[#ECC219]"
                />
                <span>Remember me</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-md bg-[#ECC219] hover:bg-[#DFB510] text-sm font-semibold text-[#171C22] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Signing In...' : 'Login'}
              </button>
            </form>

            {/* Only Forgot password? — no create account / signup option */}
            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setSuccessMsg('');
                  setResetUsername(username);
                  setMode('forgot');
                }}
                className="text-xs text-[#9CA3AF] hover:text-[#171C22] transition-colors cursor-pointer"
              >
                Forgot password?
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
