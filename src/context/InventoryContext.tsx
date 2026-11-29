'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  Category,
  Brand,
  Warehouse,
  InventoryLevel,
  StockMovement,
  StockAdjustment,
  Supplier,
  Customer,
  Purchase,
  Sale,
  StockTransfer,
  AppNotification,
  AdjustmentReason,
  PaymentMethod,
  PurchaseStatus,
} from '@/types';
import { useAuth } from './AuthContext';
import { loadDatabase, saveDatabase, resetDatabaseToDemo, calculateStockStatus, getInitialState } from '@/lib/storage';
import { generateSKU } from '@/lib/utils';

interface InventoryContextType {
  products: Product[];
  categories: Category[];
  brands: Brand[];
  warehouses: Warehouse[];
  inventoryLevels: InventoryLevel[];
  stockMovements: StockMovement[];
  stockAdjustments: StockAdjustment[];
  suppliers: Supplier[];
  customers: Customer[];
  purchases: Purchase[];
  sales: Sale[];
  stockTransfers: StockTransfer[];
  notifications: AppNotification[];
  unreadNotificationsCount: number;

  // Product Operations
  addProduct: (productData: Omit<Product, 'id' | 'businessId' | 'status' | 'stockStatus' | 'createdAt' | 'updatedAt'>) => Product;
  editProduct: (id: string, updates: Partial<Product>) => void;
  archiveProduct: (id: string) => void;

  // Categories & Brands
  addCategory: (name: string, description?: string) => Category;
  editCategory: (id: string, name: string, description?: string) => void;
  deleteCategory: (id: string) => { success: boolean; error?: string };
  addBrand: (name: string, description?: string) => Brand;
  editBrand: (id: string, name: string, description?: string) => void;
  deleteBrand: (id: string) => { success: boolean; error?: string };

  // Warehouses
  addWarehouse: (wh: Omit<Warehouse, 'id' | 'businessId' | 'status' | 'createdAt'>) => Warehouse;
  editWarehouse: (id: string, updates: Partial<Warehouse>) => void;
  archiveWarehouse: (id: string) => void;

  // Stock Adjustments & Movements
  recordStockAdjustment: (data: {
    productId: string;
    warehouseId: string;
    adjustmentType: 'increase' | 'decrease';
    quantity: number;
    reason: AdjustmentReason;
    notes?: string;
  }) => { success: boolean; error?: string };

  // Suppliers & Customers
  addSupplier: (data: Omit<Supplier, 'id' | 'businessId' | 'status' | 'createdAt'>) => Supplier;
  editSupplier: (id: string, updates: Partial<Supplier>) => void;
  archiveSupplier: (id: string) => void;
  addCustomer: (data: Omit<Customer, 'id' | 'businessId' | 'status' | 'createdAt'>) => Customer;
  editCustomer: (id: string, updates: Partial<Customer>) => void;
  archiveCustomer: (id: string) => void;

  // Purchases
  createPurchase: (data: Omit<Purchase, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>) => Purchase;
  receivePurchase: (purchaseId: string, itemsToReceive?: { productId: string; receivedQuantity: number }[]) => { success: boolean; error?: string };
  cancelPurchase: (purchaseId: string) => void;

  // Sales
  createSale: (data: {
    customerId?: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    warehouseId: string;
    items: { productId: string; quantity: number; unitPrice: number; discount?: number }[];
    paymentMethod: PaymentMethod;
    notes?: string;
  }) => { success: boolean; error?: string; sale?: Sale };
  cancelSale: (saleId: string) => { success: boolean; error?: string };

  // Stock Transfers
  createStockTransfer: (data: {
    sourceWarehouseId: string;
    destinationWarehouseId: string;
    items: { productId: string; quantity: number }[];
    notes?: string;
  }) => { success: boolean; error?: string; transfer?: StockTransfer };
  dispatchStockTransfer: (transferId: string) => { success: boolean; error?: string };
  receiveStockTransfer: (transferId: string) => { success: boolean; error?: string };

  // Notifications
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;

  // Settings & Reset
  updateBusinessSettings: (updates: {
    name?: string;
    currency?: string;
    currencySymbol?: string;
    timezone?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
    invoicePrefix?: string;
    purchasePrefix?: string;
    allowNegativeStock?: boolean;
    defaultTaxRate?: number;
    defaultPaymentMethod?: string;
  }) => void;
  resetDemoData: () => void;
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const { activeBusiness, user } = useAuth();
  const [dbState, setDbState] = useState(() => getInitialState());

  useEffect(() => {
    setDbState(loadDatabase());
  }, []);

  const currentBusinessId = activeBusiness?.id || 'biz_northstar_001';

  // Helper to persist state
  const updateDb = useCallback((updater: (prev: typeof dbState) => typeof dbState) => {
    setDbState((prev) => {
      const next = updater(prev);
      saveDatabase(next);
      return next;
    });
  }, []);

  // Filter entities by active business
  const products = dbState.products.filter((p) => p.businessId === currentBusinessId);
  const categories = dbState.categories.filter((c) => c.businessId === currentBusinessId);
  const brands = dbState.brands.filter((b) => b.businessId === currentBusinessId);
  const warehouses = dbState.warehouses.filter((w) => w.businessId === currentBusinessId);
  const inventoryLevels = dbState.inventoryLevels.filter((i) => i.businessId === currentBusinessId);
  const stockMovements = dbState.stockMovements.filter((m) => m.businessId === currentBusinessId);
  const stockAdjustments = dbState.stockAdjustments.filter((a) => a.businessId === currentBusinessId);
  const suppliers = dbState.suppliers.filter((s) => s.businessId === currentBusinessId);
  const customers = dbState.customers.filter((c) => c.businessId === currentBusinessId);
  const purchases = dbState.purchases.filter((p) => p.businessId === currentBusinessId);
  const sales = dbState.sales.filter((s) => s.businessId === currentBusinessId);
  const stockTransfers = dbState.stockTransfers.filter((t) => t.businessId === currentBusinessId);
  const notifications = dbState.notifications.filter((n) => n.businessId === currentBusinessId);

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  // PRODUCT OPERATIONS
  const addProduct = (productData: Omit<Product, 'id' | 'businessId' | 'status' | 'stockStatus' | 'createdAt' | 'updatedAt'>): Product => {
    const id = `prod_${Date.now()}`;
    const sku = productData.sku.trim() || generateSKU();
    const totalQuantity = productData.totalQuantity || 0;
    const stockStatus = calculateStockStatus(totalQuantity, productData.minStockLevel || 5);
    const now = new Date().toISOString();

    const categoryObj = categories.find((c) => c.id === productData.categoryId);
    const brandObj = brands.find((b) => b.id === productData.brandId);
    const warehouseObj = warehouses.find((w) => w.id === productData.defaultWarehouseId);
    const supplierObj = suppliers.find((s) => s.id === productData.defaultSupplierId);

    const newProduct: Product = {
      ...productData,
      id,
      sku,
      businessId: currentBusinessId,
      categoryName: categoryObj?.name || 'General',
      brandName: brandObj?.name || 'General',
      defaultWarehouseName: warehouseObj?.name || 'Default Warehouse',
      defaultSupplierName: supplierObj?.name,
      status: 'active',
      totalQuantity,
      stockStatus,
      createdAt: now,
      updatedAt: now,
    };

    // Create initial inventory level in default warehouse
    const invLevel: InventoryLevel = {
      id: `inv_${Date.now()}`,
      businessId: currentBusinessId,
      productId: id,
      warehouseId: productData.defaultWarehouseId,
      quantity: totalQuantity,
      reservedQuantity: 0,
      updatedAt: now,
    };

    // If initial quantity > 0, record opening stock movement
    const movement: StockMovement | null = totalQuantity > 0 ? {
      id: `mov_${Date.now()}`,
      businessId: currentBusinessId,
      productId: id,
      productName: newProduct.name,
      productSku: newProduct.sku,
      warehouseId: productData.defaultWarehouseId,
      warehouseName: warehouseObj?.name || 'Warehouse',
      movementType: 'opening_stock',
      quantityChanged: totalQuantity,
      previousQuantity: 0,
      newQuantity: totalQuantity,
      referenceNumber: `OP-${sku}`,
      reason: 'Initial opening stock',
      performedBy: user?.fullName || 'System',
      createdAt: now,
    } : null;

    updateDb((prev) => ({
      ...prev,
      products: [newProduct, ...prev.products],
      inventoryLevels: [...prev.inventoryLevels, invLevel],
      stockMovements: movement ? [movement, ...prev.stockMovements] : prev.stockMovements,
    }));

    return newProduct;
  };

  const editProduct = (id: string, updates: Partial<Product>) => {
    updateDb((prev) => {
      const updatedProducts = prev.products.map((p) => {
        if (p.id !== id) return p;
        const updated = { ...p, ...updates, updatedAt: new Date().toISOString() };
        if (updates.minStockLevel !== undefined || updates.totalQuantity !== undefined) {
          updated.stockStatus = calculateStockStatus(updated.totalQuantity, updated.minStockLevel);
        }
        return updated;
      });
      return { ...prev, products: updatedProducts };
    });
  };

  const archiveProduct = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === id ? { ...p, status: 'archived' } : p)),
    }));
  };

  // CATEGORIES & BRANDS
  const addCategory = (name: string, description?: string): Category => {
    const newCat: Category = {
      id: `cat_${Date.now()}`,
      businessId: currentBusinessId,
      name,
      description,
      productCount: 0,
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, categories: [...prev.categories, newCat] }));
    return newCat;
  };

  const editCategory = (id: string, name: string, description?: string) => {
    updateDb((prev) => ({
      ...prev,
      categories: prev.categories.map((c) => (c.id === id ? { ...c, name, description } : c)),
      products: prev.products.map((p) => (p.categoryId === id ? { ...p, categoryName: name } : p)),
    }));
  };

  const deleteCategory = (id: string): { success: boolean; error?: string } => {
    const inUse = products.some((p) => p.categoryId === id && p.status === 'active');
    if (inUse) {
      return { success: false, error: 'Cannot delete category because it is currently assigned to active products. Please reassign products first.' };
    }
    updateDb((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== id),
    }));
    return { success: true };
  };

  const addBrand = (name: string, description?: string): Brand => {
    const newBrand: Brand = {
      id: `brd_${Date.now()}`,
      businessId: currentBusinessId,
      name,
      description,
      productCount: 0,
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, brands: [...prev.brands, newBrand] }));
    return newBrand;
  };

  const editBrand = (id: string, name: string, description?: string) => {
    updateDb((prev) => ({
      ...prev,
      brands: prev.brands.map((b) => (b.id === id ? { ...b, name, description } : b)),
      products: prev.products.map((p) => (p.brandId === id ? { ...p, brandName: name } : p)),
    }));
  };

  const deleteBrand = (id: string): { success: boolean; error?: string } => {
    const inUse = products.some((p) => p.brandId === id && p.status === 'active');
    if (inUse) {
      return { success: false, error: 'Cannot delete brand because active products are assigned to it.' };
    }
    updateDb((prev) => ({
      ...prev,
      brands: prev.brands.filter((b) => b.id !== id),
    }));
    return { success: true };
  };

  // WAREHOUSES
  const addWarehouse = (wh: Omit<Warehouse, 'id' | 'businessId' | 'status' | 'createdAt'>): Warehouse => {
    const newWh: Warehouse = {
      ...wh,
      id: `wh_${Date.now()}`,
      businessId: currentBusinessId,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, warehouses: [...prev.warehouses, newWh] }));
    return newWh;
  };

  const editWarehouse = (id: string, updates: Partial<Warehouse>) => {
    updateDb((prev) => ({
      ...prev,
      warehouses: prev.warehouses.map((w) => (w.id === id ? { ...w, ...updates } : w)),
    }));
  };

  const archiveWarehouse = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      warehouses: prev.warehouses.map((w) => (w.id === id ? { ...w, status: 'archived' } : w)),
    }));
  };

  // STOCK ADJUSTMENTS
  const recordStockAdjustment = (data: {
    productId: string;
    warehouseId: string;
    adjustmentType: 'increase' | 'decrease';
    quantity: number;
    reason: AdjustmentReason;
    notes?: string;
  }): { success: boolean; error?: string } => {
    const product = products.find((p) => p.id === data.productId);
    if (!product) return { success: false, error: 'Product not found.' };

    const warehouse = warehouses.find((w) => w.id === data.warehouseId);
    if (!warehouse) return { success: false, error: 'Warehouse not found.' };

    // Find current level in warehouse
    const currentLevel = inventoryLevels.find(
      (inv) => inv.productId === data.productId && inv.warehouseId === data.warehouseId
    );
    const prevWarehouseQty = currentLevel?.quantity || 0;
    const delta = data.adjustmentType === 'increase' ? data.quantity : -data.quantity;
    const newWarehouseQty = prevWarehouseQty + delta;

    if (newWarehouseQty < 0 && !activeBusiness?.allowNegativeStock) {
      return {
        success: false,
        error: `Adjustment would result in negative stock (${newWarehouseQty}) in ${warehouse.name}. Negative stock is disabled in settings.`,
      };
    }

    const prevTotalQty = product.totalQuantity;
    const newTotalQty = prevTotalQty + delta;
    const newStockStatus = calculateStockStatus(newTotalQty, product.minStockLevel);
    const now = new Date().toISOString();

    const movementType = data.adjustmentType === 'increase' ? 'adjustment_add' : (data.reason === 'Damaged items' ? 'damaged' : 'adjustment_remove');

    const newAdjustment: StockAdjustment = {
      id: `adj_${Date.now()}`,
      businessId: currentBusinessId,
      productId: data.productId,
      warehouseId: data.warehouseId,
      adjustmentType: data.adjustmentType,
      quantity: data.quantity,
      reason: data.reason,
      notes: data.notes,
      performedBy: user?.fullName || 'Alex Mercer',
      createdAt: now,
    };

    const newMovement: StockMovement = {
      id: `mov_${Date.now()}`,
      businessId: currentBusinessId,
      productId: data.productId,
      productName: product.name,
      productSku: product.sku,
      warehouseId: data.warehouseId,
      warehouseName: warehouse.name,
      movementType,
      quantityChanged: delta,
      previousQuantity: prevWarehouseQty,
      newQuantity: newWarehouseQty,
      referenceNumber: `ADJ-${Math.floor(1000 + Math.random() * 9000)}`,
      reason: `${data.reason}: ${data.notes || ''}`.trim(),
      performedBy: user?.fullName || 'Alex Mercer',
      createdAt: now,
    };

    updateDb((prev) => {
      // Update or create inventory level
      let updatedLevels = [...prev.inventoryLevels];
      const existingIdx = updatedLevels.findIndex(
        (i) => i.productId === data.productId && i.warehouseId === data.warehouseId
      );
      if (existingIdx >= 0) {
        updatedLevels[existingIdx] = {
          ...updatedLevels[existingIdx],
          quantity: newWarehouseQty,
          updatedAt: now,
        };
      } else {
        updatedLevels.push({
          id: `inv_${Date.now()}`,
          businessId: currentBusinessId,
          productId: data.productId,
          warehouseId: data.warehouseId,
          quantity: newWarehouseQty,
          reservedQuantity: 0,
          updatedAt: now,
        });
      }

      // Update product total quantity and status
      const updatedProducts = prev.products.map((p) =>
        p.id === data.productId
          ? { ...p, totalQuantity: newTotalQty, stockStatus: newStockStatus, updatedAt: now }
          : p
      );

      return {
        ...prev,
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        stockAdjustments: [newAdjustment, ...prev.stockAdjustments],
        stockMovements: [newMovement, ...prev.stockMovements],
      };
    });

    return { success: true };
  };

  // SUPPLIERS & CUSTOMERS
  const addSupplier = (data: Omit<Supplier, 'id' | 'businessId' | 'status' | 'createdAt'>): Supplier => {
    const newSup: Supplier = {
      ...data,
      id: `sup_${Date.now()}`,
      businessId: currentBusinessId,
      status: 'active',
      totalPurchasesCount: 0,
      totalPurchasesAmount: 0,
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, suppliers: [newSup, ...prev.suppliers] }));
    return newSup;
  };

  const editSupplier = (id: string, updates: Partial<Supplier>) => {
    updateDb((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    }));
  };

  const archiveSupplier = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      suppliers: prev.suppliers.map((s) => (s.id === id ? { ...s, status: 'archived' } : s)),
    }));
  };

  const addCustomer = (data: Omit<Customer, 'id' | 'businessId' | 'status' | 'createdAt'>): Customer => {
    const newCust: Customer = {
      ...data,
      id: `cust_${Date.now()}`,
      businessId: currentBusinessId,
      status: 'active',
      totalSalesCount: 0,
      totalSpent: 0,
      createdAt: new Date().toISOString(),
    };
    updateDb((prev) => ({ ...prev, customers: [newCust, ...prev.customers] }));
    return newCust;
  };

  const editCustomer = (id: string, updates: Partial<Customer>) => {
    updateDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  };

  const archiveCustomer = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === id ? { ...c, status: 'archived' } : c)),
    }));
  };

  // PURCHASES
  const createPurchase = (data: Omit<Purchase, 'id' | 'businessId' | 'createdAt' | 'updatedAt'>): Purchase => {
    const now = new Date().toISOString();
    const newPurchase: Purchase = {
      ...data,
      id: `po_${Date.now()}`,
      businessId: currentBusinessId,
      createdAt: now,
      updatedAt: now,
    };
    updateDb((prev) => ({
      ...prev,
      purchases: [newPurchase, ...prev.purchases],
    }));
    return newPurchase;
  };

  const receivePurchase = (
    purchaseId: string,
    itemsToReceive?: { productId: string; receivedQuantity: number }[]
  ): { success: boolean; error?: string } => {
    const po = purchases.find((p) => p.id === purchaseId);
    if (!po) return { success: false, error: 'Purchase order not found.' };
    if (po.status === 'received') {
      return { success: false, error: 'This purchase order has already been fully received.' };
    }

    const now = new Date().toISOString();
    const movementsToAdd: StockMovement[] = [];

    updateDb((prev) => {
      let updatedLevels = [...prev.inventoryLevels];
      let updatedProducts = [...prev.products];

      // Update purchase items received quantities
      const updatedItems = po.items.map((item) => {
        const itemReceipt = itemsToReceive
          ? itemsToReceive.find((r) => r.productId === item.productId)
          : null;
        const additionalQty = itemReceipt
          ? itemReceipt.receivedQuantity
          : item.orderedQuantity - (item.receivedQuantity || 0);

        if (additionalQty <= 0) return item;

        const newReceivedQty = (item.receivedQuantity || 0) + additionalQty;

        // Apply inventory increment for destination warehouse
        const existingLevelIdx = updatedLevels.findIndex(
          (inv) => inv.productId === item.productId && inv.warehouseId === po.warehouseId
        );
        const prevWhQty = existingLevelIdx >= 0 ? updatedLevels[existingLevelIdx].quantity : 0;
        const newWhQty = prevWhQty + additionalQty;

        if (existingLevelIdx >= 0) {
          updatedLevels[existingLevelIdx] = {
            ...updatedLevels[existingLevelIdx],
            quantity: newWhQty,
            updatedAt: now,
          };
        } else {
          updatedLevels.push({
            id: `inv_${Date.now()}_${item.productId}`,
            businessId: currentBusinessId,
            productId: item.productId,
            warehouseId: po.warehouseId,
            quantity: newWhQty,
            reservedQuantity: 0,
            updatedAt: now,
          });
        }

        // Update product total
        const productIdx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (productIdx >= 0) {
          const oldProd = updatedProducts[productIdx];
          const newTotal = oldProd.totalQuantity + additionalQty;
          updatedProducts[productIdx] = {
            ...oldProd,
            totalQuantity: newTotal,
            stockStatus: calculateStockStatus(newTotal, oldProd.minStockLevel),
            updatedAt: now,
          };
        }

        // Record stock movement
        movementsToAdd.push({
          id: `mov_${Date.now()}_${item.productId}`,
          businessId: currentBusinessId,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          warehouseId: po.warehouseId,
          warehouseName: po.warehouseName,
          movementType: 'purchase_received',
          quantityChanged: additionalQty,
          previousQuantity: prevWhQty,
          newQuantity: newWhQty,
          referenceNumber: po.purchaseNumber,
          reason: `Goods received from ${po.supplierName}`,
          performedBy: user?.fullName || 'Alex Mercer',
          createdAt: now,
        });

        return {
          ...item,
          receivedQuantity: newReceivedQty,
        };
      });

      // Check if all items received
      const allReceived = updatedItems.every((i) => i.receivedQuantity >= i.orderedQuantity);
      const newStatus: PurchaseStatus = allReceived ? 'received' : 'partially_received';

      const updatedPurchases = prev.purchases.map((p) =>
        p.id === purchaseId
          ? { ...p, status: newStatus, items: updatedItems, updatedAt: now }
          : p
      );

      // Notification
      const newNotif: AppNotification = {
        id: `notif_${Date.now()}`,
        businessId: currentBusinessId,
        title: `Purchase Received: ${po.purchaseNumber}`,
        message: `Inventory updated for items received from ${po.supplierName}.`,
        type: 'purchase_received',
        read: false,
        linkUrl: '/dashboard/purchases',
        createdAt: now,
      };

      return {
        ...prev,
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        purchases: updatedPurchases,
        stockMovements: [...movementsToAdd, ...prev.stockMovements],
        notifications: [newNotif, ...prev.notifications],
      };
    });

    return { success: true };
  };

  const cancelPurchase = (purchaseId: string) => {
    updateDb((prev) => ({
      ...prev,
      purchases: prev.purchases.map((p) => (p.id === purchaseId ? { ...p, status: 'cancelled' } : p)),
    }));
  };

  // SALES
  const createSale = (data: {
    customerId?: string;
    customerName: string;
    customerEmail?: string;
    customerPhone?: string;
    warehouseId: string;
    items: { productId: string; quantity: number; unitPrice: number; discount?: number }[];
    paymentMethod: PaymentMethod;
    notes?: string;
  }): { success: boolean; error?: string; sale?: Sale } => {
    const warehouse = warehouses.find((w) => w.id === data.warehouseId);
    if (!warehouse) return { success: false, error: 'Selected warehouse not found.' };

    // Stock verification
    for (const item of data.items) {
      const prod = products.find((p) => p.id === item.productId);
      if (!prod) return { success: false, error: `Product ID ${item.productId} not found.` };

      const level = inventoryLevels.find(
        (inv) => inv.productId === item.productId && inv.warehouseId === data.warehouseId
      );
      const availableQty = level?.quantity || 0;

      if (availableQty < item.quantity && !activeBusiness?.allowNegativeStock) {
        return {
          success: false,
          error: `Insufficient stock for "${prod.name}". Available in ${warehouse.name}: ${availableQty}, Requested: ${item.quantity}. Enable negative stock in settings to override.`,
        };
      }
    }

    const now = new Date().toISOString();
    const invoicePrefix = activeBusiness?.invoicePrefix || 'INV-2026';
    const saleNumber = `${invoicePrefix}-${Math.floor(1000 + Math.random() * 9000)}`;

    let subtotal = 0;
    let discountTotal = 0;
    let totalCostSnapshot = 0;

    const saleItems = data.items.map((it) => {
      const prod = products.find((p) => p.id === it.productId)!;
      const discount = it.discount || 0;
      const itemTotalPrice = it.quantity * it.unitPrice - discount;
      const itemCost = it.quantity * prod.costPrice;

      subtotal += it.quantity * it.unitPrice;
      discountTotal += discount;
      totalCostSnapshot += itemCost;

      return {
        id: `si_${Date.now()}_${it.productId}`,
        productId: it.productId,
        productName: prod.name,
        productSku: prod.sku,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        unitCostSnapshot: prod.costPrice,
        discount,
        tax: 0,
        totalPrice: itemTotalPrice,
      };
    });

    const taxRate = activeBusiness?.defaultTaxRate || 0;
    const taxableAmount = Math.max(0, subtotal - discountTotal);
    const taxTotal = parseFloat(((taxableAmount * taxRate) / 100).toFixed(2));
    const totalAmount = parseFloat((taxableAmount + taxTotal).toFixed(2));

    const newSale: Sale = {
      id: `sale_${Date.now()}`,
      businessId: currentBusinessId,
      saleNumber,
      customerId: data.customerId,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      warehouseId: data.warehouseId,
      warehouseName: warehouse.name,
      saleDate: now,
      status: 'completed',
      paymentMethod: data.paymentMethod,
      paymentStatus: 'paid',
      items: saleItems,
      subtotal,
      discountTotal,
      taxTotal,
      totalAmount,
      totalCostSnapshot,
      notes: data.notes,
      createdBy: user?.fullName || 'Alex Mercer',
      createdAt: now,
    };

    const movementsToAdd: StockMovement[] = [];
    const lowStockAlerts: AppNotification[] = [];

    updateDb((prev) => {
      let updatedLevels = [...prev.inventoryLevels];
      let updatedProducts = [...prev.products];

      for (const item of saleItems) {
        const levelIdx = updatedLevels.findIndex(
          (inv) => inv.productId === item.productId && inv.warehouseId === data.warehouseId
        );
        const prevWhQty = levelIdx >= 0 ? updatedLevels[levelIdx].quantity : 0;
        const newWhQty = prevWhQty - item.quantity;

        if (levelIdx >= 0) {
          updatedLevels[levelIdx] = {
            ...updatedLevels[levelIdx],
            quantity: newWhQty,
            updatedAt: now,
          };
        }

        const productIdx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (productIdx >= 0) {
          const prod = updatedProducts[productIdx];
          const newTotal = prod.totalQuantity - item.quantity;
          const newStatus = calculateStockStatus(newTotal, prod.minStockLevel);
          updatedProducts[productIdx] = {
            ...prod,
            totalQuantity: newTotal,
            stockStatus: newStatus,
            updatedAt: now,
          };

          if (newStatus === 'low_stock' || newStatus === 'out_of_stock') {
            lowStockAlerts.push({
              id: `notif_${Date.now()}_${item.productId}`,
              businessId: currentBusinessId,
              title: newStatus === 'out_of_stock' ? `Out of Stock: ${prod.name}` : `Low Stock Alert: ${prod.name}`,
              message: `Stock level dropped to ${newTotal} ${prod.unit} following sale ${saleNumber}.`,
              type: newStatus === 'out_of_stock' ? 'out_of_stock' : 'low_stock',
              read: false,
              linkUrl: '/dashboard/inventory',
              createdAt: now,
            });
          }
        }

        movementsToAdd.push({
          id: `mov_${Date.now()}_${item.productId}`,
          businessId: currentBusinessId,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          warehouseId: data.warehouseId,
          warehouseName: warehouse.name,
          movementType: 'sale_deduction',
          quantityChanged: -item.quantity,
          previousQuantity: prevWhQty,
          newQuantity: newWhQty,
          referenceNumber: saleNumber,
          reason: `Sale to ${data.customerName}`,
          performedBy: user?.fullName || 'Alex Mercer',
          createdAt: now,
        });
      }

      // Update customer total spend
      const updatedCustomers = prev.customers.map((c) => {
        if (data.customerId && c.id === data.customerId) {
          return {
            ...c,
            totalSalesCount: (c.totalSalesCount || 0) + 1,
            totalSpent: (c.totalSpent || 0) + totalAmount,
          };
        }
        return c;
      });

      return {
        ...prev,
        sales: [newSale, ...prev.sales],
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        customers: updatedCustomers,
        stockMovements: [...movementsToAdd, ...prev.stockMovements],
        notifications: [...lowStockAlerts, ...prev.notifications],
      };
    });

    return { success: true, sale: newSale };
  };

  const cancelSale = (saleId: string): { success: boolean; error?: string } => {
    const sale = sales.find((s) => s.id === saleId);
    if (!sale) return { success: false, error: 'Sale not found.' };
    if (sale.status === 'cancelled') return { success: false, error: 'Sale is already cancelled.' };

    const now = new Date().toISOString();
    const movementsToAdd: StockMovement[] = [];

    updateDb((prev) => {
      let updatedLevels = [...prev.inventoryLevels];
      let updatedProducts = [...prev.products];

      for (const item of sale.items) {
        const levelIdx = updatedLevels.findIndex(
          (inv) => inv.productId === item.productId && inv.warehouseId === sale.warehouseId
        );
        const prevWhQty = levelIdx >= 0 ? updatedLevels[levelIdx].quantity : 0;
        const newWhQty = prevWhQty + item.quantity;

        if (levelIdx >= 0) {
          updatedLevels[levelIdx] = {
            ...updatedLevels[levelIdx],
            quantity: newWhQty,
            updatedAt: now,
          };
        }

        const prodIdx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (prodIdx >= 0) {
          const prod = updatedProducts[prodIdx];
          const newTotal = prod.totalQuantity + item.quantity;
          updatedProducts[prodIdx] = {
            ...prod,
            totalQuantity: newTotal,
            stockStatus: calculateStockStatus(newTotal, prod.minStockLevel),
            updatedAt: now,
          };
        }

        movementsToAdd.push({
          id: `mov_${Date.now()}_${item.productId}`,
          businessId: currentBusinessId,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          warehouseId: sale.warehouseId,
          warehouseName: sale.warehouseName,
          movementType: 'returned',
          quantityChanged: item.quantity,
          previousQuantity: prevWhQty,
          newQuantity: newWhQty,
          referenceNumber: `VOID-${sale.saleNumber}`,
          reason: `Sale cancelled / restocked`,
          performedBy: user?.fullName || 'Alex Mercer',
          createdAt: now,
        });
      }

      return {
        ...prev,
        sales: prev.sales.map((s) => (s.id === saleId ? { ...s, status: 'cancelled' } : s)),
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        stockMovements: [...movementsToAdd, ...prev.stockMovements],
      };
    });

    return { success: true };
  };

  // STOCK TRANSFERS
  const createStockTransfer = (data: {
    sourceWarehouseId: string;
    destinationWarehouseId: string;
    items: { productId: string; quantity: number }[];
    notes?: string;
  }): { success: boolean; error?: string; transfer?: StockTransfer } => {
    if (data.sourceWarehouseId === data.destinationWarehouseId) {
      return { success: false, error: 'Source and destination warehouses cannot be the same.' };
    }

    const srcWh = warehouses.find((w) => w.id === data.sourceWarehouseId);
    const dstWh = warehouses.find((w) => w.id === data.destinationWarehouseId);
    if (!srcWh || !dstWh) return { success: false, error: 'Warehouse not found.' };

    // Check available stock in source
    for (const item of data.items) {
      const level = inventoryLevels.find(
        (inv) => inv.productId === item.productId && inv.warehouseId === data.sourceWarehouseId
      );
      const available = level?.quantity || 0;
      if (available < item.quantity && !activeBusiness?.allowNegativeStock) {
        const prod = products.find((p) => p.id === item.productId);
        return {
          success: false,
          error: `Insufficient stock in ${srcWh.name} for "${prod?.name || 'item'}". Available: ${available}, Transfer: ${item.quantity}.`,
        };
      }
    }

    const now = new Date().toISOString();
    const transferNumber = `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    const transferItems = data.items.map((it) => {
      const prod = products.find((p) => p.id === it.productId)!;
      return {
        id: `tri_${Date.now()}_${it.productId}`,
        productId: it.productId,
        productName: prod.name,
        productSku: prod.sku,
        quantity: it.quantity,
        receivedQuantity: 0,
      };
    });

    const newTransfer: StockTransfer = {
      id: `tr_${Date.now()}`,
      businessId: currentBusinessId,
      transferNumber,
      sourceWarehouseId: data.sourceWarehouseId,
      sourceWarehouseName: srcWh.name,
      destinationWarehouseId: data.destinationWarehouseId,
      destinationWarehouseName: dstWh.name,
      status: 'draft',
      items: transferItems,
      transferDate: now.split('T')[0],
      notes: data.notes,
      createdBy: user?.fullName || 'Alex Mercer',
      createdAt: now,
      updatedAt: now,
    };

    updateDb((prev) => ({
      ...prev,
      stockTransfers: [newTransfer, ...prev.stockTransfers],
    }));

    return { success: true, transfer: newTransfer };
  };

  const dispatchStockTransfer = (transferId: string): { success: boolean; error?: string } => {
    const transfer = stockTransfers.find((t) => t.id === transferId);
    if (!transfer) return { success: false, error: 'Transfer not found.' };
    if (transfer.status !== 'draft') {
      return { success: false, error: 'Only draft transfers can be dispatched.' };
    }

    const now = new Date().toISOString();
    const movementsToAdd: StockMovement[] = [];

    updateDb((prev) => {
      let updatedLevels = [...prev.inventoryLevels];
      let updatedProducts = [...prev.products];

      for (const item of transfer.items) {
        const levelIdx = updatedLevels.findIndex(
          (inv) => inv.productId === item.productId && inv.warehouseId === transfer.sourceWarehouseId
        );
        const prevWhQty = levelIdx >= 0 ? updatedLevels[levelIdx].quantity : 0;
        const newWhQty = prevWhQty - item.quantity;

        if (levelIdx >= 0) {
          updatedLevels[levelIdx] = {
            ...updatedLevels[levelIdx],
            quantity: newWhQty,
            updatedAt: now,
          };
        }

        // Product total decreases while in transit (or remains in separate in-transit pool)
        const prodIdx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (prodIdx >= 0) {
          const prod = updatedProducts[prodIdx];
          const newTotal = prod.totalQuantity - item.quantity;
          updatedProducts[prodIdx] = {
            ...prod,
            totalQuantity: newTotal,
            stockStatus: calculateStockStatus(newTotal, prod.minStockLevel),
            updatedAt: now,
          };
        }

        movementsToAdd.push({
          id: `mov_${Date.now()}_${item.productId}`,
          businessId: currentBusinessId,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          warehouseId: transfer.sourceWarehouseId,
          warehouseName: transfer.sourceWarehouseName,
          movementType: 'transfer_out',
          quantityChanged: -item.quantity,
          previousQuantity: prevWhQty,
          newQuantity: newWhQty,
          referenceNumber: transfer.transferNumber,
          reason: `Dispatched to ${transfer.destinationWarehouseName}`,
          performedBy: user?.fullName || 'Alex Mercer',
          createdAt: now,
        });
      }

      return {
        ...prev,
        stockTransfers: prev.stockTransfers.map((t) =>
          t.id === transferId ? { ...t, status: 'in_transit', updatedAt: now } : t
        ),
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        stockMovements: [...movementsToAdd, ...prev.stockMovements],
      };
    });

    return { success: true };
  };

  const receiveStockTransfer = (transferId: string): { success: boolean; error?: string } => {
    const transfer = stockTransfers.find((t) => t.id === transferId);
    if (!transfer) return { success: false, error: 'Transfer not found.' };
    if (transfer.status !== 'in_transit') {
      return { success: false, error: 'Only in-transit transfers can be marked as received.' };
    }

    const now = new Date().toISOString();
    const movementsToAdd: StockMovement[] = [];

    updateDb((prev) => {
      let updatedLevels = [...prev.inventoryLevels];
      let updatedProducts = [...prev.products];

      for (const item of transfer.items) {
        const levelIdx = updatedLevels.findIndex(
          (inv) => inv.productId === item.productId && inv.warehouseId === transfer.destinationWarehouseId
        );
        const prevWhQty = levelIdx >= 0 ? updatedLevels[levelIdx].quantity : 0;
        const newWhQty = prevWhQty + item.quantity;

        if (levelIdx >= 0) {
          updatedLevels[levelIdx] = {
            ...updatedLevels[levelIdx],
            quantity: newWhQty,
            updatedAt: now,
          };
        } else {
          updatedLevels.push({
            id: `inv_${Date.now()}_${item.productId}`,
            businessId: currentBusinessId,
            productId: item.productId,
            warehouseId: transfer.destinationWarehouseId,
            quantity: newWhQty,
            reservedQuantity: 0,
            updatedAt: now,
          });
        }

        // Product total increases at destination
        const prodIdx = updatedProducts.findIndex((p) => p.id === item.productId);
        if (prodIdx >= 0) {
          const prod = updatedProducts[prodIdx];
          const newTotal = prod.totalQuantity + item.quantity;
          updatedProducts[prodIdx] = {
            ...prod,
            totalQuantity: newTotal,
            stockStatus: calculateStockStatus(newTotal, prod.minStockLevel),
            updatedAt: now,
          };
        }

        movementsToAdd.push({
          id: `mov_${Date.now()}_${item.productId}`,
          businessId: currentBusinessId,
          productId: item.productId,
          productName: item.productName,
          productSku: item.productSku,
          warehouseId: transfer.destinationWarehouseId,
          warehouseName: transfer.destinationWarehouseName,
          movementType: 'transfer_in',
          quantityChanged: item.quantity,
          previousQuantity: prevWhQty,
          newQuantity: newWhQty,
          referenceNumber: transfer.transferNumber,
          reason: `Received from ${transfer.sourceWarehouseName}`,
          performedBy: user?.fullName || 'Alex Mercer',
          createdAt: now,
        });
      }

      const updatedItems = transfer.items.map((i) => ({ ...i, receivedQuantity: i.quantity }));

      return {
        ...prev,
        stockTransfers: prev.stockTransfers.map((t) =>
          t.id === transferId
            ? { ...t, status: 'received', items: updatedItems, receivedDate: now, updatedAt: now }
            : t
        ),
        inventoryLevels: updatedLevels,
        products: updatedProducts,
        stockMovements: [...movementsToAdd, ...prev.stockMovements],
      };
    });

    return { success: true };
  };

  // NOTIFICATIONS
  const markNotificationAsRead = (id: string) => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsAsRead = () => {
    updateDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.businessId === currentBusinessId ? { ...n, read: true } : n
      ),
    }));
  };

  // BUSINESS SETTINGS
  const updateBusinessSettings = (updates: {
    name?: string;
    currency?: string;
    currencySymbol?: string;
    timezone?: string;
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
    invoicePrefix?: string;
    purchasePrefix?: string;
    allowNegativeStock?: boolean;
    defaultTaxRate?: number;
    defaultPaymentMethod?: string;
  }) => {
    updateDb((prev) => ({
      ...prev,
      businesses: prev.businesses.map((b) => (b.id === currentBusinessId ? { ...b, ...updates } : b)),
    }));
  };

  // RESET DEMO DATA
  const resetDemoData = () => {
    const fresh = resetDatabaseToDemo();
    setDbState(fresh);
  };

  return (
    <InventoryContext.Provider
      value={{
        products,
        categories,
        brands,
        warehouses,
        inventoryLevels,
        stockMovements,
        stockAdjustments,
        suppliers,
        customers,
        purchases,
        sales,
        stockTransfers,
        notifications,
        unreadNotificationsCount,

        addProduct,
        editProduct,
        archiveProduct,

        addCategory,
        editCategory,
        deleteCategory,
        addBrand,
        editBrand,
        deleteBrand,

        addWarehouse,
        editWarehouse,
        archiveWarehouse,

        recordStockAdjustment,

        addSupplier,
        editSupplier,
        archiveSupplier,
        addCustomer,
        editCustomer,
        archiveCustomer,

        createPurchase,
        receivePurchase,
        cancelPurchase,

        createSale,
        cancelSale,

        createStockTransfer,
        dispatchStockTransfer,
        receiveStockTransfer,

        markNotificationAsRead,
        markAllNotificationsAsRead,

        updateBusinessSettings,
        resetDemoData,
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
}

export function useInventory() {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
}
