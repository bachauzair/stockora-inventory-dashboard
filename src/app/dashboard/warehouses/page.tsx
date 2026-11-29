'use client';

import React, { useState } from 'react';
import { useInventory } from '@/context/InventoryContext';
import {
  Warehouse as WarehouseIcon,
  Plus,
  Edit2,
  Archive,
  Boxes,
  MapPin,
  Phone,
  User,
  CheckCircle,
  Eye,
} from 'lucide-react';
import { Warehouse } from '@/types';

export default function WarehousesPage() {
  const {
    warehouses,
    inventoryLevels,
    products,
    addWarehouse,
    editWarehouse,
    archiveWarehouse,
  } = useInventory();

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState<Warehouse | null>(null);
  const [viewingWarehouse, setViewingWarehouse] = useState<Warehouse | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    address: '',
    contactPerson: '',
    phone: '',
    description: '',
    isDefault: false,
  });

  const activeWarehouses = warehouses.filter((w) => w.status === 'active');

  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      code: `WH-${Math.floor(100 + Math.random() * 900)}`,
      address: '',
      contactPerson: '',
      phone: '',
      description: '',
      isDefault: false,
    });
    setEditingWarehouse(null);
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (w: Warehouse) => {
    setEditingWarehouse(w);
    setFormData({
      name: w.name,
      code: w.code,
      address: w.address,
      contactPerson: w.contactPerson,
      phone: w.phone,
      description: w.description || '',
      isDefault: !!w.isDefault,
    });
    setIsAddModalOpen(true);
  };

  const handleSaveWarehouse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.code.trim()) return;

    if (editingWarehouse) {
      editWarehouse(editingWarehouse.id, formData);
    } else {
      addWarehouse(formData);
    }
    setIsAddModalOpen(false);
    setEditingWarehouse(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Warehouse & Facility Management</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Configure storage hubs, regional replenishment depots, and facility managers.
          </p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Warehouse
        </button>
      </div>

      {/* Warehouse Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeWarehouses.map((wh) => {
          const whLevels = inventoryLevels.filter((lvl) => lvl.warehouseId === wh.id);
          const totalUnits = whLevels.reduce((sum, lvl) => sum + lvl.quantity, 0);

          return (
            <div
              key={wh.id}
              className="bg-white p-5 rounded-2xl border border-[#E4E9F0] shadow-xs flex flex-col justify-between hover:border-slate-300 transition-all"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-[#172B4D] flex items-center justify-center font-bold">
                    <WarehouseIcon className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewingWarehouse(wh)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors"
                      title="View Stock"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleOpenEditModal(wh)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    {!wh.isDefault && (
                      <button
                        onClick={() => {
                          if (confirm(`Archive warehouse ${wh.name}?`)) archiveWarehouse(wh.id);
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Archive"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">{wh.name}</h3>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold">
                    {wh.code}
                  </span>
                </div>

                {wh.isDefault && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full mt-1">
                    <CheckCircle className="w-3 h-3" /> Default Hub
                  </span>
                )}

                <p className="text-xs text-slate-500 mt-2 line-clamp-2 min-h-[32px]">
                  {wh.description || 'Facility operations and dispatch center.'}
                </p>

                <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span className="truncate">{wh.address}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    <span>Manager: {wh.contactPerson}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{wh.phone}</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Distinct SKUs</span>
                  <span className="font-bold text-slate-800">{whLevels.length} items</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">Total On-Hand</span>
                  <span className="font-bold font-mono text-[#16A36A]">{totalUnits} units</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingWarehouse ? 'Edit Warehouse' : 'Add New Warehouse'}
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSaveWarehouse} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Warehouse Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Southside Distribution Center"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Facility Code *</label>
                  <input
                    type="text"
                    required
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="e.g. WH-SOUTH"
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Physical Address</label>
                <input
                  type="text"
                  required
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Street, City, State/Zip"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Facility Manager</label>
                  <input
                    type="text"
                    required
                    value={formData.contactPerson}
                    onChange={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
                    placeholder="Contact Name"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description / Notes</label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Loading docks, cold storage capabilities, regional zone..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  {editingWarehouse ? 'Save Changes' : 'Create Warehouse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Warehouse Stock View Modal */}
      {viewingWarehouse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-slate-900 text-base">{viewingWarehouse.name} ({viewingWarehouse.code})</h3>
                <p className="text-xs text-slate-500">Live stock quantities in this facility</p>
              </div>
              <button onClick={() => setViewingWarehouse(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
              {inventoryLevels
                .filter((lvl) => lvl.warehouseId === viewingWarehouse.id)
                .map((lvl) => {
                  const prod = products.find((p) => p.id === lvl.productId);
                  return (
                    <div key={lvl.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-semibold text-slate-800">{prod?.name || 'Product'}</span>
                        <span className="font-mono text-slate-400 ml-2">({prod?.sku})</span>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-slate-900 font-mono text-sm">{lvl.quantity}</span>{' '}
                        <span className="text-[10px] text-slate-400">{prod?.unit}</span>
                      </div>
                    </div>
                  );
                })}
            </div>

            <div className="pt-2 text-right border-t border-slate-100">
              <button
                onClick={() => setViewingWarehouse(null)}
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
