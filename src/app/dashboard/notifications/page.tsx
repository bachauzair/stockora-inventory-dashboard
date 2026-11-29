'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import {
  Bell,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Truck,
  ShoppingCart,
  ShoppingBag,
  Check,
  Filter,
} from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { NotificationType } from '@/types';

export default function NotificationsPage() {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
  } = useInventory();

  const [filterType, setFilterType] = useState<string>('all');

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === 'all') return true;
    if (filterType === 'stock') return n.type === 'low_stock' || n.type === 'out_of_stock';
    if (filterType === 'orders') return n.type === 'purchase_received' || n.type === 'sale_completed';
    if (filterType === 'transfers') return n.type === 'transfer_in_transit' || n.type === 'transfer_received';
    return true;
  });

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'low_stock':
        return <AlertTriangle className="w-5 h-5 text-amber-500" />;
      case 'out_of_stock':
        return <XCircle className="w-5 h-5 text-rose-500" />;
      case 'purchase_received':
        return <ShoppingBag className="w-5 h-5 text-[#16A36A]" />;
      case 'sale_completed':
        return <ShoppingCart className="w-5 h-5 text-blue-500" />;
      case 'transfer_in_transit':
      case 'transfer_received':
        return <Truck className="w-5 h-5 text-indigo-500" />;
      default:
        return <Bell className="w-5 h-5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Notification Center</h1>
            {unreadNotificationsCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-[#16A36A]">
                {unreadNotificationsCount} unread
              </span>
            )}
          </div>
          <p className="text-sm text-[#738096] mt-0.5">
            Operational alerts, automated inventory threshold warnings, and receipt confirmations.
          </p>
        </div>

        {unreadNotificationsCount > 0 && (
          <button
            onClick={markAllNotificationsAsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4E9F0] hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors"
          >
            <Check className="w-4 h-4 text-[#16A36A]" />
            Mark All as Read
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 bg-white p-2 rounded-2xl border border-[#E4E9F0] shadow-xs">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'all' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          All Alerts ({notifications.length})
        </button>
        <button
          onClick={() => setFilterType('stock')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'stock' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Stock Thresholds
        </button>
        <button
          onClick={() => setFilterType('orders')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'orders' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Purchases & Orders
        </button>
        <button
          onClick={() => setFilterType('transfers')}
          className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
            filterType === 'transfers' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Transfers
        </button>
      </div>

      {/* Notifications List */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden divide-y divide-slate-100">
        {filteredNotifications.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <Bell className="w-10 h-10 mx-auto text-slate-300 mb-2" />
            <p className="text-sm font-semibold text-slate-600">No notifications found</p>
            <p className="text-xs text-slate-400 mt-1">You are all caught up on all warehouse and order alerts.</p>
          </div>
        ) : (
          filteredNotifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationAsRead(n.id)}
              className={`p-4 flex items-start gap-4 transition-colors cursor-pointer hover:bg-slate-50 ${
                !n.read ? 'bg-emerald-50/30' : ''
              }`}
            >
              <div className="p-2.5 rounded-xl bg-slate-100 shrink-0 mt-0.5">
                {getNotificationIcon(n.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-xs font-bold ${!n.read ? 'text-slate-900' : 'text-slate-700'}`}>
                    {n.title}
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {formatDateTime(n.createdAt)}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
              </div>

              {!n.read && (
                <div className="w-2.5 h-2.5 rounded-full bg-[#16A36A] mt-2 shrink-0" title="Unread" />
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

