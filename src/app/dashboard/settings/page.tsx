'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import {
  Settings,
  Building,
  Boxes,
  ShoppingCart,
  ShoppingBag,
  RotateCcw,
  Check,
  AlertTriangle,
  User,
  Shield,
} from 'lucide-react';

export default function SettingsPage() {
  const { activeBusiness, user, updateUserProfile } = useAuth();
  const { updateBusinessSettings, resetDemoData } = useInventory();

  const [activeTab, setActiveTab] = useState<'business' | 'inventory' | 'sales' | 'profile' | 'demo'>('business');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Business settings state
  const [bizName, setBizName] = useState(activeBusiness?.name || 'Northstar Trading Co.');
  const [bizEmail, setBizEmail] = useState(activeBusiness?.email || 'ops@northstartrading.com');
  const [bizPhone, setBizPhone] = useState(activeBusiness?.phone || '+1 (555) 349-2810');
  const [bizAddress, setBizAddress] = useState(activeBusiness?.address || '1482 Industrial Parkway, Suite 400');
  const [bizCity, setBizCity] = useState(activeBusiness?.city || 'Chicago, IL');
  const [bizCountry, setBizCountry] = useState(activeBusiness?.country || 'United States');
  const [currency, setCurrency] = useState(activeBusiness?.currency || 'USD');
  const [currencySymbol, setCurrencySymbol] = useState(activeBusiness?.currencySymbol || '$');

  // Inventory settings state
  const [allowNegativeStock, setAllowNegativeStock] = useState(!!activeBusiness?.allowNegativeStock);

  // Sales settings state
  const [invoicePrefix, setInvoicePrefix] = useState(activeBusiness?.invoicePrefix || 'INV-2026');
  const [defaultTaxRate, setDefaultTaxRate] = useState(activeBusiness?.defaultTaxRate ?? 8.5);
  const [defaultPaymentMethod, setDefaultPaymentMethod] = useState(activeBusiness?.defaultPaymentMethod || 'Bank Transfer');

  // Purchase settings
  const [purchasePrefix, setPurchasePrefix] = useState(activeBusiness?.purchasePrefix || 'PO-2026');

  // Profile state
  const [fullName, setFullName] = useState(user?.fullName || 'Alex Mercer');
  const [userEmail, setUserEmail] = useState(user?.email || 'alex.mercer@northstartrading.com');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBusinessSettings({
      name: bizName,
      email: bizEmail,
      phone: bizPhone,
      address: bizAddress,
      city: bizCity,
      country: bizCountry,
      currency,
      currencySymbol,
      allowNegativeStock,
      invoicePrefix,
      defaultTaxRate: Number(defaultTaxRate),
      defaultPaymentMethod,
      purchasePrefix,
    });

    updateUserProfile({
      fullName,
      email: userEmail,
    });

    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleResetDemo = () => {
    if (confirm('Are you sure you want to reset all data back to the clean Northstar Trading Co. demo dataset?')) {
      resetDemoData();
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">System Settings & Preferences</h1>
        <p className="text-sm text-[#738096] mt-0.5">
          Configure business profile, inventory policies, invoice prefixes, and demo database state.
        </p>
      </div>

      {saveSuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#16A36A] text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4" />
          Settings successfully saved and applied across the system.
        </div>
      )}

      {/* Settings Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-[#E4E9F0] shadow-xs">
        <button
          onClick={() => setActiveTab('business')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'business' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          Business Profile
        </button>
        <button
          onClick={() => setActiveTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'inventory' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Boxes className="w-3.5 h-3.5" />
          Inventory Policies
        </button>
        <button
          onClick={() => setActiveTab('sales')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'sales' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          Sales & Invoicing
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'profile' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          User Profile
        </button>
        <button
          onClick={() => setActiveTab('demo')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeTab === 'demo' ? 'bg-amber-600 text-white' : 'text-amber-700 hover:bg-amber-50'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Demo Environment
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Tab 1: Business Profile */}
        {activeTab === 'business' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Business Identity</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={bizName}
                  onChange={(e) => setBizName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Email</label>
                <input
                  type="email"
                  required
                  value={bizEmail}
                  onChange={(e) => setBizEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={bizPhone}
                  onChange={(e) => setBizPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City & State</label>
                <input
                  type="text"
                  value={bizCity}
                  onChange={(e) => setBizCity(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
                <input
                  type="text"
                  value={bizAddress}
                  onChange={(e) => setBizAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Base Currency</label>
                <select
                  value={currency}
                  onChange={(e) => {
                    setCurrency(e.target.value);
                    setCurrencySymbol(e.target.value === 'EUR' ? '€' : e.target.value === 'GBP' ? '£' : '$');
                  }}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Country</label>
                <input
                  type="text"
                  value={bizCountry}
                  onChange={(e) => setBizCountry(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Inventory Policies */}
        {activeTab === 'inventory' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Inventory Safety & Negative Stock Policy</h3>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-900">Allow Negative Stock</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    When disabled, Stockora strictly halts any sales transaction or stock adjustment that would push warehouse quantity below zero.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={allowNegativeStock}
                  onChange={(e) => setAllowNegativeStock(e.target.checked)}
                  className="w-4 h-4 text-[#16A36A] rounded focus:ring-[#16A36A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Default Purchase Order Prefix</label>
              <input
                type="text"
                value={purchasePrefix}
                onChange={(e) => setPurchasePrefix(e.target.value)}
                className="w-full max-w-xs px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Tab 3: Sales & Invoicing */}
        {activeTab === 'sales' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Sales Billing & Invoicing Preferences</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Invoice Prefix</label>
                <input
                  type="text"
                  value={invoicePrefix}
                  onChange={(e) => setInvoicePrefix(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Default Tax Rate (%)</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={defaultTaxRate}
                  onChange={(e) => setDefaultTaxRate(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Default Payment Method</label>
                <select
                  value={defaultPaymentMethod}
                  onChange={(e) => setDefaultPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  <option value="Cash">Cash</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: User Profile */}
        {activeTab === 'profile' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Account & Security Profile</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Demo Environment */}
        {activeTab === 'demo' && (
          <div className="bg-white p-6 rounded-2xl border border-amber-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-slate-900 text-sm">Fictional Demo Environment (Northstar Trading Co.)</h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              This SaaS instance currently holds realistic fictional records for <strong>Northstar Trading Co.</strong> across 5 product categories, 20 catalog products with varying stock conditions (in stock, low stock, out of stock), sample suppliers, customers, completed sales, and stock movements.
            </p>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetDemo}
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs flex items-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Database to Clean Demo Baseline
              </button>
            </div>
          </div>
        )}

        {/* Submit */}
        {activeTab !== 'demo' && (
          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-bold rounded-xl shadow-sm transition-all"
            >
              Save Configuration
            </button>
          </div>
        )}
      </form>
    </div>
  );
}

