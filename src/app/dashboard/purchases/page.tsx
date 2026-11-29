'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingBag,
  Plus,
  Search,
  Filter,
  CheckCircle,
  Clock,
  Printer,
  Eye,
  PackageCheck,
  XCircle,
  Trash2,
  DollarSign,
  Download,
} from 'lucide-react';
import { formatCurrency, formatDate, downloadCSV } from '@/lib/utils';
import { Purchase, PurchaseItem, PurchaseStatus } from '@/types';

export default function PurchasesPage() {
  const {
    purchases,
    suppliers,
    warehouses,
    products,
    createPurchase,
    receivePurchase,
    cancelPurchase,
  } = useInventory();
  const { activeBusiness, user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedSupplier, setSelectedSupplier] = useState<string>('all');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingPurchase, setViewingPurchase] = useState<Purchase | null>(null);
  const [receiveModalPurchase, setReceiveModalPurchase] = useState<Purchase | null>(null);

  // Form State for Create Purchase
  const [supplierId, setSupplierId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [expectedDate, setExpectedDate] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<PurchaseStatus>('ordered');
  const [shippingCost, setShippingCost] = useState(0);

  const [orderItems, setOrderItems] = useState<
    { productId: string; orderedQuantity: number; unitCost: number }[]
  >([{ productId: '', orderedQuantity: 10, unitCost: 0 }]);
  const [formError, setFormError] = useState('');

  // Partial Receive Form State
  const [receiveQuantities, setReceiveQuantities] = useState<Record<string, number>>({});
  const [receiveError, setReceiveError] = useState('');

  const filteredPurchases = purchases.filter((po) => {
    const matchesSearch =
      po.purchaseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      po.supplierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || po.status === selectedStatus;
    const matchesSupplier = selectedSupplier === 'all' || po.supplierId === selectedSupplier;
    return matchesSearch && matchesStatus && matchesSupplier;
  });

  const handleOpenCreateModal = () => {
    setSupplierId(suppliers[0]?.id || '');
    setWarehouseId(warehouses[0]?.id || '');
    setExpectedDate('');
    setNotes('');
    setStatus('ordered');
    setShippingCost(0);
    const firstProd = products[0];
    setOrderItems([
      {
        productId: firstProd?.id || '',
        orderedQuantity: 10,
        unitCost: firstProd?.costPrice || 10,
      },
    ]);
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleAddItemRow = () => {
    const nextProd = products[0];
    setOrderItems([
      ...orderItems,
      { productId: nextProd?.id || '', orderedQuantity: 5, unitCost: nextProd?.costPrice || 10 },
    ]);
  };

  const handleRemoveItemRow = (idx: number) => {
    if (orderItems.length <= 1) return;
    setOrderItems(orderItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, val: any) => {
    const updated = [...orderItems];
    if (field === 'productId') {
      const prod = products.find((p) => p.id === val);
      updated[idx] = {
        ...updated[idx],
        productId: val,
        unitCost: prod?.costPrice || 0,
      };
    } else if (field === 'orderedQuantity') {
      updated[idx] = { ...updated[idx], orderedQuantity: parseInt(val) || 1 };
    } else if (field === 'unitCost') {
      updated[idx] = { ...updated[idx], unitCost: parseFloat(val) || 0 };
    }
    setOrderItems(updated);
  };

  // Calculate totals
  const subtotal = orderItems.reduce((sum, item) => sum + item.orderedQuantity * item.unitCost, 0);
  const totalAmount = subtotal + Number(shippingCost);

  const handleSubmitPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const sup = suppliers.find((s) => s.id === supplierId);
    const wh = warehouses.find((w) => w.id === warehouseId);
    if (!sup || !wh) {
      setFormError('Supplier and Warehouse are required.');
      return;
    }

    if (orderItems.some((it) => !it.productId || it.orderedQuantity <= 0)) {
      setFormError('All lines must have a selected product and valid quantity > 0.');
      return;
    }

    const prefix = activeBusiness?.purchasePrefix || 'PO-2026';
    const purchaseNumber = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

    const items: PurchaseItem[] = orderItems.map((it) => {
      const prod = products.find((p) => p.id === it.productId)!;
      return {
        id: `poi_${Date.now()}_${it.productId}`,
        productId: it.productId,
        productName: prod.name,
        productSku: prod.sku,
        orderedQuantity: it.orderedQuantity,
        receivedQuantity: 0,
        unitCost: it.unitCost,
        discount: 0,
        tax: 0,
        totalCost: it.orderedQuantity * it.unitCost,
      };
    });

    createPurchase({
      purchaseNumber,
      supplierId: sup.id,
      supplierName: sup.name,
      warehouseId: wh.id,
      warehouseName: wh.name,
      orderDate: new Date().toISOString().slice(0, 10),
      expectedDeliveryDate: expectedDate || undefined,
      status: status,
      paymentStatus: 'unpaid',
      items,
      subtotal,
      discountTotal: 0,
      taxTotal: 0,
      shippingCost: Number(shippingCost),
      totalAmount,
      notes,
      createdBy: user?.fullName || 'Alex Mercer',
    });

    setIsCreateModalOpen(false);
  };

  const handleOpenReceiveModal = (po: Purchase) => {
    const defaultQtyMap: Record<string, number> = {};
    po.items.forEach((item) => {
      defaultQtyMap[item.productId] = Math.max(0, item.orderedQuantity - (item.receivedQuantity || 0));
    });
    setReceiveQuantities(defaultQtyMap);
    setReceiveError('');
    setReceiveModalPurchase(po);
  };

  const handleConfirmReceive = () => {
    if (!receiveModalPurchase) return;
    setReceiveError('');

    const itemsToReceive = receiveModalPurchase.items.map((i) => ({
      productId: i.productId,
      receivedQuantity: receiveQuantities[i.productId] || 0,
    }));

    const res = receivePurchase(receiveModalPurchase.id, itemsToReceive);
    if (!res.success) {
      setReceiveError(res.error || 'Failed to receive goods.');
      return;
    }

    setReceiveModalPurchase(null);
  };

  const getStatusBadge = (st: PurchaseStatus) => {
    switch (st) {
      case 'received':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <CheckCircle className="w-3.5 h-3.5" /> Received
          </span>
        );
      case 'ordered':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
            <Clock className="w-3.5 h-3.5" /> Ordered
          </span>
        );
      case 'partially_received':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <PackageCheck className="w-3.5 h-3.5" /> Partial
          </span>
        );
      case 'draft':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
            Draft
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Purchase Orders</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Procure inventory, track supplier shipments, and safely credit warehouse stock upon arrival.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Purchase Order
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
            placeholder="Search PO #, supplier name..."
            className="w-full pl-9 pr-4 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          >
            <option value="all">All Statuses</option>
            <option value="draft">Draft</option>
            <option value="ordered">Ordered</option>
            <option value="partially_received">Partially Received</option>
            <option value="received">Received</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={selectedSupplier}
            onChange={(e) => setSelectedSupplier(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          >
            <option value="all">All Suppliers</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Purchases Data Table */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">PO Number</th>
                <th className="py-3.5 px-4">Supplier</th>
                <th className="py-3.5 px-4">Warehouse</th>
                <th className="py-3.5 px-4">Order Date</th>
                <th className="py-3.5 px-4">Expected Delivery</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredPurchases.map((po) => (
                <tr key={po.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {po.purchaseNumber}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {po.supplierName}
                  </td>
                  <td className="py-3 px-4 text-slate-600">{po.warehouseName}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">{formatDate(po.orderDate)}</td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {po.expectedDeliveryDate ? formatDate(po.expectedDeliveryDate) : '—'}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {formatCurrency(po.totalAmount)}
                  </td>
                  <td className="py-3 px-4">{getStatusBadge(po.status)}</td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewingPurchase(po)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="View PO Details"
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      {po.status !== 'received' && po.status !== 'cancelled' && (
                        <button
                          onClick={() => handleOpenReceiveModal(po)}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-[#16A36A] hover:bg-emerald-100 border border-emerald-200 transition-colors"
                          title="Receive Goods into Inventory"
                        >
                          Receive
                        </button>
                      )}

                      {po.status === 'draft' && (
                        <button
                          onClick={() => cancelPurchase(po.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Cancel Order"
                        >
                          <XCircle className="w-4 h-4" />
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

      {/* Create Purchase Order Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">New Purchase Order</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitPurchase} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Supplier</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name} ({s.companyName})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Destination Warehouse</label>
                  <select
                    value={warehouseId}
                    onChange={(e) => setWarehouseId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name} ({w.code})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as PurchaseStatus)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    <option value="ordered">Ordered (Awaiting Delivery)</option>
                    <option value="draft">Draft (Review Only)</option>
                  </select>
                </div>
              </div>

              {/* Line Items Table */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Order Items</span>
                  <button
                    type="button"
                    onClick={handleAddItemRow}
                    className="text-xs text-[#16A36A] hover:underline font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Line
                  </button>
                </div>

                <div className="space-y-2">
                  {orderItems.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 bg-white p-2.5 rounded-xl border border-slate-200">
                      <div className="flex-1">
                        <select
                          value={item.productId}
                          onChange={(e) => handleItemChange(idx, 'productId', e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                        >
                          {products.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} ({p.sku}) — Cost: {formatCurrency(p.costPrice)}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="w-24">
                        <input
                          type="number"
                          min="1"
                          placeholder="Qty"
                          value={item.orderedQuantity}
                          onChange={(e) => handleItemChange(idx, 'orderedQuantity', e.target.value)}
                          className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-bold text-center"
                        />
                      </div>

                      <div className="w-28">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="Unit Cost"
                          value={item.unitCost}
                          onChange={(e) => handleItemChange(idx, 'unitCost', e.target.value)}
                          className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-mono text-right"
                        />
                      </div>

                      <div className="w-24 text-right font-mono font-bold text-xs text-slate-800">
                        {formatCurrency(item.orderedQuantity * item.unitCost)}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveItemRow(idx)}
                        disabled={orderItems.length <= 1}
                        className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Subtotal & Shipping */}
                <div className="pt-2 flex justify-end gap-6 text-xs text-slate-600">
                  <div className="space-y-1 text-right">
                    <div>Items Subtotal: <strong className="font-mono">{formatCurrency(subtotal)}</strong></div>
                    <div className="flex items-center justify-end gap-2">
                      <span>Shipping Fee ($):</span>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={shippingCost}
                        onChange={(e) => setShippingCost(parseFloat(e.target.value) || 0)}
                        className="w-20 px-2 py-1 border border-slate-300 rounded text-right font-mono"
                      />
                    </div>
                    <div className="text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
                      Total Order Amount: <span className="text-[#16A36A] font-mono">{formatCurrency(totalAmount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Shipping Terms</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Net 30 payment terms, delivered to loading bay B..."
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
                  Place Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Receive Goods Modal */}
      {receiveModalPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">Receive Purchased Stock</h3>
                <p className="text-xs text-slate-500">
                  PO #{receiveModalPurchase.purchaseNumber} from {receiveModalPurchase.supplierName}
                </p>
              </div>
              <button onClick={() => setReceiveModalPurchase(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {receiveError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {receiveError}
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs text-slate-600">
                Specify quantities received in this shipment. Destination warehouse{' '}
                <strong className="text-slate-900">{receiveModalPurchase.warehouseName}</strong> will be immediately credited with permanent stock movement records.
              </p>

              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
                {receiveModalPurchase.items.map((item) => {
                  const alreadyRcv = item.receivedQuantity || 0;
                  const remaining = Math.max(0, item.orderedQuantity - alreadyRcv);

                  return (
                    <div key={item.id} className="p-3 bg-slate-50 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-xs text-slate-900 truncate">{item.productName}</div>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Ordered: {item.orderedQuantity} • Previously Received: {alreadyRcv}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Receiving:</span>
                        <input
                          type="number"
                          min="0"
                          max={remaining}
                          value={receiveQuantities[item.productId] ?? remaining}
                          onChange={(e) =>
                            setReceiveQuantities({
                              ...receiveQuantities,
                              [item.productId]: parseInt(e.target.value) || 0,
                            })
                          }
                          className="w-20 px-2 py-1 text-xs font-bold border border-slate-300 rounded text-center bg-white"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setReceiveModalPurchase(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReceive}
                className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
              >
                Confirm Goods Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Printable Purchase Order View */}
      {viewingPurchase && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 my-8 space-y-6 print-shadow-none">
            {/* Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-4">
              <div>
                <span className="text-xl font-bold text-slate-900">Purchase Order</span>
                <p className="text-xs text-slate-500 mt-1">{viewingPurchase.purchaseNumber}</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-sm text-[#172B4D]">{activeBusiness?.name}</span>
                <p className="text-xs text-slate-500">{activeBusiness?.address || '1482 Industrial Parkway'}</p>
                <p className="text-xs text-slate-500">{activeBusiness?.email}</p>
              </div>
            </div>

            {/* Vendor & Order Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">Vendor:</span>
                <p className="font-bold text-slate-900 text-sm">{viewingPurchase.supplierName}</p>
                <p className="text-slate-600">Fulfillment to: {viewingPurchase.warehouseName}</p>
              </div>
              <div className="text-right">
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">Order Details:</span>
                <p className="text-slate-600">Order Date: <strong>{formatDate(viewingPurchase.orderDate)}</strong></p>
                <p className="text-slate-600">
                  Status: <strong>{viewingPurchase.status.toUpperCase()}</strong>
                </p>
              </div>
            </div>

            {/* Itemized Table */}
            <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-2.5 px-3">Item</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3 text-center">Ordered</th>
                  <th className="py-2.5 px-3 text-center">Received</th>
                  <th className="py-2.5 px-3 text-right">Cost</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {viewingPurchase.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5 px-3 font-semibold text-slate-800">{it.productName}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{it.productSku}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-900">{it.orderedQuantity}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-emerald-600">{it.receivedQuantity || 0}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(it.unitCost)}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatCurrency(it.totalCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Totals */}
            <div className="flex justify-between items-center text-xs pt-2">
              <div className="text-slate-500">
                Notes: {viewingPurchase.notes || 'None'}
              </div>
              <div className="text-right space-y-1">
                <div>Subtotal: <strong className="font-mono">{formatCurrency(viewingPurchase.subtotal)}</strong></div>
                <div>Shipping: <strong className="font-mono">{formatCurrency(viewingPurchase.shippingCost)}</strong></div>
                <div className="text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
                  Total: <span className="font-mono text-emerald-600">{formatCurrency(viewingPurchase.totalAmount)}</span>
                </div>
              </div>
            </div>

            <div className="flex justify-between pt-4 border-t border-slate-200 no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print PO
              </button>
              <button
                onClick={() => setViewingPurchase(null)}
                className="px-4 py-2 bg-slate-800 text-white rounded-xl text-xs font-semibold hover:bg-slate-700"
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
