'use client';

import React, { useState, useMemo } from 'react';
import { useInventory } from '@/context/InventoryContext';
import { useAuth } from '@/context/AuthContext';
import {
  Package,
  Plus,
  Search,
  Filter,
  Download,
  Edit2,
  Archive,
  Eye,
  AlertTriangle,
  XCircle,
  CheckCircle,
  Barcode,
  ArrowUpDown,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { formatCurrency, generateSKU, generateBarcode, downloadCSV, formatDateTime } from '@/lib/utils';
import { Product, StockStatus } from '@/types';
import { ProductImage } from '@/components/common/ProductImage';

export default function ProductsPage() {
  const {
    products,
    categories,
    brands,
    warehouses,
    suppliers,
    stockMovements,
    addProduct,
    editProduct,
    archiveProduct,
  } = useInventory();

  // Filters & Controls
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'quantity'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    barcode: '',
    imageUrl: '',
    categoryId: '',
    brandId: '',
    description: '',
    costPrice: 0,
    sellingPrice: 0,
    minStockLevel: 5,
    unit: 'pcs',
    defaultSupplierId: '',
    defaultWarehouseId: '',
    initialQuantity: 0,
  });
  const [formError, setFormError] = useState('');

  // Active (non-archived) products
  const activeProducts = useMemo(() => {
    return products.filter((p) => p.status === 'active');
  }, [products]);

  // Filtered & Sorted products
  const filteredProducts = useMemo(() => {
    return activeProducts
      .filter((p) => {
        const matchesSearch =
          p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (p.barcode && p.barcode.toLowerCase().includes(searchTerm.toLowerCase()));

        const matchesCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
        const matchesStatus = selectedStatus === 'all' || p.stockStatus === selectedStatus;
        const matchesWarehouse = selectedWarehouse === 'all' || p.defaultWarehouseId === selectedWarehouse;

        return matchesSearch && matchesCat && matchesStatus && matchesWarehouse;
      })
      .sort((a, b) => {
        let comp = 0;
        if (sortBy === 'name') comp = a.name.localeCompare(b.name);
        if (sortBy === 'price') comp = a.sellingPrice - b.sellingPrice;
        if (sortBy === 'quantity') comp = a.totalQuantity - b.totalQuantity;
        return sortOrder === 'asc' ? comp : -comp;
      });
  }, [activeProducts, searchTerm, selectedCategory, selectedStatus, selectedWarehouse, sortBy, sortOrder]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const paginatedProducts = filteredProducts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setFormData({
      name: '',
      sku: generateSKU(),
      barcode: generateBarcode(),
      imageUrl: '',
      categoryId: categories[0]?.id || '',
      brandId: brands[0]?.id || '',
      description: '',
      costPrice: 0,
      sellingPrice: 0,
      minStockLevel: 5,
      unit: 'pcs',
      defaultSupplierId: suppliers[0]?.id || '',
      defaultWarehouseId: warehouses[0]?.id || '',
      initialQuantity: 0,
    });
    setFormError('');
    setIsAddModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (p: Product) => {
    setEditingProduct(p);
    setFormData({
      name: p.name,
      sku: p.sku,
      barcode: p.barcode || '',
      imageUrl: p.imageUrl || '',
      categoryId: p.categoryId,
      brandId: p.brandId || '',
      description: p.description || '',
      costPrice: p.costPrice,
      sellingPrice: p.sellingPrice,
      minStockLevel: p.minStockLevel,
      unit: p.unit,
      defaultSupplierId: p.defaultSupplierId || '',
      defaultWarehouseId: p.defaultWarehouseId,
      initialQuantity: p.totalQuantity,
    });
    setFormError('');
  };

  // Submit Product (Add or Edit)
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!formData.name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    const skuTrimmed = formData.sku.trim() || generateSKU();

    // Check duplicate SKU (only among active products, excluding currently edited)
    const duplicateSKU = activeProducts.some(
      (p) => p.sku.toLowerCase() === skuTrimmed.toLowerCase() && p.id !== editingProduct?.id
    );
    if (duplicateSKU) {
      setFormError(`SKU "${skuTrimmed}" is already used by another product. SKUs must be unique.`);
      return;
    }

    if (editingProduct) {
      editProduct(editingProduct.id, {
        name: formData.name,
        sku: skuTrimmed,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl,
        categoryId: formData.categoryId,
        brandId: formData.brandId,
        description: formData.description,
        costPrice: Number(formData.costPrice),
        sellingPrice: Number(formData.sellingPrice),
        minStockLevel: Number(formData.minStockLevel),
        unit: formData.unit,
        defaultSupplierId: formData.defaultSupplierId,
        defaultWarehouseId: formData.defaultWarehouseId,
      });
      setEditingProduct(null);
    } else {
      addProduct({
        name: formData.name,
        sku: skuTrimmed,
        barcode: formData.barcode,
        imageUrl: formData.imageUrl || 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80',
        categoryId: formData.categoryId || categories[0]?.id || 'cat_1',
        brandId: formData.brandId || brands[0]?.id,
        description: formData.description,
        costPrice: Number(formData.costPrice),
        sellingPrice: Number(formData.sellingPrice),
        minStockLevel: Number(formData.minStockLevel),
        unit: formData.unit,
        defaultSupplierId: formData.defaultSupplierId,
        defaultWarehouseId: formData.defaultWarehouseId || warehouses[0]?.id || 'wh_main',
        totalQuantity: Number(formData.initialQuantity),
      });
      setIsAddModalOpen(false);
    }
  };

  // CSV Export
  const handleExportCSV = () => {
    const headers = ['Product Name', 'SKU', 'Barcode', 'Category', 'Brand', 'Selling Price', 'Cost Price', 'Stock Qty', 'Unit', 'Stock Status'];
    const rows = filteredProducts.map((p) => [
      p.name,
      p.sku,
      p.barcode || '',
      p.categoryName || '',
      p.brandName || '',
      p.sellingPrice,
      p.costPrice,
      p.totalQuantity,
      p.unit,
      p.stockStatus,
    ]);
    downloadCSV(`stockora_products_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
  };

  const getStatusBadge = (status: StockStatus) => {
    switch (status) {
      case 'in_stock':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E8F7EF] text-[#16A36A] border border-emerald-200">
            <CheckCircle className="w-3.5 h-3.5" />
            In Stock
          </span>
        );
      case 'low_stock':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            Low Stock
          </span>
        );
      case 'out_of_stock':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Out of Stock
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172B4D]">Product Management</h1>
          <p className="text-sm text-[#738096] mt-0.5">
            Manage your master product catalog, SKUs, barcode tracking, and cost margins.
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
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#16A36A] hover:bg-[#138e5c] text-white text-xs font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E4E9F0] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search input */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by product name, SKU, barcode..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Stock Status Filter */}
          <div>
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            >
              <option value="all">All Stock Statuses</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>

          {/* Warehouse Filter */}
          <div>
            <select
              value={selectedWarehouse}
              onChange={(e) => {
                setSelectedWarehouse(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 text-xs bg-[#F5F7FA] border border-[#E4E9F0] rounded-xl text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#16A36A]"
            >
              <option value="all">All Warehouses</option>
              {warehouses.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Products Data Table */}
      <div className="bg-white rounded-2xl border border-[#E4E9F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-[#E4E9F0] text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Product</th>
                <th className="py-3.5 px-4">SKU / Barcode</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Cost Price</th>
                <th className="py-3.5 px-4">Selling Price</th>
                <th className="py-3.5 px-4">Stock Qty</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F0]">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <Package className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No products match your filters</p>
                    <p className="text-xs text-slate-400 mt-1">Try clearing the search query or category filters.</p>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    {/* Product Name & Image */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <ProductImage
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <button
                            onClick={() => setViewingProduct(p)}
                            className="font-semibold text-slate-800 hover:text-[#16A36A] text-left line-clamp-1 transition-colors"
                          >
                            {p.name}
                          </button>
                          <span className="text-[11px] text-slate-400 block">{p.brandName || 'Brand'}</span>
                        </div>
                      </div>
                    </td>

                    {/* SKU & Barcode */}
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                      <div className="font-semibold text-slate-800">{p.sku}</div>
                      {p.barcode && <div className="text-slate-400 text-[10px]">{p.barcode}</div>}
                    </td>

                    {/* Category */}
                    <td className="py-3 px-4 text-slate-600">
                      <span className="px-2 py-1 bg-slate-100 rounded-md text-[11px] font-medium text-slate-700">
                        {p.categoryName}
                      </span>
                    </td>

                    {/* Cost Price */}
                    <td className="py-3 px-4 font-mono text-slate-600">
                      {formatCurrency(p.costPrice)}
                    </td>

                    {/* Selling Price */}
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">
                      {formatCurrency(p.sellingPrice)}
                    </td>

                    {/* Stock Quantity */}
                    <td className="py-3 px-4">
                      <span className="font-bold text-slate-900 text-sm">{p.totalQuantity}</span>
                      <span className="text-[10px] text-slate-400 ml-1">{p.unit}</span>
                      <div className="text-[10px] text-slate-400">Min: {p.minStockLevel}</div>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3 px-4">
                      {getStatusBadge(p.stockStatus)}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => setViewingProduct(p)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenEditModal(p)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm(`Archive product "${p.name}"? It will be safely preserved for historical sales and reports.`)) {
                              archiveProduct(p.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Archive Product"
                        >
                          <Archive className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-4 border-t border-[#E4E9F0] flex items-center justify-between text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-slate-700">{filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</span> to{' '}
            <span className="font-semibold text-slate-700">{Math.min(currentPage * pageSize, filteredProducts.length)}</span> of{' '}
            <span className="font-semibold text-slate-700">{filteredProducts.length}</span> products
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-semibold text-slate-700">
              {currentPage} / {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Add or Edit Product Modal */}
      {(isAddModalOpen || editingProduct) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingProduct ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                onClick={() => {
                  setIsAddModalOpen(false);
                  setEditingProduct(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Product Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ergonomic Office Desk"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">
                      SKU <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, sku: generateSKU() })}
                      className="text-[10px] text-[#16A36A] hover:underline font-semibold"
                    >
                      Generate Auto
                    </button>
                  </div>
                  <input
                    type="text"
                    required
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    placeholder="e.g. EC-DK-60"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-slate-700">Barcode / UPC</label>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, barcode: generateBarcode() })}
                      className="text-[10px] text-[#16A36A] hover:underline font-semibold"
                    >
                      Generate Barcode
                    </button>
                  </div>
                  <input
                    type="text"
                    value={formData.barcode}
                    onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                    placeholder="e.g. 893410294864"
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Brand</label>
                  <select
                    value={formData.brandId}
                    onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Cost Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.costPrice}
                    onChange={(e) => setFormData({ ...formData, costPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Selling Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                {!editingProduct && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Initial Opening Quantity</label>
                    <input
                      type="number"
                      min="0"
                      value={formData.initialQuantity}
                      onChange={(e) => setFormData({ ...formData, initialQuantity: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Min. Stock Alert Threshold</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.minStockLevel}
                    onChange={(e) => setFormData({ ...formData, minStockLevel: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Default Warehouse</label>
                  <select
                    value={formData.defaultWarehouseId}
                    onChange={(e) => setFormData({ ...formData, defaultWarehouseId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {warehouses.map((w) => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Default Supplier</label>
                  <select
                    value={formData.defaultSupplierId}
                    onChange={(e) => setFormData({ ...formData, defaultSupplierId: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL (Optional)</label>
                  <input
                    type="url"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Product specifications, notes, materials..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:ring-2 focus:ring-[#16A36A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setEditingProduct(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#16A36A] text-white rounded-xl hover:bg-[#138e5c]"
                >
                  {editingProduct ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Product Details Modal */}
      {viewingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full p-6 my-8 space-y-6">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <ProductImage
                  src={viewingProduct.imageUrl}
                  alt={viewingProduct.name}
                  className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0"
                  iconClassName="w-7 h-7 text-slate-400"
                />
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">{viewingProduct.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                      SKU: {viewingProduct.sku}
                    </span>
                    {getStatusBadge(viewingProduct.stockStatus)}
                  </div>
                </div>
              </div>
              <button onClick={() => setViewingProduct(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {/* Quick Stat Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Selling Price</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(viewingProduct.sellingPrice)}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Cost Price</span>
                <span className="text-sm font-bold text-slate-900">{formatCurrency(viewingProduct.costPrice)}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Current Stock</span>
                <span className="text-sm font-bold text-emerald-600">{viewingProduct.totalQuantity} {viewingProduct.unit}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[11px] text-slate-400 block font-medium">Inventory Value</span>
                <span className="text-sm font-bold text-slate-900">
                  {formatCurrency(viewingProduct.totalQuantity * viewingProduct.costPrice)}
                </span>
              </div>
            </div>

            {/* Product Meta details */}
            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Category:</span>
                <span className="font-semibold text-slate-800">{viewingProduct.categoryName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Brand:</span>
                <span className="font-semibold text-slate-800">{viewingProduct.brandName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Barcode:</span>
                <span className="font-mono text-slate-800">{viewingProduct.barcode || '—'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-50">
                <span className="text-slate-400">Supplier:</span>
                <span className="font-semibold text-slate-800">{viewingProduct.defaultSupplierName || '—'}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Default Warehouse:</span>
                <span className="font-semibold text-slate-800">{viewingProduct.defaultWarehouseName || 'Central'}</span>
              </div>
              {viewingProduct.description && (
                <div className="pt-2 text-slate-600 italic">
                  &ldquo;{viewingProduct.description}&rdquo;
                </div>
              )}
            </div>

            {/* Product Movement Ledger history */}
            <div className="border-t border-slate-100 pt-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2">
                Stock Movement History
              </h4>
              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {stockMovements
                  .filter((m) => m.productId === viewingProduct.id)
                  .map((m) => (
                    <div
                      key={m.id}
                      className="p-2 bg-slate-50 rounded-lg flex items-center justify-between text-[11px]"
                    >
                      <div>
                        <span className="font-semibold text-slate-800 capitalize">
                          {m.movementType.replace('_', ' ')}
                        </span>
                        <span className="text-slate-400 ml-2">({m.referenceNumber})</span>
                        <div className="text-[10px] text-slate-400">{formatDateTime(m.createdAt)}</div>
                      </div>
                      <span className={`font-bold ${m.quantityChanged > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                        {m.quantityChanged > 0 ? `+${m.quantityChanged}` : m.quantityChanged}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div className="flex justify-between items-center pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  if (confirm(`Archive ${viewingProduct.name}?`)) {
                    archiveProduct(viewingProduct.id);
                    setViewingProduct(null);
                  }
                }}
                className="text-xs text-rose-600 hover:underline font-semibold"
              >
                Archive Product
              </button>
              <button
                onClick={() => setViewingProduct(null)}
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
