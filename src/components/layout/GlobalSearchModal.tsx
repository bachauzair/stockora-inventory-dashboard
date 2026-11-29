'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useInventory } from '@/context/InventoryContext';
import { Search, X, Package, Users, Truck, ShoppingCart, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function GlobalSearchModal({ isOpen, onClose }: GlobalSearchModalProps) {
  const router = useRouter();
  const { products, customers, suppliers, sales, purchases } = useInventory();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  // Handle Ctrl+K / Cmd+K escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmed = query.trim().toLowerCase();

  // Search Results
  const matchingProducts = trimmed
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.sku.toLowerCase().includes(trimmed) ||
          (p.barcode && p.barcode.toLowerCase().includes(trimmed)) ||
          (p.categoryName && p.categoryName.toLowerCase().includes(trimmed))
      ).slice(0, 5)
    : [];

  const matchingCustomers = trimmed
    ? customers.filter(
        (c) =>
          c.fullName.toLowerCase().includes(trimmed) ||
          (c.companyName && c.companyName.toLowerCase().includes(trimmed)) ||
          c.email.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const matchingSuppliers = trimmed
    ? suppliers.filter(
        (s) =>
          s.name.toLowerCase().includes(trimmed) ||
          s.companyName.toLowerCase().includes(trimmed) ||
          s.email.toLowerCase().includes(trimmed)
      ).slice(0, 3)
    : [];

  const matchingSales = trimmed
    ? sales.filter(
        (s) =>
          s.saleNumber.toLowerCase().includes(trimmed) ||
          s.customerName.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const matchingPurchases = trimmed
    ? purchases.filter(
        (p) =>
          p.purchaseNumber.toLowerCase().includes(trimmed) ||
          p.supplierName.toLowerCase().includes(trimmed)
      ).slice(0, 4)
    : [];

  const totalResults =
    matchingProducts.length +
    matchingCustomers.length +
    matchingSuppliers.length +
    matchingSales.length +
    matchingPurchases.length;

  const handleSelect = (url: string) => {
    onClose();
    router.push(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-200 bg-slate-50">
          <Search className="w-5 h-5 text-slate-400 mr-3" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products, SKUs, customers, suppliers, invoices, POs..."
            className="w-full bg-transparent text-slate-800 placeholder-slate-400 text-base focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[11px] font-semibold text-slate-500 bg-slate-200 rounded">
            ESC
          </kbd>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
          {!trimmed && (
            <div className="py-8 text-center text-slate-400">
              <Package className="w-8 h-8 mx-auto mb-2 text-slate-300" />
              <p className="text-sm">Type to search anything in your inventory & business records.</p>
              <div className="flex justify-center gap-2 mt-4 text-xs text-slate-500">
                <span className="px-2 py-1 bg-slate-100 rounded">Products</span>
                <span className="px-2 py-1 bg-slate-100 rounded">SKUs</span>
                <span className="px-2 py-1 bg-slate-100 rounded">Customers</span>
                <span className="px-2 py-1 bg-slate-100 rounded">Invoices</span>
                <span className="px-2 py-1 bg-slate-100 rounded">Purchase Orders</span>
              </div>
            </div>
          )}

          {trimmed && totalResults === 0 && (
            <div className="py-8 text-center text-slate-400">
              <p className="text-sm">No results found for &ldquo;{query}&rdquo;.</p>
            </div>
          )}

          {/* Products */}
          {matchingProducts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Package className="w-3.5 h-3.5 text-[#16A36A]" />
                Products ({matchingProducts.length})
              </div>
              <div className="space-y-1">
                {matchingProducts.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => handleSelect('/dashboard/products')}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-[#16A36A] flex items-center gap-2">
                        {p.name}
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 font-mono text-slate-600">
                          {p.sku}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Category: {p.categoryName} • Stock: {p.totalQuantity} {p.unit}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-slate-900">{formatCurrency(p.sellingPrice)}</span>
                      <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#16A36A] ml-2 inline-block opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Customers */}
          {matchingCustomers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Users className="w-3.5 h-3.5 text-blue-500" />
                Customers ({matchingCustomers.length})
              </div>
              <div className="space-y-1">
                {matchingCustomers.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleSelect('/dashboard/customers')}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-blue-600">
                        {c.fullName}
                      </div>
                      <div className="text-xs text-slate-500">{c.email} • {c.companyName || 'Individual'}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Suppliers */}
          {matchingSuppliers.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <Truck className="w-3.5 h-3.5 text-indigo-500" />
                Suppliers ({matchingSuppliers.length})
              </div>
              <div className="space-y-1">
                {matchingSuppliers.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleSelect('/dashboard/suppliers')}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600">
                        {s.name}
                      </div>
                      <div className="text-xs text-slate-500">{s.email} • {s.companyName}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Sales Invoices */}
          {matchingSales.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <ShoppingCart className="w-3.5 h-3.5 text-emerald-600" />
                Sales Invoices ({matchingSales.length})
              </div>
              <div className="space-y-1">
                {matchingSales.map((sale) => (
                  <button
                    key={sale.id}
                    onClick={() => handleSelect('/dashboard/sales')}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-[#16A36A]">
                        {sale.saleNumber} — {sale.customerName}
                      </div>
                      <div className="text-xs text-slate-500">{sale.items.length} items • {sale.paymentMethod}</div>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{formatCurrency(sale.totalAmount)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Purchase Orders */}
          {matchingPurchases.length > 0 && (
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-500" />
                Purchase Orders ({matchingPurchases.length})
              </div>
              <div className="space-y-1">
                {matchingPurchases.map((po) => (
                  <button
                    key={po.id}
                    onClick={() => handleSelect('/dashboard/purchases')}
                    className="w-full text-left p-2.5 rounded-xl hover:bg-slate-50 flex items-center justify-between group transition-colors"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-800 group-hover:text-amber-600">
                        {po.purchaseNumber} — {po.supplierName}
                      </div>
                      <div className="text-xs text-slate-500">Status: {po.status} • {po.items.length} items</div>
                    </div>
                    <span className="text-sm font-bold text-slate-900">{formatCurrency(po.totalAmount)}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
