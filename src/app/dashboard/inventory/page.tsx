'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  Boxes,
  Sliders,
  History,
  Search,
  AlertTriangle,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Plus,
  Minus,
  Download,
  Warehouse as WarehouseIcon,
} from 'lucide-react';
import { formatDateTime, downloadCSV } from '@/lib/utils';
import { AdjustmentReason, StockStatus } from '@/types';

export default function InventoryPage() {
  const {
    products,
    warehouses,
    inventoryLevels,
    stockMovements,
    recordStockAdjustment,
  } = useInventory();
  const { activeBusiness } = useAuth();

  const [activeTab, setActiveTab] = useState<'levels' | 'movements'>('levels');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWarehouse, setSelectedWarehouse] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');

  // Stock Adjustment Modal
  const [isAdjModalOpen, setIsAdjModalOpen] = useState(false);
  const [adjProductId, setAdjProductId] = useState('');
  const [adjWarehouseId, setAdjWarehouseId] = useState('');
  const [adjType, setAdjType] = useState<'increase' | 'decrease'>('increase');
  const [adjQuantity, setAdjQuantity] = useState(1);
  const [adjReason, setAdjReason] = useState<AdjustmentReason>('Physical stock correction');
  const [adjNotes, setAdjNotes] = useState('');
  const [adjError, setAdjError] = useState('');

  // Map inventory levels with product & warehouse names
  const fullLevels = inventoryLevels.map((inv) => {
    const prod = products.find((p) => p.id === inv.productId);
    const wh = warehouses.find((w) => w.id === inv.warehouseId);
    return {
      ...inv,
      productName: prod?.name || 'Unknown Product',
      productSku: prod?.sku || '—',
      productUnit: prod?.unit || 'pcs',
      minStockLevel: prod?.minStockLevel || 5,
      stockStatus: prod?.stockStatus || ('in_stock' as StockStatus),
      warehouseName: wh?.name || 'Main Warehouse',
    };
  });

  const filteredLevels = fullLevels.filter((lvl) => {
    const matchesSearch =
      lvl.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lvl.productSku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWh = selectedWarehouse === 'all' || lvl.warehouseId === selectedWarehouse;
    const matchesStatus = selectedStatus === 'all' || lvl.stockStatus === selectedStatus;
    return matchesSearch && matchesWh && matchesStatus;
  });

  const filteredMovements = stockMovements.filter((mov) => {
    const matchesSearch =
      mov.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.productSku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.referenceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesWh = selectedWarehouse === 'all' || mov.warehouseId === selectedWarehouse;
    return matchesSearch && matchesWh;
  });

  const handleOpenAdjustment = (productId?: string, warehouseId?: string) => {
    setAdjProductId(productId || products[0]?.id || '');
    setAdjWarehouseId(warehouseId || warehouses[0]?.id || '');
    setAdjType('increase');
    setAdjQuantity(1);
    setAdjReason('Physical stock correction');
    setAdjNotes('');
    setAdjError('');
    setIsAdjModalOpen(true);
  };

  const handleSubmitAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    setAdjError('');

    if (adjQuantity <= 0) {
      setAdjError('Adjustment quantity must be greater than zero.');
      return;
    }

    const res = recordStockAdjustment({
      productId: adjProductId,
      warehouseId: adjWarehouseId,
      adjustmentType: adjType,
      quantity: adjQuantity,
      reason: adjReason,
      notes: adjNotes,
    });

    if (!res.success) {
      setAdjError(res.error || 'Failed to record adjustment.');
      return;
    }

    setIsAdjModalOpen(false);
  };

  const handleExportMovements = () => {
    const headers = ['Date', 'Product', 'SKU', 'Warehouse', 'Movement Type', 'Qty Changed', 'Previous Qty', 'New Qty', 'Reference', 'Reason', 'User'];
    const rows = filteredMovements.map((m) => [
      m.createdAt,
      m.productName,
      m.productSku,
      m.warehouseName,
      m.movementType,
      m.quantityChanged,
      m.previousQuantity,
      m.newQuantity,
      m.referenceNumber,
      m.reason || '',
      m.performedBy,
    ]);
    downloadCSV(`stockora_movements_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Inventory & Stock Control</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Real-time warehouse quantities, permanent movement audit ledger, and physical stock reconciliations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {activeTab === 'movements' && (
            <button
              onClick={handleExportMovements}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4E9F0] hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors"
            >
              <Download className="w-4 h-4 text-slate-500" />
              Export History
            </button>
          )}
          <button
            onClick={() => handleOpenAdjustment()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Sliders className="w-4 h-4" />
            Stock Adjustment
          </button>
        </div>
      </div>

      {/* Tabs & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-3 rounded-2xl border border-[#E4E9F0] shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('levels')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'levels'
                ? 'bg-[#172B4D] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Boxes className="w-3.5 h-3.5" />
            Warehouse Levels ({inventoryLevels.length})
          </button>
          <button
            onClick={() => setActiveTab('movements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
              activeTab === 'movements'
                ? 'bg-[#172B4D] text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            Movement History ({stockMovements.length})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-lg justify-end">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by product, SKU, or reference..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            />
          </div>

          <select
            value={selectedWarehouse}
            onChange={(e) => setSelectedWarehouse(e.target.value)}
            className="px-3 py-1.5 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          >
            <option value="all">All Warehouses</option>
            {warehouses.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'levels' ? (
        <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Warehouse</th>
                  <th className="py-3.5 px-4">Available Qty</th>
                  <th className="py-3.5 px-4">Min. Threshold</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Last Updated</th>
                  <th className="py-3.5 px-4 text-right">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {filteredLevels.map((lvl) => (
                  <tr key={lvl.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-semibold text-slate-800">
                      {lvl.productName}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{lvl.productSku}</td>
                    <td className="py-3 px-4 text-slate-600">
                      <div className="flex items-center gap-1.5">
                        <WarehouseIcon className="w-3.5 h-3.5 text-slate-400" />
                        {lvl.warehouseName}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 text-sm">{lvl.quantity}</span>{' '}
                      <span className="text-[10px] text-slate-400">{lvl.productUnit}</span>
                    </td>
                    <td className="py-3 px-4 text-slate-500">{lvl.minStockLevel} {lvl.productUnit}</td>
                    <td className="py-3 px-4">
                      {lvl.stockStatus === 'in_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-100 text-[#16A36A]">
                          <CheckCircle className="w-3 h-3" /> In Stock
                        </span>
                      )}
                      {lvl.stockStatus === 'low_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                          <AlertTriangle className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                      {lvl.stockStatus === 'out_of_stock' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-rose-100 text-rose-800">
                          <XCircle className="w-3 h-3" /> Out of Stock
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-400 text-[11px] font-mono">
                      {formatDateTime(lvl.updatedAt)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleOpenAdjustment(lvl.productId, lvl.warehouseId)}
                        className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#16A36A] hover:bg-emerald-50 border border-emerald-200 transition-colors"
                      >
                        Adjust
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Warehouse</th>
                  <th className="py-3.5 px-4">Movement Type</th>
                  <th className="py-3.5 px-4">Qty Change</th>
                  <th className="py-3.5 px-4">Balance</th>
                  <th className="py-3.5 px-4">Reference</th>
                  <th className="py-3.5 px-4">Reason / Notes</th>
                  <th className="py-3.5 px-4">Performed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E9F0]">
                {filteredMovements.map((m) => {
                  const isPositive = m.quantityChanged > 0;
                  return (
                    <tr key={m.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-500 text-[11px]">
                        {formatDateTime(m.createdAt)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-800">{m.productName}</div>
                        <span className="font-mono text-[10px] text-slate-400">{m.productSku}</span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{m.warehouseName}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 capitalize">
                          {m.movementType.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-bold">
                        <span className={`inline-flex items-center gap-1 ${isPositive ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                          {isPositive ? `+${m.quantityChanged}` : m.quantityChanged}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-600 text-[11px]">
                        {m.previousQuantity} → <strong className="text-slate-900">{m.newQuantity}</strong>
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-700">{m.referenceNumber}</td>
                      <td className="py-3 px-4 text-slate-500 text-[11px] max-w-xs truncate">{m.reason || '—'}</td>
                      <td className="py-3 px-4 text-slate-600">{m.performedBy}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Stock Adjustment Modal */}
      {isAdjModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">Record Stock Adjustment</h3>
              <button onClick={() => setIsAdjModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {adjError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {adjError}
              </div>
            )}

            <form onSubmit={handleSubmitAdjustment} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Select Product</label>
                <select
                  value={adjProductId}
                  onChange={(e) => setAdjProductId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Available: {p.totalQuantity} {p.unit}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Target Warehouse</label>
                <select
                  value={adjWarehouseId}
                  onChange={(e) => setAdjWarehouseId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  {warehouses.map((w) => (
                    <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Adjustment Type</label>
                  <div className="flex rounded-xl border border-slate-300 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setAdjType('increase')}
                      className={`flex-1 py-1.5 text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                        adjType === 'increase'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" /> Increase
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdjType('decrease')}
                      className={`flex-1 py-1.5 text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                        adjType === 'decrease'
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Minus className="w-3.5 h-3.5" /> Decrease
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={adjQuantity}
                    onChange={(e) => setAdjQuantity(parseInt(e.target.value) || 1)}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Adjustment</label>
                <select
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value as AdjustmentReason)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                >
                  <option value="Physical stock correction">Physical stock correction</option>
                  <option value="Damaged items">Damaged items</option>
                  <option value="Lost items">Lost items</option>
                  <option value="Opening stock">Opening stock</option>
                  <option value="Returned goods">Returned goods</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Audit Notes / Explanation</label>
                <textarea
                  rows={2}
                  value={adjNotes}
                  onChange={(e) => setAdjNotes(e.target.value)}
                  placeholder="e.g. Found during physical quarterly audit, box carton ripped..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAdjModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  Confirm Adjustment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
