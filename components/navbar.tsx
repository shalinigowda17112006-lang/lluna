'use client';

import React from 'react';
import { Breadcrumbs } from './breadcrumbs';
import { LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface NavbarProps {
  role?: 'admin' | 'evaluator';
  userName?: string;
  userEmail?: string;
}

export function Navbar({ role, userName, userEmail }: NavbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (e) {
      window.location.href = '/login';
    }
  };

  return (
    <header className="sticky top-0 z-30 w-full bg-surface/90 backdrop-blur-md border-b border-editorial-hairline px-6 py-4 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left Brand & Breadcrumbs */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold tracking-tight text-ink">
              EvalTrack
            </span>
            <span className="text-[10px] uppercase font-semibold tracking-widest px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-stone-600">
              v1.0
            </span>
          </div>

          <div className="hidden md:block h-4 w-[1px] bg-stone-200" />
          <div className="hidden md:block">
            <Breadcrumbs />
          </div>
        </div>

        {/* Right User Info & Actions */}
        <div className="flex items-center gap-4">
          {role && (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-stone-50 border border-stone-200/80">
              {role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-stone-800" />
              ) : (
                <UserCheck className="w-4 h-4 text-stone-700" />
              )}
              <div className="text-xs">
                <span className="font-medium text-ink block leading-none capitalize">
                  {userName || (role === 'admin' ? 'Administrator' : 'Evaluator')}
                </span>
                {userEmail && (
                  <span className="text-[10px] text-ink-muted leading-none hidden sm:inline">
                    {userEmail}
                  </span>
                )}
              </div>
              <span
                className={`text-[9px] uppercase font-bold px-1.5 py-0.5 rounded ${
                  role === 'admin'
                    ? 'bg-stone-900 text-stone-100'
                    : 'bg-stone-200 text-stone-800'
                }`}
              >
                {role}
              </span>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="btn-pill-secondary text-xs px-3.5 py-1.5 flex items-center gap-1.5"
            title="Log Out"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}
