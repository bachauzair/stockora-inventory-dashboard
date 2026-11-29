import {
  Business,
  Category,
  Brand,
  Warehouse,
  Product,
  InventoryLevel,
  StockMovement,
  StockAdjustment,
  Supplier,
  Customer,
  Purchase,
  Sale,
  StockTransfer,
  AppNotification,
  UserProfile,
  StockStatus,
} from '@/types';
import {
  DEMO_BUSINESS,
  DEMO_BUSINESS_ID,
  DEMO_USER,
  DEMO_CATEGORIES,
  DEMO_BRANDS,
  DEMO_WAREHOUSES,
  DEMO_PRODUCTS,
  DEMO_INVENTORY_LEVELS,
  DEMO_PURCHASES,
  DEMO_SALES,
  DEMO_STOCK_TRANSFERS,
  DEMO_STOCK_MOVEMENTS,
  DEMO_NOTIFICATIONS,
  DEMO_SUPPLIERS,
  DEMO_CUSTOMERS,
} from './demo-data';

export interface StockoraDatabaseState {
  businesses: Business[];
  users: UserProfile[];
  categories: Category[];
  brands: Brand[];
  warehouses: Warehouse[];
  products: Product[];
  inventoryLevels: InventoryLevel[];
  stockMovements: StockMovement[];
  stockAdjustments: StockAdjustment[];
  suppliers: Supplier[];
  customers: Customer[];
  purchases: Purchase[];
  sales: Sale[];
  stockTransfers: StockTransfer[];
  notifications: AppNotification[];
}

const STORAGE_KEY = 'stockora_db_v1';

const BROKEN_IMAGE_MAP: Record<string, string> = {
  'https://images.unsplash.com/photo-1580481077195-c54d31a5f6e8?w=300&auto=format&fit=crop&q=80':
    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=300&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1609592426504-8e6d9711681f?w=300&auto=format&fit=crop&q=80':
    'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=300&auto=format&fit=crop&q=80',
};

// Initial state builder
export function getInitialState(): StockoraDatabaseState {
  return {
    businesses: [DEMO_BUSINESS],
    users: [DEMO_USER],
    categories: [...DEMO_CATEGORIES],
    brands: [...DEMO_BRANDS],
    warehouses: [...DEMO_WAREHOUSES],
    products: [...DEMO_PRODUCTS],
    inventoryLevels: [...DEMO_INVENTORY_LEVELS],
    stockMovements: [...DEMO_STOCK_MOVEMENTS],
    stockAdjustments: [],
    suppliers: [...DEMO_SUPPLIERS],
    customers: [...DEMO_CUSTOMERS],
    purchases: [...DEMO_PURCHASES],
    sales: [...DEMO_SALES],
    stockTransfers: [...DEMO_STOCK_TRANSFERS],
    notifications: [...DEMO_NOTIFICATIONS],
  };
}

export function loadDatabase(): StockoraDatabaseState {
  if (typeof window === 'undefined') {
    return getInitialState();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialState();
      saveDatabase(initial);
      return initial;
    }
    const parsed: StockoraDatabaseState = JSON.parse(raw);
    let changed = false;
    if (parsed.products && Array.isArray(parsed.products)) {
      parsed.products = parsed.products.map((p) => {
        if (p.imageUrl && BROKEN_IMAGE_MAP[p.imageUrl]) {
          changed = true;
          return { ...p, imageUrl: BROKEN_IMAGE_MAP[p.imageUrl] };
        }
        return p;
      });
      if (changed) {
        saveDatabase(parsed);
      }
    }
    return parsed;
  } catch (err) {
    console.error('Failed to load database from localStorage, initializing fresh', err);
    const initial = getInitialState();
    saveDatabase(initial);
    return initial;
  }
}

export function saveDatabase(data: StockoraDatabaseState): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Failed to save database to localStorage', err);
  }
}

export function resetDatabaseToDemo(): StockoraDatabaseState {
  const initial = getInitialState();
  saveDatabase(initial);
  return initial;
}

export function calculateStockStatus(quantity: number, minLevel: number): StockStatus {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= minLevel) return 'low_stock';
  return 'in_stock';
}
