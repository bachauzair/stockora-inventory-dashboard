'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Box, Mail, ArrowRight, CheckCircle } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-[#10213A] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2.5 mb-4 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#16A36A] to-[#22c55e] flex items-center justify-center shadow-lg shadow-[#16A36A]/20">
            <Box className="w-6 h-6 text-white stroke-[2.2]" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">Stockora</span>
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-white">Reset your password</h2>
        <p className="mt-1 text-xs text-slate-400">
          We&apos;ll send a secure password reset link to your registered email address.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-[#172B4D] py-8 px-6 sm:px-10 rounded-2xl shadow-2xl border border-slate-700/60 space-y-5">
          {submitted ? (
            <div className="space-y-4 text-center">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-white">Reset Link Sent</h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                If an account exists for <strong className="text-white">{email}</strong>, you will receive an email instructions shortly.
              </p>
              <div className="pt-2">
                <Link
                  href="/auth/reset-password"
                  className="inline-block px-4 py-2 bg-[#16A36A] text-white text-xs font-semibold rounded-xl"
                >
                  Proceed to Reset Screen
                </Link>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Registered Email Address</label>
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

              <button
                type="submit"
                className="w-full py-2.5 px-4 bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
              >
                Send Password Reset Link
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          <div className="text-center pt-2 border-t border-slate-700/60 text-xs text-slate-400">
            Remembered your password?{' '}
            <Link href="/auth/login" className="text-emerald-400 font-semibold hover:underline">
              Return to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

