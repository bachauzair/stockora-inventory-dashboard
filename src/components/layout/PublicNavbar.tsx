'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Package, Menu, X, ArrowRight, ShieldCheck, Box } from 'lucide-react';

export function PublicNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-[#10213A]/95 backdrop-blur-md border-b border-[#172B4D]/60 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo & Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#16A36A] to-[#22c55e] flex items-center justify-center shadow-lg shadow-[#16A36A]/20 group-hover:scale-105 transition-transform">
              <Box className="w-6 h-6 text-white stroke-[2.2]" />
            </div>
            <div>
              <span className="text-2xl font-bold tracking-tight text-white font-sans flex items-center gap-1.5">
                Stockora
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#16A36A]/20 text-[#16A36A] font-medium border border-[#16A36A]/30">SaaS</span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">By Bemrix Digital</p>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <Link href="#features" className="hover:text-white transition-colors">Features</Link>
            <Link href="#how-it-works" className="hover:text-white transition-colors">How It Works</Link>
            <Link href="#benefits" className="hover:text-white transition-colors">Benefits</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
            <Link href="#faq" className="hover:text-white transition-colors">FAQ</Link>
          </nav>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-sm font-medium text-slate-300 hover:text-white transition-colors px-4 py-2"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-[#16A36A] hover:bg-[#138e5c] text-white text-sm font-semibold px-5 py-2.5 rounded-lg shadow-md shadow-[#16A36A]/25 transition-all hover:shadow-lg hover:shadow-[#16A36A]/35"
            >
              Launch Demo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-[#172B4D]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-[#10213A] border-b border-[#172B4D] px-4 pt-3 pb-6 space-y-3">
          <Link
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-[#172B4D]"
          >
            Features
          </Link>
          <Link
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-[#172B4D]"
          >
            How It Works
          </Link>
          <Link
            href="#benefits"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-[#172B4D]"
          >
            Benefits
          </Link>
          <Link
            href="#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-[#172B4D]"
          >
            Pricing
          </Link>
          <Link
            href="#faq"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-md text-base font-medium text-slate-200 hover:bg-[#172B4D]"
          >
            FAQ
          </Link>
          <div className="pt-4 border-t border-[#172B4D] flex flex-col gap-2">
            <Link
              href="/auth/login"
              className="w-full text-center py-2.5 rounded-lg border border-slate-700 text-slate-200 font-medium"
            >
              Sign In
            </Link>
            <Link
              href="/dashboard"
              className="w-full text-center py-2.5 rounded-lg bg-[#16A36A] text-white font-semibold flex items-center justify-center gap-2"
            >
              Launch Live App
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-[#10213A] text-slate-400 border-t border-[#172B4D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#16A36A] flex items-center justify-center text-white">
                <Box className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white">Stockora</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Know Your Stock. Control Your Business. Complete inventory operations for retail, wholesale, distributors, and warehouses.
            </p>
            <div className="pt-2">
              <p className="text-xs text-slate-400">
                Crafted with precision by <span className="text-white font-semibold">Bemrix Digital</span>.
              </p>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Product</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="#features" className="hover:text-white transition-colors">Inventory Tracking</Link></li>
              <li><Link href="#features" className="hover:text-white transition-colors">Purchase Management</Link></li>
              <li><Link href="#features" className="hover:text-white transition-colors">Sales & Invoicing</Link></li>
              <li><Link href="#features" className="hover:text-white transition-colors">Multi-Warehouse</Link></li>
              <li><Link href="#features" className="hover:text-white transition-colors">Analytics & Reporting</Link></li>
            </ul>
          </div>

          {/* Solutions links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Solutions</h3>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-slate-300">Retail Stores</span></li>
              <li><span className="text-slate-300">Wholesale Distributors</span></li>
              <li><span className="text-slate-300">Distribution Centers</span></li>
              <li><span className="text-slate-300">Multi-Location Warehouses</span></li>
              <li><span className="text-slate-300">E-commerce Stock Control</span></li>
            </ul>
          </div>

          {/* Legal and Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-4">Company & Legal</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="#faq" className="hover:text-white transition-colors">Knowledge Base & FAQ</Link></li>
              <li><Link href="/auth/login" className="hover:text-white transition-colors">Customer Portal</Link></li>
              <li><span className="text-slate-400">Privacy Policy</span></li>
              <li><span className="text-slate-400">Terms of Service</span></li>
              <li><span className="text-slate-400">Security Architecture</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#172B4D] flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-4">
          <p>© 2026 Stockora. All rights reserved. Built by Bemrix Digital.</p>
          <div className="flex items-center gap-6">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              All Systems Operational
            </span>
            <span>Enterprise Grade Security</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
