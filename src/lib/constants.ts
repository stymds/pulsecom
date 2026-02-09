// Demo account credentials
export const DEMO_ACCOUNTS = [
  {
    email: "owner@pulsecom.demo",
    password: "demo1234",
    role: "owner" as const,
    name: "Alex Owner",
    description: "Full access to all features",
  },
  {
    email: "admin@pulsecom.demo",
    password: "demo1234",
    role: "admin" as const,
    name: "Jordan Admin",
    description: "Manage operations and users",
  },
  {
    email: "staff@pulsecom.demo",
    password: "demo1234",
    role: "staff" as const,
    name: "Morgan Staff",
    description: "Process orders, view inventory",
  },
  {
    email: "viewer@pulsecom.demo",
    password: "demo1234",
    role: "viewer" as const,
    name: "Casey Viewer",
    description: "Read-only access to finances",
  },
] as const;

// Role permissions
export const ROLE_PERMISSIONS = {
  owner: {
    canManageUsers: true,
    canManageProducts: true,
    canManageOrders: true,
    canViewFinances: true,
    canEditFinances: true,
    canViewAnalytics: true,
    canViewCustomers: true,
    canEditCustomers: true,
    canViewInventory: true,
    canEditInventory: true,
  },
  admin: {
    canManageUsers: false,
    canManageProducts: true,
    canManageOrders: true,
    canViewFinances: false,
    canEditFinances: false,
    canViewAnalytics: true,
    canViewCustomers: true,
    canEditCustomers: true,
    canViewInventory: true,
    canEditInventory: true,
  },
  staff: {
    canManageUsers: false,
    canManageProducts: false,
    canManageOrders: false,
    canViewFinances: false,
    canEditFinances: false,
    canViewAnalytics: false,
    canViewCustomers: true,
    canEditCustomers: false,
    canViewInventory: true,
    canEditInventory: false,
  },
  viewer: {
    canManageUsers: false,
    canManageProducts: false,
    canManageOrders: false,
    canViewFinances: true,
    canEditFinances: false,
    canViewAnalytics: false,
    canViewCustomers: false,
    canEditCustomers: false,
    canViewInventory: false,
    canEditInventory: false,
  },
} as const;

// Navigation items
export const NAV_ITEMS = [
  {
    title: "Dashboard",
    href: "/",
    icon: "LayoutDashboard",
    roles: ["owner", "admin", "staff", "viewer"],
  },
  {
    title: "Orders",
    href: "/orders",
    icon: "ShoppingCart",
    roles: ["owner", "admin", "staff"],
  },
  {
    title: "Products",
    href: "/products",
    icon: "Package",
    roles: ["owner", "admin", "staff"],
  },
  {
    title: "Customers",
    href: "/customers",
    icon: "Users",
    roles: ["owner", "admin", "staff"],
  },
  {
    title: "Inventory",
    href: "/inventory",
    icon: "Warehouse",
    roles: ["owner", "admin", "staff"],
  },
  {
    title: "Analytics",
    href: "/analytics",
    icon: "BarChart3",
    roles: ["owner", "admin"],
  },
  {
    title: "Finances",
    href: "/finances",
    icon: "DollarSign",
    roles: ["owner", "viewer"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: "Settings",
    roles: ["owner", "admin", "staff", "viewer"],
  },
] as const;

// Order statuses with colors
export const ORDER_STATUSES = {
  pending: { label: "Pending", color: "bg-yellow-500/10 text-yellow-500" },
  confirmed: { label: "Confirmed", color: "bg-blue-500/10 text-blue-500" },
  processing: { label: "Processing", color: "bg-purple-500/10 text-purple-500" },
  shipped: { label: "Shipped", color: "bg-indigo-500/10 text-indigo-500" },
  delivered: { label: "Delivered", color: "bg-green-500/10 text-green-500" },
  cancelled: { label: "Cancelled", color: "bg-red-500/10 text-red-500" },
  refunded: { label: "Refunded", color: "bg-gray-500/10 text-gray-500" },
} as const;

// Payment statuses
export const PAYMENT_STATUSES = {
  pending: { label: "Pending", color: "bg-yellow-500/10 text-yellow-500" },
  paid: { label: "Paid", color: "bg-green-500/10 text-green-500" },
  failed: { label: "Failed", color: "bg-red-500/10 text-red-500" },
  refunded: { label: "Refunded", color: "bg-gray-500/10 text-gray-500" },
} as const;

// Customer segments
export const CUSTOMER_SEGMENTS = {
  vip: { label: "VIP", color: "bg-purple-500/10 text-purple-500", minSpent: 2000 },
  new: { label: "New", color: "bg-blue-500/10 text-blue-500", maxOrders: 1 },
  "at-risk": { label: "At Risk", color: "bg-orange-500/10 text-orange-500", daysSinceOrder: 90 },
  regular: { label: "Regular", color: "bg-gray-500/10 text-gray-500" },
} as const;

// Expense categories
export const EXPENSE_CATEGORIES = [
  { value: "rent", label: "Rent" },
  { value: "utilities", label: "Utilities" },
  { value: "marketing", label: "Marketing" },
  { value: "shipping", label: "Shipping" },
  { value: "payroll", label: "Payroll" },
  { value: "supplies", label: "Supplies" },
  { value: "software", label: "Software" },
  { value: "other", label: "Other" },
] as const;

// Chart colors (purple theme)
export const CHART_COLORS = {
  primary: "#8B5CF6",
  secondary: "#A78BFA",
  tertiary: "#C4B5FD",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  muted: "#6B7280",
} as const;

// Notification types with colors and icons
export const NOTIFICATION_TYPES = {
  order_placed: {
    label: "New Order",
    color: "bg-green-500/10 text-green-500",
    icon: "ShoppingCart",
  },
  order_status: {
    label: "Order Update",
    color: "bg-blue-500/10 text-blue-500",
    icon: "Package",
  },
  low_stock: {
    label: "Low Stock",
    color: "bg-orange-500/10 text-orange-500",
    icon: "AlertTriangle",
  },
  payment_received: {
    label: "Payment",
    color: "bg-emerald-500/10 text-emerald-500",
    icon: "DollarSign",
  },
  system: {
    label: "System",
    color: "bg-purple-500/10 text-purple-500",
    icon: "Bell",
  },
} as const;
