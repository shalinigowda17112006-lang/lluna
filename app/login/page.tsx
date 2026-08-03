'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShieldCheck, UserCheck, ArrowRight, Info } from 'lucide-react';
import { AtmosphericBgOrbs } from '@/components/bg-orbs';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('role') === 'admin' ? 'admin' : 'evaluator';

  const [activeTab, setActiveTab] = useState<'evaluator' | 'admin'>(initialTab);
  
  // Admin fields
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Evaluator field
  const [email, setEmail] = useState('');

  // State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'admin', username, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push(data.redirect || '/admin/dashboard');
        router.refresh();
      } else {
        setErrorMsg(data.error || 'Authentication failed');
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluatorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'evaluator', email }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        router.push(data.redirect || '/evaluator/dashboard');
        router.refresh();
      } else {
        setErrorMsg(data.error || 'Authentication failed');
      }
    } catch (err) {
      setErrorMsg('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="editorial-card p-8 sm:p-10 space-y-8 relative">
      {/* Header Title */}
      <div className="space-y-2 text-center">
        <h1 className="text-3xl sm:text-4xl font-serif text-ink tracking-tight font-medium">
          Welcome back
        </h1>
        <p className="text-sm text-ink-muted leading-relaxed">
          Sign in to access your evaluation workspace and rubrics.
        </p>
      </div>

      {/* Role Tab Selector */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-stone-100/80 rounded-xl border border-stone-200/60">
        <button
          type="button"
          onClick={() => {
            setActiveTab('evaluator');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'evaluator'
              ? 'bg-white text-ink shadow-minimal'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <UserCheck className="w-3.5 h-3.5" />
          Evaluator
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('admin');
            setErrorMsg(null);
          }}
          className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'admin'
              ? 'bg-white text-ink shadow-minimal'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          Admin
        </button>
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50/80 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fadeIn">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
          <div className="leading-normal">{errorMsg}</div>
        </div>
      )}

      {/* Evaluator Login Form */}
      {activeTab === 'evaluator' && (
        <form onSubmit={handleEvaluatorSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Registered Email Address
            </label>
            <input
              type="email"
              required
              placeholder="e.g. evaluator1@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/20 focus:border-stone-900 text-sm transition-all placeholder:text-stone-400 bg-stone-50/50"
            />
            <p className="text-[11px] text-ink-muted">
              Evaluators sign in using their registered email only. No password required.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-pill-primary py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <span>Sign in as Evaluator</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-2 text-center text-xs text-ink-muted">
            Demo emails: <span className="font-mono text-stone-700">evaluator1@college.edu</span>, <span className="font-mono text-stone-700">evaluator2@college.edu</span>
          </div>
        </form>
      )}

      {/* Admin Login Form */}
      {activeTab === 'admin' && (
        <form onSubmit={handleAdminSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Admin Username
            </label>
            <input
              type="text"
              required
              placeholder="e.g. admin"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/20 focus:border-stone-900 text-sm transition-all placeholder:text-stone-400 bg-stone-50/50"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-900/20 focus:border-stone-900 text-sm transition-all placeholder:text-stone-400 bg-stone-50/50"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-pill-primary py-3 text-sm flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <>
                <span>Sign in as Admin</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-2 text-center text-xs text-ink-muted">
            Default credentials: <span className="font-mono text-stone-700">admin</span> / <span className="font-mono text-stone-700">admin123</span>
          </div>
        </form>
      )}
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col justify-between p-6 sm:p-12 relative overflow-hidden">
      <AtmosphericBgOrbs />

      {/* Header Branding */}
      <header className="max-w-md w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="font-serif text-3xl font-bold tracking-tight text-ink">
            EvalTrack
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-stone-200 text-stone-700">
            College System
          </span>
        </div>
      </header>

      {/* Main Form Container wrapped in Suspense */}
      <main className="max-w-md w-full mx-auto my-auto pt-8 pb-12">
        <Suspense fallback={
          <div className="editorial-card p-10 text-center text-xs text-stone-400">
            Loading login workspace...
          </div>
        }>
          <LoginFormContent />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="max-w-md w-full mx-auto text-center text-xs text-ink-muted">
        EvalTrack Academic Evaluation Engine &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
