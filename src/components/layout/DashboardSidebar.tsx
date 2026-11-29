'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import {
  LayoutDashboard,
  Package,
  Layers,
  Boxes,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
  ArrowLeftRight,
  BarChart3,
  Bell,
  Settings,
  Shield,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Box,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function DashboardSidebar() {
  const pathname = usePathname();
  const { user, activeBusiness, logout } = useAuth();
  const { unreadNotificationsCount } = useInventory();
  const [collapsed, setCollapsed] = useState(false);

  const navItems = [
    { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Products', href: '/dashboard/products', icon: Package },
    { name: 'Categories & Brands', href: '/dashboard/categories', icon: Layers },
    { name: 'Inventory & Stock', href: '/dashboard/inventory', icon: Boxes },
    { name: 'Purchases', href: '/dashboard/purchases', icon: ShoppingBag },
    { name: 'Sales & Invoices', href: '/dashboard/sales', icon: ShoppingCart },
    { name: 'Suppliers', href: '/dashboard/suppliers', icon: Truck },
    { name: 'Customers', href: '/dashboard/customers', icon: Users },
    { name: 'Warehouses', href: '/dashboard/warehouses', icon: Warehouse },
    { name: 'Stock Transfers', href: '/dashboard/transfers', icon: ArrowLeftRight },
    { name: 'Reports & Analytics', href: '/dashboard/reports', icon: BarChart3 },
    {
      name: 'Notifications',
      href: '/dashboard/notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    { name: 'Team & Roles', href: '/dashboard/team', icon: Shield },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  return (
    <aside
      className={cn(
        'relative bg-[#10213A] text-slate-300 flex flex-col border-r border-[#172B4D] transition-all duration-300 ease-in-out z-40 select-none min-h-screen',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Sidebar Header / Brand */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-[#172B4D]">
        <Link href="/dashboard" className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#16A36A] to-[#22c55e] flex items-center justify-center shrink-0 shadow-md shadow-[#16A36A]/20">
            <Box className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="overflow-hidden">
              <span className="text-lg font-bold text-white tracking-tight leading-tight block truncate">
                Stockora
              </span>
              <span className="text-[10px] text-emerald-400 font-medium block truncate">
                {activeBusiness?.name || 'Inventory SaaS'}
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#172B4D] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors group relative',
                isActive
                  ? 'bg-[#16A36A] text-white shadow-sm shadow-[#16A36A]/30'
                  : 'text-slate-300 hover:bg-[#172B4D] hover:text-white'
              )}
              title={collapsed ? item.name : undefined}
            >
              <Icon
                className={cn(
                  'w-5 h-5 shrink-0 transition-transform group-hover:scale-105',
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                )}
              />
              {!collapsed && <span className="truncate">{item.name}</span>}
              {item.badge !== undefined && (
                <span
                  className={cn(
                    'px-2 py-0.5 text-xs font-bold rounded-full',
                    collapsed
                      ? 'absolute top-1.5 right-1.5 w-2 h-2 p-0 bg-amber-400'
                      : 'ml-auto bg-amber-500 text-white'
                  )}
                >
                  {!collapsed && item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Sidebar Footer / User Profile */}
      <div className="p-3 border-t border-[#172B4D] bg-[#0c182a]">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#172B4D]/60 transition-colors">
          <div className="w-9 h-9 rounded-full bg-emerald-700/60 border border-emerald-500/40 flex items-center justify-center text-sm font-bold text-white shrink-0">
            {user?.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.fullName || 'Alex Mercer'}</p>
              <p className="text-[11px] text-slate-400 truncate capitalize">
                {user?.role || 'owner'} • {activeBusiness?.name || 'Northstar'}
              </p>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
