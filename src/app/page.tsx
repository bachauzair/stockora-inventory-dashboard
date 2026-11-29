'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { PublicNavbar, PublicFooter } from '@/components/layout/PublicNavbar';
import {
  Package,
  Layers,
  Boxes,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Warehouse,
  BarChart3,
  Bell,
  ArrowRight,
  CheckCircle,
  ShieldCheck,
  ChevronDown,
  Sparkles,
  Zap,
  Check,
  Store,
  Building2,
  Box,
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const features = [
    {
      icon: Boxes,
      title: 'Inventory Tracking',
      desc: 'Real-time multi-location quantities with permanent stock movement records and physical reconciliation.',
    },
    {
      icon: Package,
      title: 'Product Management',
      desc: 'Centralized catalog with automatic SKU generation, barcode printing, unit measurements, and margins.',
    },
    {
      icon: ShoppingBag,
      title: 'Purchase Orders',
      desc: 'Procure stock from suppliers with structured delivery receiving that increments stock only when arrived.',
    },
    {
      icon: ShoppingCart,
      title: 'Sales & Invoicing',
      desc: 'Point-of-sale and wholesale orders with stock deduction safety checks and professional printable invoices.',
    },
    {
      icon: Truck,
      title: 'Supplier Management',
      desc: 'Track vendor directories, payment terms, and lifetime purchase volumes across all warehouse locations.',
    },
    {
      icon: Warehouse,
      title: 'Multi-Warehouse',
      desc: 'Manage distribution hubs and regional staging depots with inter-warehouse stock transfer tracking.',
    },
    {
      icon: BarChart3,
      title: 'Business Analytics',
      desc: 'Transparent gross profit calculations based on historical item cost snapshots, not misleading revenue.',
    },
    {
      icon: Bell,
      title: 'Low Stock Alerts',
      desc: 'Automated notification thresholds trigger reorder suggestions before critical products run out.',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Add products & suppliers',
      desc: 'Import your master catalog, define unit costs, configure warehouse facilities, and invite team members.',
    },
    {
      step: '02',
      title: 'Record purchases & sales',
      desc: 'Receive supplier shipments into inventory and fulfill customer orders with automatic stock deductions.',
    },
    {
      step: '03',
      title: 'Monitor stock & performance',
      desc: 'Track real-time stock valuation, receive low-inventory alerts, and review transparent gross profit reports.',
    },
  ];

  const benefits = [
    'Eliminate costly stockouts and overstocking mistakes',
    'Full transparency into true product profitability & COGS',
    'Streamlined inter-warehouse shipments with in-transit logging',
    'Prevent double-receiving and duplicate transaction submissions',
    'Role-based permissions separating owners, managers, and staff',
    'Comprehensive CSV and audit ledger export for accountants',
  ];

  const faqs = [
    {
      q: 'What is Stockora?',
      a: 'Stockora is a complete, modern inventory and stock management SaaS platform built by Bemrix Digital. It enables retail stores, wholesalers, distributors, and warehouses to control stock, process purchases and sales, and understand business financials from one unified platform.',
    },
    {
      q: 'Who is Stockora designed for?',
      a: 'Stockora is crafted specifically for small-to-medium retail stores, wholesale suppliers, distribution centers, multi-location warehouses, and growing commercial enterprises that need reliable stock accuracy.',
    },
    {
      q: 'Can I manage multiple warehouse locations?',
      a: 'Yes. Stockora has native multi-warehouse support. You can assign stock per facility, manage facility managers, and execute Stock Transfers with dispatch tracking and receipt confirmations.',
    },
    {
      q: 'How does Stockora calculate Gross Profit?',
      a: 'Stockora calculates gross profit as Gross Revenue minus Cost of Goods Sold (COGS). When each sale is completed, historical unit cost snapshots are frozen in time, ensuring accurate profit margins regardless of future catalog price edits.',
    },
    {
      q: 'Can I export reports and invoices?',
      a: 'Yes. All data tables, valuation ledgers, sales orders, and movement histories can be exported directly to standard CSV formats. Invoices and purchase orders feature clean, dedicated print layouts.',
    },
    {
      q: 'Is my business data secure?',
      a: 'Stockora provides complete multi-business data isolation, strict role-based access control, and PostgreSQL Row-Level Security (RLS) policies.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F7FA] flex flex-col font-sans">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#10213A] to-[#172B4D] text-white pt-16 pb-24 lg:pt-24 lg:pb-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Inventory Operations</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-white">
                Take Control of Your Inventory.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#16A36A] to-emerald-300">
                  Grow Your Business.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Manage products, track stock, control purchases, monitor sales, and understand your business performance — all from one simple platform.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <Link
                  href="/dashboard"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#16A36A] hover:bg-[#138e5c] text-white text-base font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-[#16A36A]/30 transition-all hover:scale-[1.02]"
                >
                  Start Free Demo
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="#features"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-base font-semibold px-6 py-3.5 rounded-xl border border-slate-700 transition-colors"
                >
                  Explore Features
                </Link>
              </div>

              <div className="pt-4 flex items-center justify-center lg:justify-start gap-6 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>Instant 1-Click Exploration</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>No Credit Card Required</span>
                </div>
              </div>
            </div>

            {/* Right Product Preview Mockup */}
            <div className="lg:col-span-6 relative">
              <div className="relative mx-auto rounded-2xl bg-[#0c182a] p-3 shadow-2xl border border-slate-700/60 ring-1 ring-white/10">
                {/* Window header */}
                <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
                    <span className="ml-2 font-mono text-[11px] text-slate-400">stockora.app/dashboard</span>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-semibold px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                    Live Demo
                  </span>
                </div>

                {/* Dashboard preview interior */}
                <div className="p-4 space-y-4 bg-[#10213A] rounded-b-xl text-left">
                  {/* Top Stats */}
                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-[#172B4D] p-3 rounded-xl border border-slate-700/50">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Stock Value</span>
                      <span className="text-lg font-bold text-white font-mono">$17,295.00</span>
                      <span className="text-[10px] text-emerald-400 block mt-0.5">20 SKUs Active</span>
                    </div>
                    <div className="bg-[#172B4D] p-3 rounded-xl border border-slate-700/50">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Sales</span>
                      <span className="text-lg font-bold text-[#16A36A] font-mono">$8,521.23</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">Orders fulfilled</span>
                    </div>
                    <div className="bg-[#172B4D] p-3 rounded-xl border border-slate-700/50">
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">Low Stock</span>
                      <span className="text-lg font-bold text-amber-400">4 Items</span>
                      <span className="text-[10px] text-amber-400/80 block mt-0.5">Reorder soon</span>
                    </div>
                  </div>

                  {/* Sample table snippet */}
                  <div className="bg-[#172B4D] rounded-xl border border-slate-700/50 overflow-hidden text-xs">
                    <div className="p-2.5 border-b border-slate-700 text-slate-300 font-bold flex justify-between items-center">
                      <span>Warehouse Stock Overview</span>
                      <span className="text-[10px] text-slate-400 font-normal">Central Hub (WH-MAIN)</span>
                    </div>
                    <div className="divide-y divide-slate-800 text-[11px]">
                      <div className="p-2 flex justify-between items-center">
                        <span className="text-slate-200 font-medium">Voltix Apex Pro ANC Headphones</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                          64 In Stock
                        </span>
                      </div>
                      <div className="p-2 flex justify-between items-center">
                        <span className="text-slate-200 font-medium">Voltix SoundBar 120W Dolby</span>
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 font-bold">
                          4 Low Stock
                        </span>
                      </div>
                      <div className="p-2 flex justify-between items-center">
                        <span className="text-slate-200 font-medium">AeroHome Aromatherapy Diffuser</span>
                        <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-400 font-bold">
                          0 Out of Stock
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Business Section */}
      <section className="py-12 bg-white border-b border-[#E4E9F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-bold uppercase tracking-wider text-slate-400 mb-6">
            Engineered For Modern Business Models Across Industries
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 text-center">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <Store className="w-6 h-6 text-[#16A36A] mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-800 block">Retail Stores</span>
              <span className="text-[10px] text-slate-500">Boutiques & Shops</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <Building2 className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-800 block">Wholesalers</span>
              <span className="text-[10px] text-slate-500">Bulk Distribution</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <Truck className="w-6 h-6 text-indigo-600 mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-800 block">Distributors</span>
              <span className="text-[10px] text-slate-500">Regional Supply</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60">
              <Warehouse className="w-6 h-6 text-amber-600 mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-800 block">Warehouses</span>
              <span className="text-[10px] text-slate-500">Multi-Facility Hubs</span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/60 col-span-2 sm:col-span-1">
              <Zap className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
              <span className="text-xs font-bold text-slate-800 block">Growing SMBs</span>
              <span className="text-[10px] text-slate-500">Fast Scaling Teams</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
            Enterprise Feature Suite
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172B4D] mt-3">
            Everything Required to Manage Modern Inventory
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-3">
            From raw goods procurement to point-of-sale customer billing, Stockora provides structured business operations with zero guesswork.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <div
                key={i}
                className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-[#16A36A] hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#16A36A] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Icon className="w-6 h-6 stroke-[2.2]" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{f.title}</h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How it Works Section */}
      <section id="how-it-works" className="py-20 bg-white border-y border-[#E4E9F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A]">
              Simple Three-Step Workflow
            </span>
            <h2 className="text-3xl font-extrabold text-[#172B4D] mt-2">How Stockora Powers Your Operations</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, idx) => (
              <div key={idx} className="relative p-6 rounded-2xl bg-[#F5F7FA] border border-[#E4E9F0]">
                <span className="text-3xl font-black font-mono text-[#16A36A] opacity-80 block mb-3">
                  {s.step}
                </span>
                <h3 className="text-base font-bold text-slate-900">{s.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="benefits" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              Measurable Business ROI
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#172B4D] leading-tight">
              Designed to Save Hours Every Day & Prevent Stockout Losses
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Traditional spreadsheets lead to duplicate entries, forgotten reorders, and lost revenue. Stockora puts permanent audit ledgers and automated checks at your fingertips.
            </p>

            <div className="space-y-3 pt-2">
              {benefits.map((b, idx) => (
                <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm font-semibold text-slate-800">
                  <div className="w-5 h-5 rounded-full bg-emerald-100 text-[#16A36A] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span>{b}</span>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#172B4D] hover:bg-[#10213A] text-white text-xs font-bold rounded-xl transition-all"
              >
                Explore Live Demo Environment
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 bg-gradient-to-tr from-[#172B4D] to-[#10213A] p-8 rounded-3xl text-white shadow-xl space-y-6">
            <h3 className="text-xl font-bold">Stockora Integrity Guarantee</h3>
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="font-bold text-white block mb-1">True Historical Accounting</span>
                Sales snapshot unit costs at fulfillment time so retroactive supplier price changes never warp historical profit reporting.
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="font-bold text-white block mb-1">Non-Destructive Product Archival</span>
                Never delete historical items tied to purchases or customer receipts. Safe archival keeps transaction logs 100% auditable.
              </div>
              <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                <span className="font-bold text-white block mb-1">Negative Stock Prevention</span>
                Strict system controls prevent accidental overselling unless business settings explicitly allow negative stock overrides.
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section (Demo Pricing Plans) */}
      <section id="pricing" className="py-20 bg-white border-t border-[#E4E9F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A]">
              Transparent Pricing
            </span>
            <h2 className="text-3xl font-extrabold text-[#172B4D] mt-2">Plans Built For Every Business Stage</h2>
            <p className="text-xs text-slate-500 mt-2">
              (Sample demonstration pricing for preview and SaaS testing. No payment required to test.)
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Starter Plan */}
            <div className="p-8 rounded-2xl bg-[#F5F7FA] border border-[#E4E9F0] flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Starter</h3>
                <p className="text-xs text-slate-500 mt-1">Single store or independent boutique.</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-[#172B4D]">$49</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Single warehouse location</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Up to 500 product SKUs</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Basic sales & purchase tracking</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Standard PDF invoice exports</li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/auth/signup"
                  className="w-full text-center block py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-white transition-colors"
                >
                  Start with Starter
                </Link>
              </div>
            </div>

            {/* Business Plan (Featured) */}
            <div className="p-8 rounded-2xl bg-gradient-to-b from-[#10213A] to-[#172B4D] text-white border-2 border-[#16A36A] shadow-xl flex flex-col justify-between relative">
              <div className="absolute -top-3.5 right-6 px-3 py-1 rounded-full bg-[#16A36A] text-white text-[11px] font-bold uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Business</h3>
                <p className="text-xs text-slate-300 mt-1">Wholesalers, distributors & multi-store brands.</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$129</span>
                  <span className="text-xs text-slate-300"> / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-200">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Unlimited warehouses & facilities</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Up to 10,000 product SKUs</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Inter-facility Stock Transfers</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Transparent Gross Profit & COGS</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Automated low-stock email alerts</li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/dashboard"
                  className="w-full text-center block py-3 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-bold shadow-md transition-all"
                >
                  Launch Full Demo
                </Link>
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="p-8 rounded-2xl bg-[#F5F7FA] border border-[#E4E9F0] flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Enterprise</h3>
                <p className="text-xs text-slate-500 mt-1">High-volume logistics & supply chain operators.</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-[#172B4D]">$299</span>
                  <span className="text-xs text-slate-400"> / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-700">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Unlimited SKUs & transactions</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Custom user roles & RBAC hierarchy</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Dedicated Supabase/PostgreSQL schema</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> Direct API and webhook integration</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#16A36A]" /> 24/7 Priority engineering SLA</li>
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/auth/signup"
                  className="w-full text-center block py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-white transition-colors"
                >
                  Contact Bemrix Sales
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-[#16A36A]">Got Questions?</span>
          <h2 className="text-3xl font-extrabold text-[#172B4D] mt-2">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden transition-all"
              >
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full p-5 text-left flex items-center justify-between text-sm font-bold text-slate-900 hover:text-[#16A36A] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${isOpen ? 'rotate-180 text-[#16A36A]' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Call To Action Banner */}
      <section className="py-16 bg-[#172B4D] text-white">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl font-extrabold">Ready to modernize your inventory?</h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto leading-relaxed">
            Experience the complete platform today with realistic pre-configured business data for Northstar Trading Co.
          </p>
          <div className="pt-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 bg-[#16A36A] hover:bg-[#138e5c] text-white font-bold px-8 py-3.5 rounded-xl shadow-lg transition-transform hover:scale-105 text-sm"
            >
              Open Live Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
