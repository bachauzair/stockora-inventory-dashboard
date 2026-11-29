'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import {
  Search,
  Bell,
  HelpCircle,
  Building2,
  ChevronDown,
  User,
  Settings,
  LogOut,
  Plus,
  Check,
  AlertTriangle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { GlobalSearchModal } from './GlobalSearchModal';
import { formatDateTime } from '@/lib/utils';

export function DashboardNavbar() {
  const { user, activeBusiness, businesses, switchBusiness, createBusiness, logout } = useAuth();
  const { notifications, unreadNotificationsCount, markNotificationAsRead, markAllNotificationsAsRead, resetDemoData } = useInventory();

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isBizMenuOpen, setIsBizMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [newBizModalOpen, setNewBizModalOpen] = useState(false);
  const [newBizName, setNewBizName] = useState('');
  const [newBizCategory, setNewBizCategory] = useState('Retail & Wholesale');

  const handleCreateBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBizName.trim()) return;
    createBusiness(newBizName.trim(), newBizCategory);
    setNewBizName('');
    setNewBizModalOpen(false);
    setIsBizMenuOpen(false);
  };

  return (
    <>
      <header className="h-16 bg-white border-b border-[#E4E9F0] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
        {/* Left: Quick Search Button */}
        <div className="flex items-center gap-3 w-72 sm:w-96">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-2 bg-[#F5F7FA] hover:bg-slate-100 border border-[#E4E9F0] rounded-xl text-slate-400 hover:text-slate-600 transition-colors text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Search className="w-4 h-4 text-slate-400" />
              <span>Search products, SKUs, invoices...</span>
            </div>
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 bg-white border border-slate-200 rounded shadow-xs">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Business Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsBizMenuOpen(!isBizMenuOpen);
                setIsNotifOpen(false);
                setIsUserMenuOpen(false);
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E4E9F0] bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
            >
              <Building2 className="w-4 h-4 text-[#16A36A]" />
              <span className="max-w-[130px] truncate">{activeBusiness?.name || 'Select Business'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isBizMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Businesses
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {businesses.map((b) => (
                    <button
                      key={b.id}
                      onClick={() => {
                        switchBusiness(b.id);
                        setIsBizMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-50 transition-colors"
                    >
                      <div className="truncate pr-2">
                        <span className="font-semibold text-slate-800 block truncate">{b.name}</span>
                        <span className="text-slate-400 text-[10px]">{b.category}</span>
                      </div>
                      {b.id === activeBusiness?.id && <Check className="w-4 h-4 text-[#16A36A] shrink-0" />}
                    </button>
                  ))}
                </div>
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    onClick={() => {
                      setNewBizModalOpen(true);
                      setIsBizMenuOpen(false);
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-[#16A36A] font-semibold flex items-center gap-2 hover:bg-emerald-50 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Another Business
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Quick Demo Reset Helper Button */}
          <button
            onClick={() => {
              if (confirm('Reset demo data to default Northstar Trading Co. baseline? All your recent modifications will be restored to clean demo state.')) {
                resetDemoData();
              }
            }}
            title="Reset Demo Data"
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo</span>
          </button>

          {/* Help Modal Trigger */}
          <button
            onClick={() => setIsHelpOpen(true)}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            title="Help & Shortcuts"
          >
            <HelpCircle className="w-5 h-5" />
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsNotifOpen(!isNotifOpen);
                setIsBizMenuOpen(false);
                setIsUserMenuOpen(false);
              }}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200 py-3 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800 text-sm">Notifications</span>
                    {unreadNotificationsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-[#16A36A] font-bold text-xs">
                        {unreadNotificationsCount} new
                      </span>
                    )}
                  </div>
                  {unreadNotificationsCount > 0 && (
                    <button
                      onClick={markAllNotificationsAsRead}
                      className="text-xs text-[#16A36A] hover:underline font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-slate-50">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-slate-400 text-xs">No notifications yet.</div>
                  ) : (
                    notifications.slice(0, 6).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationAsRead(n.id)}
                        className={`p-3 text-left hover:bg-slate-50 transition-colors cursor-pointer flex gap-3 ${
                          !n.read ? 'bg-emerald-50/40' : ''
                        }`}
                      >
                        <div className="mt-0.5">
                          {n.type === 'low_stock' || n.type === 'out_of_stock' ? (
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                          ) : (
                            <Check className="w-4 h-4 text-[#16A36A]" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-semibold ${!n.read ? 'text-slate-900' : 'text-slate-700'}`}>
                            {n.title}
                          </p>
                          <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                          <span className="text-[10px] text-slate-400 mt-1 block">
                            {formatDateTime(n.createdAt)}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="pt-2 px-4 border-t border-slate-100 text-center">
                  <Link
                    href="/dashboard/notifications"
                    onClick={() => setIsNotifOpen(false)}
                    className="text-xs font-semibold text-[#16A36A] hover:underline"
                  >
                    View All Notifications
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* User Profile Avatar Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setIsUserMenuOpen(!isUserMenuOpen);
                setIsBizMenuOpen(false);
                setIsNotifOpen(false);
              }}
              className="flex items-center gap-2 p-1 pl-2 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#10213A] text-white flex items-center justify-center text-xs font-bold">
                {user?.fullName?.charAt(0) || 'A'}
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">{user?.fullName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
                </div>

                <div className="py-1">
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <Settings className="w-4 h-4 text-slate-400" />
                    Business Settings
                  </Link>
                  <Link
                    href="/dashboard/team"
                    onClick={() => setIsUserMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <User className="w-4 h-4 text-slate-400" />
                    Team & Roles
                  </Link>
                </div>

                <div className="border-t border-slate-100 pt-1">
                  <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium"
                  >
                    <LogOut className="w-4 h-4 text-rose-500" />
                    Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Palette Modal */}
      <GlobalSearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Quick Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2 text-slate-900 font-bold">
                <Sparkles className="w-5 h-5 text-[#16A36A]" />
                Stockora Quick Guide
              </div>
              <button onClick={() => setIsHelpOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <div className="space-y-3 text-xs text-slate-600 leading-relaxed">
              <p>
                <strong>Stock Accuracy:</strong> Every inventory level change automatically updates permanent stock movements.
              </p>
              <p>
                <strong>Purchasing:</strong> PO drafts do not increase inventory. Only marking an order as <em>Received</em> credits warehouse stock.
              </p>
              <p>
                <strong>Sales & Invoicing:</strong> Completing a sale automatically verifies available stock, prevents overselling (unless negative stock is enabled in Settings), and generates printable invoices.
              </p>
              <p>
                <strong>Multi-Warehouse:</strong> Use Stock Transfers to move items between warehouses with dispatch and receipt validation.
              </p>
            </div>
            <div className="pt-2 text-right">
              <button
                onClick={() => setIsHelpOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#16A36A] text-white text-xs font-semibold hover:bg-[#138e5c]"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Business Modal */}
      {newBizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Add New Business</h3>
              <button onClick={() => setNewBizModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>
            <form onSubmit={handleCreateBusiness} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Business Name</label>
                <input
                  type="text"
                  required
                  value={newBizName}
                  onChange={(e) => setNewBizName(e.target.value)}
                  placeholder="e.g. Apex Hardware Supplies"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Industry / Category</label>
                <input
                  type="text"
                  value={newBizCategory}
                  onChange={(e) => setNewBizCategory(e.target.value)}
                  placeholder="e.g. Retail, Wholesale, Warehousing"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewBizModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  Create Business
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
