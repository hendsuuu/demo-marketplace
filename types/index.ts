// ---------------------------------------------------------------------------
// Domain types — AI-Native Marketplace (frontend prototype, all mock data)
// ---------------------------------------------------------------------------

export type OrderStatus =
  | "Waiting"
  | "Paid"
  | "Packing"
  | "Shipping"
  | "Delivered"
  | "Cancelled";

export type ProductStatus = "active" | "draft" | "archived";

export type CustomerSegment = "New" | "Regular" | "VIP" | "At Risk";

export type PaymentMethod =
  | "QRIS"
  | "Virtual Account"
  | "Bank Transfer"
  | "E-Wallet"
  | "COD";

export type Courier = "JNE" | "J&T" | "SiCepat" | "AnterAja";

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string; // emoji glyph
  color: string; // gradient hue pair key
  productCount: number;
}

export interface ProductVariant {
  name: string;
  options: string[];
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  avatarSeed: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  brand: string;
  price: number;
  compareAtPrice: number | null;
  discountPct: number;
  stock: number;
  rating: number;
  reviewCount: number;
  sold: number;
  description: string;
  tags: string[];
  variants: ProductVariant[];
  gradient: [string, string];
  glyph: string;
  image: string;
  status: ProductStatus;
  featured: boolean;
  flashSale: boolean;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatarSeed: string;
  city: string;
  province: string;
  segment: CustomerSegment;
  totalOrders: number;
  totalSpent: number; // lifetime value
  lastOrderDate: string;
  joinedDate: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
  glyph: string;
  gradient: [string, string];
  image: string;
}

export interface Address {
  name: string;
  phone: string;
  street: string;
  city: string;
  province: string;
  postalCode: string;
}

export interface Order {
  id: string;
  code: string;
  customerId: string;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  discount: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  courier: Courier;
  address: Address;
  createdAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minSpend: number;
  quota: number;
  used: number;
  expiresAt: string;
  active: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  channel: "Instagram" | "TikTok" | "Google Ads" | "Email" | "Affiliate";
  budget: number;
  spent: number;
  reach: number;
  conversions: number;
  roas: number;
  status: "active" | "scheduled" | "ended";
  startDate: string;
  endDate: string;
}

export interface Supplier {
  id: string;
  name: string;
  contact: string;
  city: string;
  productsSupplied: number;
  onTimeRate: number;
}

export interface Warehouse {
  id: string;
  name: string;
  city: string;
  capacity: number;
  used: number;
}

export interface AppNotification {
  id: string;
  type: "order" | "stock" | "review" | "system" | "ai";
  title: string;
  message: string;
  time: string;
  read: boolean;
}

// ---- AI Assistant ----
export type MessageRole = "user" | "assistant";

export interface ToolCall {
  tool: string;
  label: string;
  args: Record<string, string | number>;
  status: "pending" | "running" | "done";
  result?: string;
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  toolCalls?: ToolCall[];
  timestamp: string;
}

export interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  messages: ChatMessage[];
}

export interface RecentAction {
  id: string;
  icon: string;
  label: string;
  detail: string;
  time: string;
}

// ---- Analytics ----
export interface TimePoint {
  label: string;
  value: number;
  [key: string]: string | number;
}
