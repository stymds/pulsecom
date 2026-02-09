export * from "./database";

// Extended types for UI components

export interface ProductWithVariants {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  cost_price: number | null;
  sku: string | null;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: {
    id: string;
    name: string;
    slug: string;
  } | null;
  product_variants?: {
    id: string;
    name: string;
    sku: string | null;
    price: number;
    stock_quantity: number;
    low_stock_threshold: number;
  }[];
}

export interface OrderWithDetails {
  id: string;
  order_number: string;
  customer_id: string | null;
  status: string;
  payment_status: string;
  payment_method: string | null;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
  notes: string | null;
  shipping_address: Record<string, unknown> | null;
  billing_address: Record<string, unknown> | null;
  created_at: string;
  updated_at: string;
  customer?: {
    id: string;
    name: string;
    email: string;
  } | null;
  order_items?: {
    id: string;
    product_name: string;
    variant_name: string | null;
    quantity: number;
    unit_price: number;
    total_price: number;
  }[];
}

export interface CustomerWithDetails {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
  customer_addresses?: {
    id: string;
    type: string;
    street: string;
    city: string;
    state: string | null;
    postal_code: string | null;
    country: string;
    is_default: boolean;
  }[];
  orders?: {
    id: string;
    order_number: string;
    status: string;
    total: number;
    created_at: string;
  }[];
}

export interface InventoryItem {
  id: string;
  variant_name: string;
  variant_sku: string | null;
  product_id: string;
  product_name: string;
  product_sku: string | null;
  category_name: string | null;
  price: number;
  stock_quantity: number;
  low_stock_threshold: number;
  is_low_stock: boolean;
}

// Dashboard KPI types
export interface DashboardKPI {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  averageOrderValue: number;
  revenueChange: number;
  ordersChange: number;
  customersChange: number;
  aovChange: number;
}

export interface TodaysPulse {
  revenueToday: number;
  revenueYesterday: number;
  revenueChange: number;
  ordersToday: number;
  ordersYesterday: number;
  ordersChange: number;
  lowStockCount: number;
  pendingOrders: number;
}

// Customer segment types
export type CustomerSegment = "vip" | "new" | "at-risk" | "regular";

export interface CustomerWithSegment extends CustomerWithDetails {
  segment: CustomerSegment;
}

// Chart data types
export interface RevenueChartData {
  date: string;
  revenue: number;
}

export interface OrdersByStatusData {
  status: string;
  count: number;
}

export interface TopProductData {
  name: string;
  revenue: number;
  quantity: number;
}

// Navigation types
export interface NavItem {
  title: string;
  href: string;
  icon: string;
  roles?: string[];
}

// Activity Log types
export type ActivityAction =
  | "order_created"
  | "order_status_changed"
  | "order_cancelled"
  | "product_created"
  | "product_updated"
  | "product_deleted"
  | "customer_created"
  | "customer_updated"
  | "inventory_adjusted"
  | "inventory_restocked";

export type ActivityEntityType =
  | "order"
  | "product"
  | "customer"
  | "product_variant";

export interface ActivityLogWithUser {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
  user?: {
    id: string;
    name: string;
    email: string;
    avatar_url: string | null;
  } | null;
}
