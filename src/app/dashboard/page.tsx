'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  Package,
  DollarSign,
  ShoppingCart,
  ShoppingBag,
  AlertTriangle,
  XCircle,
  TrendingUp,
  ArrowRight,
  Boxes,
  PlusCircle,
  Truck,
  ArrowLeftRight,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
  Legend,
} from 'recharts';

export default function DashboardOverviewPage() {
  const { activeBusiness } = useAuth();
  const {
    products,
    categories,
    sales,
    purchases,
    stockMovements,
    stockTransfers,
  } = useInventory();

  const [salesTimeframe, setSalesTimeframe] = useState<'daily' | 'monthly'>('monthly');

  // --- Real Metric Calculations ---
  const activeProducts = products.filter((p) => p.status === 'active');
  const totalProductsCount = activeProducts.length;

  const totalStockValue = activeProducts.reduce(
    (sum, p) => sum + p.totalQuantity * p.costPrice,
    0
  );

  const completedSales = sales.filter((s) => s.status === 'completed');
  const totalSalesAmount = completedSales.reduce((sum, s) => sum + s.totalAmount, 0);

  const totalPurchasesAmount = purchases
    .filter((p) => p.status === 'received' || p.status === 'ordered')
    .reduce((sum, p) => sum + p.totalAmount, 0);

  const lowStockProducts = activeProducts.filter((p) => p.stockStatus === 'low_stock');
  const outOfStockProducts = activeProducts.filter((p) => p.stockStatus === 'out_of_stock');
  const inStockProducts = activeProducts.filter((p) => p.stockStatus === 'in_stock');

  // --- Stock Health Distribution ---
  const stockHealthData = [
    { name: 'In Stock', value: inStockProducts.length, color: '#16A36A' },
    { name: 'Low Stock', value: lowStockProducts.length, color: '#E9A23B' },
    { name: 'Out of Stock', value: outOfStockProducts.length, color: '#DC4C4C' },
  ];

  // --- Stock by Category ---
  const categoryStockData = categories.map((cat) => {
    const catProducts = activeProducts.filter((p) => p.categoryId === cat.id);
    const totalUnits = catProducts.reduce((sum, p) => sum + p.totalQuantity, 0);
    const totalVal = catProducts.reduce((sum, p) => sum + p.totalQuantity * p.costPrice, 0);
    return {
      name: cat.name.split(' ')[0], // short label
      fullName: cat.name,
      units: totalUnits,
      value: Math.round(totalVal),
    };
  });

  // --- Sales & Purchase Overview Time Series Data ---
  const salesMonthlyData = [
    { period: 'Jan 26', sales: 12400, purchases: 14800 },
    { period: 'Feb 26', sales: Math.round(totalSalesAmount), purchases: Math.round(totalPurchasesAmount) },
    { period: 'Mar 26', sales: 0, purchases: 0 },
  ];

  // --- Top Selling Products ---
  const productSalesCountMap: Record<string, { name: string; quantity: number; revenue: number }> = {};
  completedSales.forEach((sale) => {
    sale.items.forEach((item) => {
      if (!productSalesCountMap[item.productId]) {
        productSalesCountMap[item.productId] = {
          name: item.productName,
          quantity: 0,
          revenue: 0,
        };
      }
      productSalesCountMap[item.productId].quantity += item.quantity;
      productSalesCountMap[item.productId].revenue += item.totalPrice;
    });
  });

  const topSellingList = Object.values(productSalesCountMap)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 5);

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172B4D]">
              Business Overview
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-[#16A36A] border border-emerald-200">
              Live Data
            </span>
          </div>
          <p className="text-sm text-[#738096] mt-1">
            Real-time stock valuation, order processing, and warehouse metrics for{' '}
            <span className="font-semibold text-slate-800">{activeBusiness?.name}</span>.
          </p>
        </div>

        {/* Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/dashboard/sales"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-all"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            New Sale
          </Link>
          <Link
            href="/dashboard/purchases"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#172B4D] hover:bg-[#10213A] text-white text-xs font-semibold shadow-sm transition-all"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            New Purchase
          </Link>
          <Link
            href="/dashboard/inventory"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4E9F0] hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-all"
          >
            <Boxes className="w-3.5 h-3.5" />
            Stock Adjust
          </Link>
        </div>
      </div>

      {/* Critical Stock Alerts Banner (if low or out of stock items exist) */}
      {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                Action Required: {outOfStockProducts.length} Out of Stock & {lowStockProducts.length} Low Stock Products
              </h4>
              <p className="text-xs text-amber-700 mt-0.5">
                Review minimum thresholds and generate supplier purchase orders before sales are delayed.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/dashboard/inventory"
              className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
            >
              View Inventory
            </Link>
            <Link
              href="/dashboard/purchases"
              className="px-3 py-1.5 bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 text-xs font-semibold rounded-lg transition-colors"
            >
              Order Stock
            </Link>
          </div>
        </div>
      )}

      {/* Summary Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {/* Total Products */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Products</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#172B4D]">{totalProductsCount}</div>
          <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <span className="text-emerald-600 font-semibold">{inStockProducts.length} healthy</span>
          </div>
        </div>

        {/* Total Stock Value */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Stock Value</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#172B4D]">{formatCurrency(totalStockValue)}</div>
          <div className="text-[11px] text-slate-500 mt-1">Based on purchase cost</div>
        </div>

        {/* Total Sales */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Sales</span>
            <div className="w-8 h-8 rounded-lg bg-[#E8F7EF] text-[#16A36A] flex items-center justify-center">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#172B4D]">{formatCurrency(totalSalesAmount)}</div>
          <div className="text-[11px] text-slate-500 mt-1">{completedSales.length} orders fulfilled</div>
        </div>

        {/* Total Purchases */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Purchases</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-[#172B4D]">{formatCurrency(totalPurchasesAmount)}</div>
          <div className="text-[11px] text-slate-500 mt-1">{purchases.length} supplier orders</div>
        </div>

        {/* Low Stock Products */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Low Stock</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-amber-600">{lowStockProducts.length}</div>
          <div className="text-[11px] text-amber-700/80 mt-1">Requires reorder</div>
        </div>

        {/* Out of Stock Products */}
        <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs hover:border-slate-300 transition-all">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Out of Stock</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-rose-600">{outOfStockProducts.length}</div>
          <div className="text-[11px] text-rose-700/80 mt-1">0 available units</div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales & Purchase Trends */}
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-base text-[#172B4D]">Revenue & Purchase Overview</h3>
              <p className="text-xs text-slate-500">Comparison of monthly billed sales vs inventory procurement</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <span className="w-2.5 h-2.5 rounded-full bg-[#16A36A]"></span> Sales
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 ml-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#172B4D]"></span> Purchases
              </span>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesMonthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="period" stroke="#94A3B8" fontSize={12} tickLine={false} />
                <YAxis stroke="#94A3B8" fontSize={12} tickLine={false} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0)}
                  contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="sales" fill="#16A36A" radius={[6, 6, 0, 0]} name="Sales" />
                <Bar dataKey="purchases" fill="#172B4D" radius={[6, 6, 0, 0]} name="Purchases" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stock Health Donut */}
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-base text-[#172B4D]">Stock Health Distribution</h3>
            <p className="text-xs text-slate-500">Active catalog breakdown by inventory availability</p>
          </div>

          <div className="h-52 w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stockHealthData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {stockHealthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold text-slate-900">{totalProductsCount}</span>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">SKUs</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-100 text-center">
            <div>
              <div className="text-xs font-semibold text-[#16A36A]">{inStockProducts.length}</div>
              <div className="text-[10px] text-slate-400">In Stock</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#E9A23B]">{lowStockProducts.length}</div>
              <div className="text-[10px] text-slate-400">Low Stock</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-[#DC4C4C]">{outOfStockProducts.length}</div>
              <div className="text-[10px] text-slate-400">Out of Stock</div>
            </div>
          </div>
        </div>
      </div>

      {/* Second Row: Stock by Category & Top Selling Products */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Value Breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#172B4D]">Stock Valuation by Category</h3>
              <p className="text-xs text-slate-500">Total capital invested across product segments</p>
            </div>
            <Link href="/dashboard/categories" className="text-xs font-semibold text-[#16A36A] hover:underline">
              Manage
            </Link>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryStockData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={11} width={80} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0)}
                  contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="value" fill="#3B82F6" radius={[0, 6, 6, 0]} name="Value ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base text-[#172B4D]">Top Selling Products</h3>
              <p className="text-xs text-slate-500">Highest sales volume based on fulfilled transactions</p>
            </div>
            <Link href="/dashboard/reports" className="text-xs font-semibold text-[#16A36A] hover:underline">
              Full Report
            </Link>
          </div>

          <div className="space-y-3">
            {topSellingList.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No completed sales yet.</p>
            ) : (
              topSellingList.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-emerald-100 text-[#16A36A] font-bold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-semibold text-slate-800 truncate">{item.name}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-slate-900">{item.quantity} sold</span>
                    <span className="text-[10px] text-slate-500 block">{formatCurrency(item.revenue)}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Third Row: Recent Business Activity Audit Trail */}
      <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-base text-[#172B4D]">Recent Stock & Business Movements</h3>
            <p className="text-xs text-slate-500">Permanent ledger records from sales, purchases, and transfers</p>
          </div>
          <Link href="/dashboard/inventory" className="text-xs font-semibold text-[#16A36A] hover:underline">
            View All Stock History
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Warehouse</th>
                <th className="py-3 px-4">Movement Type</th>
                <th className="py-3 px-4">Qty Changed</th>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">User</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stockMovements.slice(0, 6).map((mov) => {
                const isPositive = mov.quantityChanged > 0;
                return (
                  <tr key={mov.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                      {formatDateTime(mov.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      <div>{mov.productName}</div>
                      <span className="text-[10px] text-slate-400 font-mono">{mov.productSku}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-600">{mov.warehouseName}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 capitalize">
                        {mov.movementType.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-bold">
                      <span className={isPositive ? 'text-emerald-600' : 'text-rose-600'}>
                        {isPositive ? `+${mov.quantityChanged}` : mov.quantityChanged}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      {mov.referenceNumber}
                    </td>
                    <td className="py-3 px-4 text-slate-600">{mov.performedBy}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
