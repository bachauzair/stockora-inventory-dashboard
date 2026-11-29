'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  ArrowLeftRight,
  Plus,
  Search,
  CheckCircle,
  Truck,
  Clock,
  XCircle,
  Eye,
  Trash2,
  Warehouse,
  Download,
} from 'lucide-react';
import { formatDate, formatDateTime, downloadCSV } from '@/lib/utils';
import { StockTransfer, TransferStatus } from '@/types';

export default function StockTransfersPage() {
  const {
    stockTransfers,
    warehouses,
    products,
    inventoryLevels,
    createStockTransfer,
    dispatchStockTransfer,
    receiveStockTransfer,
  } = useInventory();
  const { activeBusiness } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingTransfer, setViewingTransfer] = useState<StockTransfer | null>(null);

  // Form State
  const [sourceWarehouseId, setSourceWarehouseId] = useState('');
  const [destinationWarehouseId, setDestinationWarehouseId] = useState('');
  const [notes, setNotes] = useState('');
  const [transferItems, setTransferItems] = useState<{ productId: string; quantity: number }[]>([]);
  const [formError, setFormError] = useState('');

  const filteredTransfers = stockTransfers.filter((t) => {
    const matchesSearch =
      t.transferNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.sourceWarehouseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destinationWarehouseName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || t.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const handleOpenCreateModal = () => {
    const src = warehouses[0]?.id || '';
    const dst = warehouses[1]?.id || warehouses[0]?.id || '';
    setSourceWarehouseId(src);
    setDestinationWarehouseId(dst);
    setNotes('');
    const firstProd = products.find((p) => p.totalQuantity > 0) || products[0];
    setTransferItems(firstProd ? [{ productId: firstProd.id, quantity: 5 }] : []);
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    const nextProd = products[0];
    if (!nextProd) return;
    setTransferItems([...transferItems, { productId: nextProd.id, quantity: 1 }]);
  };

  const handleRemoveItemRow = (idx: number) => {
    if (transferItems.length <= 1) return;
    setTransferItems(transferItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, val: any) => {
    const updated = [...transferItems];
    if (field === 'productId') {
      updated[idx] = { ...updated[idx], productId: val };
    } else if (field === 'quantity') {
      updated[idx] = { ...updated[idx], quantity: parseInt(val) || 1 };
    }
    setTransferItems(updated);
  };

  const handleSubmitTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (sourceWarehouseId === destinationWarehouseId) {
      setFormError('Source and Destination facilities cannot be identical.');
      return;
    }

    if (transferItems.length === 0 || transferItems.some((it) => it.quantity <= 0)) {
      setFormError('Please select valid products and positive quantities.');
      return;
    }

    const res = createStockTransfer({
      sourceWarehouseId,
      destinationWarehouseId,
      items: transferItems,
      notes,
    });

    if (!res.success) {
      setFormError(res.error || 'Failed to create transfer order.');
      return;
    }

    setIsCreateModalOpen(false);
  };

  const getStatusBadge = (st: TransferStatus) => {
    switch (st) {
      case 'received':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle className="w-3.5 h-3.5" /> Received
          </span>
        );
      case 'in_transit':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <Truck className="w-3.5 h-3.5" /> In Transit
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            <Clock className="w-3.5 h-3.5" /> Draft
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800">
            <XCircle className="w-3.5 h-3.5" /> Cancelled
          </span>
        );
    }
  };

  const handleExportCSV = () => {
    const headers = ['Transfer #', 'Source Warehouse', 'Destination Warehouse', 'Status', 'Date', 'Items Count', 'Notes'];
    const rows = filteredTransfers.map((t) => [
      t.transferNumber,
      t.sourceWarehouseName,
      t.destinationWarehouseName,
      t.status,
      t.transferDate,
      t.items.length,
      t.notes || '',
    ]);
    downloadCSV(`stockora_transfers_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Stock Transfers</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Relocate stock across warehouses with step-by-step dispatch tracking and destination check-in.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#E4E9F0] hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-xs transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export CSV
          </button>
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Transfer Request
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E4E9F0] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search transfer #, origin, destination..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          />
        </div>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
        >
          <option value="all">All Transfer Statuses</option>
          <option value="draft">Draft</option>
          <option value="in_transit">In Transit</option>
          <option value="received">Received</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Transfers Data Table */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Transfer #</th>
                <th className="py-3.5 px-4">Source Warehouse</th>
                <th className="py-3.5 px-4">Destination Warehouse</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Items Transferred</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Workflow Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredTransfers.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {t.transferNumber}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Warehouse className="w-3.5 h-3.5 text-slate-400" />
                      {t.sourceWarehouseName}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    <span className="flex items-center gap-1.5">
                      <Warehouse className="w-3.5 h-3.5 text-[#16A36A]" />
                      {t.destinationWarehouseName}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{formatDate(t.transferDate)}</td>
                  <td className="py-3 px-4 text-slate-700 font-bold">
                    {t.items.reduce((sum, it) => sum + it.quantity, 0)} units ({t.items.length} SKUs)
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(t.status)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewingTransfer(t)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="View Transfer Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {t.status === 'draft' && (
                        <button
                          onClick={() => {
                            if (confirm(`Dispatch transfer ${t.transferNumber}? Stock will be deducted from ${t.sourceWarehouseName} immediately.`)) {
                              dispatchStockTransfer(t.id);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
                          title="Dispatch Shipment"
                        >
                          Dispatch
                        </button>
                      )}

                      {t.status === 'in_transit' && (
                        <button
                          onClick={() => {
                            if (confirm(`Acknowledge receipt of transfer ${t.transferNumber} at ${t.destinationWarehouseName}? Stock will be credited.`)) {
                              receiveStockTransfer(t.id);
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-[#16A36A] hover:bg-emerald-100 border border-emerald-200 transition-colors"
                          title="Receive Shipment"
                        >
                          Receive
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Transfer Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">New Inter-Warehouse Stock Transfer</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitTransfer} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Source (Origin Hub)</label>
                  <select
                    value={sourceWarehouseId}
                    onChange={(e) => setSourceWarehouseId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination (Target Hub)</label>
                  <select
                    value={destinationWarehouseId}
                    onChange={(e) => setDestinationWarehouseId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Transfer Line items */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Transfer Products</span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs text-[#16A36A] hover:underline font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Product
                  </button>
                </div>

                <div className="space-y-2">
                  {transferItems.map((item, idx) => {
                    const prod = products.find((p) => p.id === item.productId);
                    const level = inventoryLevels.find(
                      (l) => l.productId === item.productId && l.warehouseId === sourceWarehouseId
                    );

                    return (
                      <div key={idx} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                        <div className="flex-1">
                          <select
                            value={item.productId}
                            onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                            className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name} ({p.sku})
                              </option>
                            ))}
                          </select>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Available in origin: {level?.quantity || 0} {prod?.unit || 'pcs'}
                          </span>
                        </div>

                        <div className="w-28">
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-bold text-center"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveItemRow(idx)}
                          disabled={transferItems.length <= 1}
                          className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Carrier Tracking / Notes</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Regional freight carrier, pallet #1024..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  Create Transfer Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Transfer Detail Modal */}
      {viewingTransfer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Transfer {viewingTransfer.transferNumber}</h3>
                <span className="text-xs text-slate-500">Initiated by {viewingTransfer.createdBy}</span>
              </div>
              <button onClick={() => setViewingTransfer(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Origin Warehouse:</span>
                <span className="font-bold text-slate-800">{viewingTransfer.sourceWarehouseName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Destination:</span>
                <span className="font-bold text-[#16A36A]">{viewingTransfer.destinationWarehouseName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Status:</span>
                <span className="font-bold">{getStatusBadge(viewingTransfer.status)}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Date:</span>
                <span className="font-mono text-slate-800">{formatDate(viewingTransfer.transferDate)}</span>
              </div>
              {viewingTransfer.notes && (
                <p className="bg-slate-50 p-2.5 rounded-lg italic">&ldquo;{viewingTransfer.notes}&rdquo;</p>
              )}
            </div>

            <div>
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">Item Manifest</h4>
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                {viewingTransfer.items.map((it) => (
                  <div key={it.id} className="p-2.5 flex justify-between text-xs">
                    <div>
                      <span className="font-semibold text-slate-900">{it.productName}</span>
                      <span className="font-mono text-slate-400 block text-[10px]">{it.productSku}</span>
                    </div>
                    <span className="font-bold text-slate-900 font-mono">{it.quantity} units</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 text-right border-t border-slate-100">
              <button
                onClick={() => setViewingTransfer(null)}
                className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-xl hover:bg-slate-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

