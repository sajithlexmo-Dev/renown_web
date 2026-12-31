'use client';

import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/AuthProvider';

export default function AdminAuthGate({
  children,
}: {
  children: React.ReactNode;
}) {
  const { loading, authenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#EFEFF6] flex items-center justify-center px-6 text-sm text-[#6B6E8A]">
        Verifying session...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#EFEFF6] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-white rounded-xl border border-[#E6E6F2] p-8 text-center space-y-4 shadow-[0_1px_3px_rgba(18,22,40,0.04)]">
          <div className="w-12 h-12 rounded-full bg-[#E6E8FE] text-[#5969FF] flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-[#2E3148]">
            Page Not Available
          </h1>
          <p className="text-xs text-[#6B6E8A] leading-relaxed">
            This area requires authorized studio access. Please return to the
            main website.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-[#5969FF] hover:bg-[#4756E6] rounded-lg transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return Home</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
