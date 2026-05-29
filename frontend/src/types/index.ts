export type UserRole = 'ADMIN' | 'WAREHOUSE_STAFF' | 'MANAGER';
export type StockMovementType = 'IN' | 'OUT';

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  name: string;
  _count?: { products: number };
};

export type Supplier = {
  id: string;
  name: string;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
};

export type Customer = Supplier;

export type WarehouseLocation = {
  id: string;
  name: string;
  shelfCode?: string | null;
  description?: string | null;
  _count?: { products: number };
};

export type Product = {
  id: string;
  brand: string;
  model: string;
  btu: number;
  serialNumber?: string | null;
  barcode?: string | null;
  categoryId: string;
  warehouseLocationId: string;
  minStock: number;
  currentStock: number;
  price: string | number;
  description?: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  category?: Category;
  warehouseLocation?: WarehouseLocation;
};

export type DeliveryNote = {
  id: string;
  stockMovementId: string;
  fileUrl: string;
  fileName: string;
  fileType: string;
  uploadedAt: string;
};

export type StockMovement = {
  id: string;
  productId: string;
  type: StockMovementType;
  quantity: number;
  supplierId?: string | null;
  customerId?: string | null;
  userId: string;
  vehiclePlate?: string | null;
  note?: string | null;
  createdAt: string;
  product: Product;
  supplier?: Supplier | null;
  customer?: Customer | null;
  deliveryNote?: DeliveryNote | null;
  user?: User;
};

export type DashboardSummary = {
  totalProducts: number;
  productCount?: number;
  totalStockQuantity: number;
  totalStock?: number;
  stockQuantity?: number;
  criticalStockCount?: number;
  criticalStock?: number;
  criticalProducts: Product[];
  totalStockValue: number;
  stockValue?: number;
  recentMovements: StockMovement[];
  topOutgoingProducts: Array<{ product: Product; quantity: number }>;
  stockByCategory: Array<{ name: string; value: number }>;
};

export type StockReport = {
  totalStockQuantity: number;
  totalStockValue: number;
  criticalProducts: Product[];
  products: Array<Product & { stockValue: number }>;
};

export type MovementsReport = {
  totalIn: number;
  totalOut: number;
  movementCount: number;
  movements: StockMovement[];
};
