'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  BarChart3,
  TrendingUp,
  DollarSign,
  Package,
  ShoppingBag,
  ShoppingCart,
  Download,
  Calendar,
  Filter,
  Info,
  Layers,
  Users,
  Truck,
} from 'lucide-react';
import { formatCurrency, formatDate, downloadCSV } from '@/lib/utils';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

export default function ReportsPage() {
  const { products, sales, purchases, categories, suppliers, customers } = useInventory();
  const { activeBusiness } = useAuth();

  const [activeReportTab, setActiveReportTab] = useState<'financial' | 'inventory' | 'sales' | 'purchases'>('financial');

  // --- Financial Calculations (COGS & Transparent Gross Profit) ---
  const completedSales = sales.filter((s) => s.status === 'completed');
  const totalRevenue = completedSales.reduce((sum, s) => sum + s.totalAmount, 0);

  // Total COGS from sales item snapshots
  const totalCOGS = completedSales.reduce((sum, s) => sum + (s.totalCostSnapshot || 0), 0);
  const estimatedGrossProfit = totalRevenue - totalCOGS;
  const grossMarginPercentage = totalRevenue > 0 ? ((estimatedGrossProfit / totalRevenue) * 100).toFixed(1) : '0.0';

  // Total Catalog Inventory Valuation
  const totalStockAtCost = products
    .filter((p) => p.status === 'active')
    .reduce((sum, p) => sum + p.totalQuantity * p.costPrice, 0);

  const totalStockAtRetail = products
    .filter((p) => p.status === 'active')
    .reduce((sum, p) => sum + p.totalQuantity * p.sellingPrice, 0);

  const unrealizedPotentialMargin = totalStockAtRetail - totalStockAtCost;

  // Total Purchases
  const totalPurchasesCost = purchases
    .filter((p) => p.status === 'received' || p.status === 'ordered')
    .reduce((sum, p) => sum + p.totalAmount, 0);

  // --- Category Breakdown Data ---
  const categorySalesMap: Record<string, { name: string; revenue: number; units: number }> = {};
  completedSales.forEach((s) => {
    s.items.forEach((it) => {
      const prod = products.find((p) => p.id === it.productId);
      const catName = prod?.categoryName || 'General';
      if (!categorySalesMap[catName]) {
        categorySalesMap[catName] = { name: catName, revenue: 0, units: 0 };
      }
      categorySalesMap[catName].revenue += it.totalPrice;
      categorySalesMap[catName].units += it.quantity;
    });
  });
  const categorySalesData = Object.values(categorySalesMap);

  // --- Supplier Breakdown Data ---
  const supplierPurchaseMap: Record<string, { name: string; total: number; count: number }> = {};
  purchases.forEach((po) => {
    if (!supplierPurchaseMap[po.supplierName]) {
      supplierPurchaseMap[po.supplierName] = { name: po.supplierName, total: 0, count: 0 };
    }
    supplierPurchaseMap[po.supplierName].total += po.totalAmount;
    supplierPurchaseMap[po.supplierName].count += 1;
  });
  const supplierPurchaseData = Object.values(supplierPurchaseMap);

  // Export functions
  const exportFinancialReport = () => {
    const headers = ['Metric', 'Amount ($)', 'Calculation Formula / Explanation'];
    const rows = [
      ['Gross Billed Revenue', totalRevenue.toFixed(2), 'Total amount of all fulfilled customer invoices including applicable taxes'],
      ['Cost of Goods Sold (COGS)', totalCOGS.toFixed(2), 'Sum of (Item Quantity * Historical Unit Cost) recorded at time of transaction'],
      ['Estimated Gross Profit', estimatedGrossProfit.toFixed(2), 'Gross Revenue - Cost of Goods Sold (Excludes overheads, rent, labor)'],
      ['Gross Margin %', `${grossMarginPercentage}%`, '(Gross Profit / Gross Revenue) * 100'],
      ['Current Inventory Valuation (At Cost)', totalStockAtCost.toFixed(2), 'Sum of (Available Quantity * Product Cost Price) for active catalog'],
      ['Current Inventory Valuation (At Retail)', totalStockAtRetail.toFixed(2), 'Sum of (Available Quantity * Product Selling Price)'],
      ['Total Procurement Billed', totalPurchasesCost.toFixed(2), 'Total supplier purchase orders in ordered or received status'],
    ];
    downloadCSV(`stockora_financial_report_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  const exportInventoryValuation = () => {
    const headers = ['Product Name', 'SKU', 'Category', 'Stock Qty', 'Unit Cost', 'Selling Price', 'Total Cost Value', 'Total Retail Value'];
    const rows = products.map((p) => [
      p.name,
      p.sku,
      p.categoryName || '',
      p.totalQuantity,
      p.costPrice,
      p.sellingPrice,
      (p.totalQuantity * p.costPrice).toFixed(2),
      (p.totalQuantity * p.sellingPrice).toFixed(2),
    ]);
    downloadCSV(`stockora_inventory_valuation_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Reports & Business Analytics</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Transparent gross profit metrics, inventory valuation, and procurement vs revenue analytics.
          </p>
        </div>

        <button
          onClick={exportFinancialReport}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Download className="w-4 h-4" />
          Export Executive Report (CSV)
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-white p-2 rounded-2xl border border-[#E4E9F0] shadow-xs">
        <button
          onClick={() => setActiveReportTab('financial')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeReportTab === 'financial' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Executive P&L & Margins
        </button>
        <button
          onClick={() => setActiveReportTab('inventory')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeReportTab === 'inventory' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          Inventory Valuation
        </button>
        <button
          onClick={() => setActiveReportTab('sales')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeReportTab === 'sales' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          Sales by Category
        </button>
        <button
          onClick={() => setActiveReportTab('purchases')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
            activeReportTab === 'purchases' ? 'bg-[#172B4D] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          Purchases by Supplier
        </button>
      </div>

      {/* TAB 1: Financial Overview & Transparent Profit Formula */}
      {activeReportTab === 'financial' && (
        <div className="space-y-6">
          {/* Transparent Profit Formula Callout */}
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 text-blue-950 text-xs flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="font-bold text-sm block text-blue-900">
                Transparent Gross Profit Calculation Method
              </span>
              <p className="leading-relaxed">
                Stockora separates <strong>Revenue</strong> from <strong>Gross Profit</strong>.
                Gross Profit is calculated as <code>Gross Revenue ({formatCurrency(totalRevenue)}) - Cost of Goods Sold (COGS: {formatCurrency(totalCOGS)}) = {formatCurrency(estimatedGrossProfit)}</code>.
                Unit costs are permanently snapshotted at time of sale fulfillment, ensuring accurate historical profit margins even if supplier prices fluctuate later.
              </p>
            </div>
          </div>

          {/* Key Metric Tiles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                Billed Revenue
              </span>
              <span className="text-2xl font-bold text-[#172B4D]">{formatCurrency(totalRevenue)}</span>
              <span className="text-[11px] text-slate-500 block mt-1">Completed invoices</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                Cost of Goods Sold (COGS)
              </span>
              <span className="text-2xl font-bold text-slate-700">{formatCurrency(totalCOGS)}</span>
              <span className="text-[11px] text-slate-500 block mt-1">Acquisition cost of sold stock</span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                Estimated Gross Profit
              </span>
              <span className="text-2xl font-bold text-[#16A36A]">{formatCurrency(estimatedGrossProfit)}</span>
              <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
                {grossMarginPercentage}% Gross Margin
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block mb-1">
                Warehouse Stock Valuation
              </span>
              <span className="text-2xl font-bold text-indigo-600">{formatCurrency(totalStockAtCost)}</span>
              <span className="text-[11px] text-slate-500 block mt-1">At wholesale cost basis</span>
            </div>
          </div>

          {/* Revenue vs COGS Visual Breakdown */}
          <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs">
            <h3 className="font-bold text-base text-[#172B4D] mb-4">Financial Performance Overview</h3>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Revenue', amount: totalRevenue, fill: '#16A36A' },
                    { name: 'COGS', amount: totalCOGS, fill: '#738096' },
                    { name: 'Gross Profit', amount: estimatedGrossProfit, fill: '#3B82F6' },
                    { name: 'Stock Assets', amount: totalStockAtCost, fill: '#172B4D' },
                  ]}
                  margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                  <YAxis stroke="#94A3B8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                  <Tooltip
                    formatter={(val: any) => formatCurrency(Number(val) || 0)}
                    contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }}
                  />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                    <Cell fill="#16A36A" />
                    <Cell fill="#738096" />
                    <Cell fill="#3B82F6" />
                    <Cell fill="#172B4D" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Inventory Valuation */}
      {activeReportTab === 'inventory' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-2xl border border-[#E4E9F0] shadow-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-xs">
              <div>
                <span className="text-slate-400 block uppercase font-medium">Cost Asset Value</span>
                <span className="text-lg font-bold text-slate-900">{formatCurrency(totalStockAtCost)}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Retail Listed Value</span>
                <span className="text-lg font-bold text-slate-900">{formatCurrency(totalStockAtRetail)}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-medium">Unrealized Potential Margin</span>
                <span className="text-lg font-bold text-[#16A36A]">{formatCurrency(unrealizedPotentialMargin)}</span>
              </div>
            </div>

            <button
              onClick={exportInventoryValuation}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Export Valuation
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase">
                  <tr>
                    <th className="py-3 px-4">Product</th>
                    <th className="py-3 px-4">SKU</th>
                    <th className="py-3 px-4">Stock Qty</th>
                    <th className="py-3 px-4">Unit Cost</th>
                    <th className="py-3 px-4">Unit Selling</th>
                    <th className="py-3 px-4">Cost Basis</th>
                    <th className="py-3 px-4">Retail Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E9F0]">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 font-semibold text-slate-800">{p.name}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{p.sku}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900">{p.totalQuantity} {p.unit}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-600">{formatCurrency(p.costPrice)}</td>
                      <td className="py-2.5 px-4 font-mono text-slate-600">{formatCurrency(p.sellingPrice)}</td>
                      <td className="py-2.5 px-4 font-mono font-bold text-slate-900">
                        {formatCurrency(p.totalQuantity * p.costPrice)}
                      </td>
                      <td className="py-2.5 px-4 font-mono font-bold text-emerald-600">
                        {formatCurrency(p.totalQuantity * p.sellingPrice)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Sales by Category */}
      {activeReportTab === 'sales' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#172B4D]">Sales Distribution Across Product Categories</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categorySalesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
                <YAxis stroke="#94A3B8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0)}
                  contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="revenue" fill="#16A36A" radius={[8, 8, 0, 0]} name="Revenue ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* TAB 4: Purchases by Supplier */}
      {activeReportTab === 'purchases' && (
        <div className="bg-white p-6 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-4">
          <h3 className="font-bold text-base text-[#172B4D]">Procurement Volume by Supplier</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierPurchaseData} layout="vertical" margin={{ top: 20, right: 30, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" stroke="#94A3B8" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={12} width={150} />
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val) || 0)}
                  contentStyle={{ backgroundColor: '#10213A', borderRadius: '12px', color: '#fff', border: 'none' }}
                />
                <Bar dataKey="total" fill="#172B4D" radius={[0, 8, 8, 0]} name="Total POs ($)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

