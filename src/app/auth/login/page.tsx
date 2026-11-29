'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Box, Lock, Mail, ArrowRight, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, loginAsDemo } = useAuth();

  const [email, setEmail] = useState('alex.mercer@northstartrading.com');
  const [password, setPassword] = useState('demo123456');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.error || 'Invalid email or password.');
        setIsLoading(false);
        return;
      }
      router.push('/dashboard');
    } catch {
      setError('An error occurred during authentication.');
      setIsLoading(false);
    }
  };

  const handleDemoLogin = () => {
    loginAsDemo();
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen bg-[#10213A] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#16A36A] to-[#22c55e] flex items-center justify-center shadow-lg shadow-[#16A36A]/20 group-hover:scale-105 transition-transform">
            <Box className="w-6 h-6 text-white stroke-[2.2]" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Stockora</span>
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-white">Sign in to your business</h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter your credentials or click 1-Click Demo Login to explore immediately.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-[#172B4D] py-8 px-6 sm:px-10 rounded-2xl shadow-2xl border border-slate-700/60 space-y-6">
          {/* Quick Demo 1-Click Banner */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-between gap-3">
            <div className="text-left">
              <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Demo Admin Access
              </span>
              <p className="text-[11px] text-slate-300 mt-0.5">Explore Northstar Trading Co. with full Owner role.</p>
            </div>
            <button
              onClick={handleDemoLogin}
              type="button"
              className="px-3 py-1.5 rounded-lg bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-bold shadow-xs shrink-0 transition-colors"
            >
              1-Click Login
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex.mercer@northstartrading.com"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#10213A] border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-300">Password</label>
                <Link
                  href="/auth/forgot-password"
                  className="text-[11px] text-[#16A36A] hover:underline font-semibold"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2 text-xs bg-[#10213A] border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 bg-[#16A36A] hover:bg-[#138e5c] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? 'Verifying Credentials...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="text-center pt-2 border-t border-slate-700/60 text-xs text-slate-400">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-emerald-400 font-semibold hover:underline">
              Create a new business
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

