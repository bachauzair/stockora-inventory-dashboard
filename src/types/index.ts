export type UserRole = 'owner' | 'admin' | 'manager' | 'staff' | 'warehouse_manager';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  avatarUrl?: string;
  businessId: string;
  phone?: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  category: string;
  currency: string;
  currencySymbol: string;
  timezone: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  logoUrl?: string;
  taxNumber?: string;
  invoicePrefix: string;
  purchasePrefix: string;
  allowNegativeStock: boolean;
  defaultTaxRate: number;
  defaultPaymentMethod: string;
  createdAt: string;
}

export interface Category {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  productCount?: number;
  createdAt: string;
}

export interface Brand {
  id: string;
  businessId: string;
  name: string;
  description?: string;
  productCount?: number;
  createdAt: string;
}

export interface Warehouse {
  id: string;
  businessId: string;
  name: string;
  code: string;
  address: string;
  contactPerson: string;
  phone: string;
  description?: string;
  status: 'active' | 'archived';
  isDefault?: boolean;
  createdAt: string;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface Product {
  id: string;
  businessId: string;
  name: string;
  sku: string;
  barcode?: string;
  imageUrl?: string;
  categoryId: string;
  categoryName?: string;
  brandId?: string;
  brandName?: string;
  description?: string;
  costPrice: number;
  sellingPrice: number;
  minStockLevel: number;
  unit: string;
  defaultSupplierId?: string;
  defaultSupplierName?: string;
  defaultWarehouseId: string;
  defaultWarehouseName?: string;
  status: 'active' | 'archived';
  totalQuantity: number;
  stockStatus: StockStatus;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryLevel {
  id: string;
  businessId: string;
  productId: string;
  warehouseId: string;
  quantity: number;
  reservedQuantity: number;
  updatedAt: string;
}

export type MovementType = 
  | 'purchase_received'
  | 'sale_deduction'
  | 'transfer_out'
  | 'transfer_in'
  | 'adjustment_add'
  | 'adjustment_remove'
  | 'damaged'
  | 'returned'
  | 'opening_stock';

export interface StockMovement {
  id: string;
  businessId: string;
  productId: string;
  productName: string;
  productSku: string;
  warehouseId: string;
  warehouseName: string;
  movementType: MovementType;
  quantityChanged: number; // positive or negative
  previousQuantity: number;
  newQuantity: number;
  referenceNumber: string; // e.g. PO-1001, INV-2001, TR-3001, ADJ-4001
  reason?: string;
  performedBy: string;
  createdAt: string;
}

export type AdjustmentReason = 
  | 'Damaged items'
  | 'Lost items'
  | 'Physical stock correction'
  | 'Opening stock'
  | 'Returned goods'
  | 'Other';

export interface StockAdjustment {
  id: string;
  businessId: string;
  productId: string;
  warehouseId: string;
  adjustmentType: 'increase' | 'decrease';
  quantity: number;
  reason: AdjustmentReason;
  notes?: string;
  performedBy: string;
  createdAt: string;
}

export interface Supplier {
  id: string;
  businessId: string;
  name: string;
  companyName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  taxNumber?: string;
  notes?: string;
  status: 'active' | 'archived';
  totalPurchasesCount?: number;
  totalPurchasesAmount?: number;
  createdAt: string;
}

export interface Customer {
  id: string;
  businessId: string;
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  notes?: string;
  status: 'active' | 'archived';
  totalSalesCount?: number;
  totalSpent?: number;
  createdAt: string;
}

export type PurchaseStatus = 'draft' | 'ordered' | 'partially_received' | 'received' | 'cancelled';
export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export interface PurchaseItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  orderedQuantity: number;
  receivedQuantity: number;
  unitCost: number;
  discount: number;
  tax: number;
  totalCost: number;
}

export interface Purchase {
  id: string;
  businessId: string;
  purchaseNumber: string; // e.g. PO-8921
  supplierId: string;
  supplierName: string;
  warehouseId: string;
  warehouseName: string;
  orderDate: string;
  expectedDeliveryDate?: string;
  status: PurchaseStatus;
  paymentStatus: PaymentStatus;
  items: PurchaseItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  shippingCost: number;
  totalAmount: number;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type SaleStatus = 'completed' | 'draft' | 'cancelled' | 'refunded';
export type PaymentMethod = 'Cash' | 'Bank Transfer' | 'Card' | 'Other';

export interface SaleItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  unitPrice: number;
  unitCostSnapshot: number; // for COGS and gross profit calculations
  discount: number;
  tax: number;
  totalPrice: number;
}

export interface Sale {
  id: string;
  businessId: string;
  saleNumber: string; // e.g. INV-2026-001
  customerId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  warehouseId: string;
  warehouseName: string;
  saleDate: string;
  status: SaleStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  items: SaleItem[];
  subtotal: number;
  discountTotal: number;
  taxTotal: number;
  totalAmount: number;
  totalCostSnapshot: number; // Total COGS for gross profit analysis
  notes?: string;
  createdBy: string;
  createdAt: string;
}

export type TransferStatus = 'draft' | 'in_transit' | 'received' | 'cancelled';

export interface StockTransferItem {
  id: string;
  productId: string;
  productName: string;
  productSku: string;
  quantity: number;
  receivedQuantity?: number;
}

export interface StockTransfer {
  id: string;
  businessId: string;
  transferNumber: string; // e.g. TR-5001
  sourceWarehouseId: string;
  sourceWarehouseName: string;
  destinationWarehouseId: string;
  destinationWarehouseName: string;
  status: TransferStatus;
  items: StockTransferItem[];
  transferDate: string;
  receivedDate?: string;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export type NotificationType = 
  | 'low_stock' 
  | 'out_of_stock' 
  | 'purchase_received' 
  | 'sale_completed' 
  | 'transfer_in_transit' 
  | 'transfer_received'
  | 'system';

export interface AppNotification {
  id: string;
  businessId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  linkUrl?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  businessId: string;
  action: string;
  recordType: string;
  recordId: string;
  details: string;
  performedBy: string;
  createdAt: string;
}

