'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  ShoppingCart,
  Plus,
  Search,
  Printer,
  Eye,
  CheckCircle,
  XCircle,
  RotateCcw,
  DollarSign,
  Download,
  Trash2,
  FileText,
  User,
  CreditCard,
  Building,
} from 'lucide-react';
import { formatCurrency, formatDateTime, formatDate, downloadCSV } from '@/lib/utils';
import { Sale, PaymentMethod, SaleStatus } from '@/types';

export default function SalesPage() {
  const {
    sales,
    products,
    customers,
    warehouses,
    createSale,
    cancelSale,
  } = useInventory();
  const { activeBusiness, user } = useAuth();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('all');

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<Sale | null>(null);

  // Form State for Create Sale
  const [customerId, setCustomerId] = useState('');
  const [warehouseId, setWarehouseId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [notes, setNotes] = useState('');
  const [cartItems, setCartItems] = useState<
    { productId: string; quantity: number; unitPrice: number; discount: number }[]
  >([]);
  const [formError, setFormError] = useState('');

  const filteredSales = sales.filter((s) => {
    const matchesSearch =
      s.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.customerName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || s.status === selectedStatus;
    const matchesPayment =
      selectedPaymentMethod === 'all' || s.paymentMethod === selectedPaymentMethod;
    return matchesSearch && matchesStatus && matchesPayment;
  });

  const handleOpenCreateModal = () => {
    setCustomerId(customers[0]?.id || '');
    setWarehouseId(warehouses[0]?.id || '');
    setPaymentMethod('Cash');
    setNotes('');
    const firstProd = products.find((p) => p.totalQuantity > 0) || products[0];
    if (firstProd) {
      setCartItems([
        {
          productId: firstProd.id,
          quantity: 1,
          unitPrice: firstProd.sellingPrice,
          discount: 0,
        },
      ]);
    } else {
      setCartItems([]);
    }
    setFormError('');
    setIsCreateModalOpen(true);
  };

  const handleAddCartRow = () => {
    const availableProd = products.find((p) => p.totalQuantity > 0) || products[0];
    if (!availableProd) return;
    setCartItems([
      ...cartItems,
      {
        productId: availableProd.id,
        quantity: 1,
        unitPrice: availableProd.sellingPrice,
        discount: 0,
      },
    ]);
  };

  const handleRemoveCartRow = (idx: number) => {
    if (cartItems.length <= 1) return;
    setCartItems(cartItems.filter((_, i) => i !== idx));
  };

  const handleItemChange = (idx: number, field: string, val: any) => {
    const updated = [...cartItems];
    if (field === 'productId') {
      const prod = products.find((p) => p.id === val);
      updated[idx] = {
        ...updated[idx],
        productId: val,
        unitPrice: prod?.sellingPrice || 0,
      };
    } else if (field === 'quantity') {
      updated[idx] = { ...updated[idx], quantity: parseInt(val) || 1 };
    } else if (field === 'unitPrice') {
      updated[idx] = { ...updated[idx], unitPrice: parseFloat(val) || 0 };
    } else if (field === 'discount') {
      updated[idx] = { ...updated[idx], discount: parseFloat(val) || 0 };
    }
    setCartItems(updated);
  };

  // Live order calculations
  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );
  const totalDiscount = cartItems.reduce((sum, item) => sum + item.discount, 0);
  const taxableAmount = Math.max(0, subtotal - totalDiscount);
  const taxRate = activeBusiness?.defaultTaxRate || 0;
  const taxAmount = (taxableAmount * taxRate) / 100;
  const grandTotal = taxableAmount + taxAmount;

  const handleSubmitSale = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (cartItems.length === 0) {
      setFormError('Cart is empty. Please add at least one product.');
      return;
    }

    if (cartItems.some((it) => it.quantity <= 0)) {
      setFormError('All quantities must be greater than 0.');
      return;
    }

    const selectedCust = customers.find((c) => c.id === customerId);
    const customerName = selectedCust ? selectedCust.fullName : 'Walk-in / Cash Customer';

    const result = createSale({
      customerId: selectedCust?.id,
      customerName,
      customerEmail: selectedCust?.email,
      customerPhone: selectedCust?.phone,
      warehouseId,
      items: cartItems,
      paymentMethod,
      notes,
    });

    if (!result.success) {
      setFormError(result.error || 'Failed to complete sale.');
      return;
    }

    setIsCreateModalOpen(false);
    if (result.sale) {
      setViewingInvoice(result.sale);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Invoice Number', 'Customer', 'Date', 'Items Count', 'Subtotal', 'Tax', 'Total Amount', 'Payment Method', 'Status'];
    const rows = filteredSales.map((s) => [
      s.saleNumber,
      s.customerName,
      s.saleDate,
      s.items.length,
      s.subtotal,
      s.taxTotal,
      s.totalAmount,
      s.paymentMethod,
      s.status,
    ]);
    downloadCSV(`stockora_sales_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Sales Orders & Invoices</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Process point-of-sale or wholesale orders with verified stock deduction and print customer invoices.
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
            Create Sale Order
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
            placeholder="Search invoice #, customer name..."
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
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={selectedPaymentMethod}
            onChange={(e) => setSelectedPaymentMethod(e.target.value)}
            className="px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
          >
            <option value="all">All Payment Methods</option>
            <option value="Cash">Cash</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Card">Card</option>
            <option value="Other">Other</option>
          </select>
        </div>
      </div>

      {/* Sales Data Table */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Invoice #</th>
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Items</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">
                    {sale.saleNumber}
                  </td>
                  <td className="py-3 px-4 font-semibold text-slate-800">
                    {sale.customerName}
                  </td>
                  <td className="py-3 px-4 text-slate-500 font-mono text-[11px]">
                    {formatDate(sale.saleDate)}
                  </td>
                  <td className="py-3 px-4 text-slate-600">
                    {sale.items.length} product(s)
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-slate-900 text-sm">
                    {formatCurrency(sale.totalAmount)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {sale.paymentMethod}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {sale.status === 'completed' ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                        <CheckCircle className="w-3.5 h-3.5" /> Paid & Fulfilled
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full">
                        <XCircle className="w-3.5 h-3.5" /> Cancelled
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => setViewingInvoice(sale)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                        title="View Printable Invoice"
                      >
                        <Printer className="w-4 h-4" />
                      </button>

                      {sale.status === 'completed' && (
                        <button
                          onClick={() => {
                            if (confirm(`Cancel and restock invoice ${sale.saleNumber}? This will safely return all items back into warehouse stock.`)) {
                              cancelSale(sale.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Void & Restock Sale"
                        >
                          <RotateCcw className="w-4 h-4" />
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

      {/* Create Sale Order Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">New Sales Order & Stock Deduction</h3>
              <button onClick={() => setIsCreateModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmitSale} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Customer</label>
                  <select
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    <option value="">Walk-in / Retail Counter</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>{c.fullName} ({c.companyName || 'Individual'})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Fulfillment Warehouse</label>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Credit / Debit Card</option>
                    <option value="Bank Transfer">Bank Wire Transfer</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              {/* Cart Items */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">Sale Line Items</span>
                  <button
                    type="button"
                    onClick={handleAddCartRow}
                    className="text-xs text-[#16A36A] hover:underline font-semibold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Product
                  </button>
                </div>

                <div className="space-y-2">
                  {cartItems.map((item, idx) => {
                    const prod = products.find((p) => p.id === item.productId);
                    const isLow = (prod?.totalQuantity || 0) < item.quantity;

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
                                {p.name} ({p.sku}) — Stock: {p.totalQuantity} {p.unit}
                              </option>
                            ))}
                          </select>
                          {isLow && !activeBusiness?.allowNegativeStock && (
                            <span className="text-[10px] text-rose-600 font-semibold block mt-0.5">
                              Warning: Only {prod?.totalQuantity} available in catalog!
                            </span>
                          )}
                        </div>

                        <div className="w-20">
                          <input
                            type="number"
                            min="1"
                            placeholder="Qty"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-bold text-center"
                          />
                        </div>

                        <div className="w-24">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Price"
                            value={item.unitPrice}
                            onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-mono text-right"
                          />
                        </div>

                        <div className="w-20">
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="Discount"
                            value={item.discount}
                            onChange={(e) => handleItemChange(idx, 'discount', e.target.value)}
                            className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg font-mono text-right"
                          />
                        </div>

                        <div className="w-24 text-right font-mono font-bold text-xs text-slate-800">
                          {formatCurrency(item.quantity * item.unitPrice - item.discount)}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleRemoveCartRow(idx)}
                          disabled={cartItems.length <= 1}
                          className="p-1.5 text-slate-400 hover:text-rose-600 disabled:opacity-20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* Calculation Summary */}
                <div className="pt-2 flex justify-end gap-6 text-xs text-slate-600">
                  <div className="space-y-1 text-right">
                    <div>Gross Items Subtotal: <strong className="font-mono">{formatCurrency(subtotal)}</strong></div>
                    <div>Item Discounts: <strong className="font-mono text-amber-600">-{formatCurrency(totalDiscount)}</strong></div>
                    <div>Estimated Tax ({taxRate}%): <strong className="font-mono">{formatCurrency(taxAmount)}</strong></div>
                    <div className="text-base font-bold text-slate-900 pt-1 border-t border-slate-200">
                      Total Invoice: <span className="text-[#16A36A] font-mono">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notes / Instructions</label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. Paid in full, customer picked up at warehouse..."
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
                  Confirm & Deduct Stock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      {viewingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-8 my-8 space-y-6 print-shadow-none">
            {/* Invoice Header */}
            <div className="flex justify-between items-start border-b border-slate-200 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#16A36A] flex items-center justify-center text-white font-bold text-base">
                    S
                  </div>
                  <span className="text-xl font-bold text-slate-900">{activeBusiness?.name}</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{activeBusiness?.address || '1482 Industrial Parkway, Suite 400'}</p>
                <p className="text-xs text-slate-500">{activeBusiness?.city}, {activeBusiness?.country}</p>
                <p className="text-xs text-slate-500">Tax ID: {activeBusiness?.taxNumber || 'US-9482104-TX'}</p>
              </div>

              <div className="text-right">
                <span className="text-2xl font-bold tracking-tight text-[#172B4D] block uppercase">INVOICE</span>
                <span className="font-mono text-xs font-bold text-slate-600 block mt-1">{viewingInvoice.saleNumber}</span>
                <span className="text-xs text-slate-400 block">{formatDateTime(viewingInvoice.saleDate)}</span>
              </div>
            </div>

            {/* Billed To / Payment Details */}
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">Billed To:</span>
                <p className="font-bold text-slate-900 text-sm">{viewingInvoice.customerName}</p>
                {viewingInvoice.customerEmail && <p className="text-slate-600">{viewingInvoice.customerEmail}</p>}
                {viewingInvoice.customerPhone && <p className="text-slate-600">{viewingInvoice.customerPhone}</p>}
              </div>

              <div className="text-right">
                <span className="font-semibold text-slate-400 uppercase tracking-wider block mb-1">Payment Status:</span>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                  PAID IN FULL
                </span>
                <p className="text-slate-600 mt-1">Method: {viewingInvoice.paymentMethod}</p>
                <p className="text-slate-500">Dispatched from: {viewingInvoice.warehouseName}</p>
              </div>
            </div>

            {/* Itemized Table */}
            <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Unit Price</th>
                  <th className="py-2.5 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {viewingInvoice.items.map((it) => (
                  <tr key={it.id}>
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{it.productName}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-500">{it.productSku}</td>
                    <td className="py-2.5 px-3 text-center font-bold text-slate-800">{it.quantity}</td>
                    <td className="py-2.5 px-3 text-right font-mono">{formatCurrency(it.unitPrice)}</td>
                    <td className="py-2.5 px-3 text-right font-mono font-bold text-slate-900">{formatCurrency(it.totalPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Calculation Totals */}
            <div className="flex justify-between items-center text-xs pt-2">
              <div className="text-slate-500 italic">
                {viewingInvoice.notes ? `“${viewingInvoice.notes}”` : 'Thank you for your business!'}
              </div>
              <div className="text-right space-y-1">
                <div>Subtotal: <strong className="font-mono">{formatCurrency(viewingInvoice.subtotal)}</strong></div>
                {viewingInvoice.discountTotal > 0 && (
                  <div>Discount: <strong className="font-mono text-amber-600">-{formatCurrency(viewingInvoice.discountTotal)}</strong></div>
                )}
                <div>Tax: <strong className="font-mono">{formatCurrency(viewingInvoice.taxTotal)}</strong></div>
                <div className="text-base font-bold text-slate-900 pt-1 border-t border-slate-200">
                  Total Paid: <span className="font-mono text-[#16A36A]">{formatCurrency(viewingInvoice.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Footer / Print controls */}
            <div className="flex justify-between pt-4 border-t border-slate-200 no-print">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" /> Print Invoice
              </button>
              <button
                onClick={() => setViewingInvoice(null)}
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
