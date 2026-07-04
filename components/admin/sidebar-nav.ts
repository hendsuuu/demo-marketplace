import {
  LayoutDashboard, ShoppingCart, Package, Users, Boxes,
  Megaphone, BarChart3, FileText, Bot, Settings, Truck, Factory,
} from "lucide-react";

export const ADMIN_NAV = [
  { section: "Utama", items: [
    { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
    { label: "Pesanan", href: "/admin/orders", icon: ShoppingCart, badge: "12" },
    { label: "Produk", href: "/admin/products", icon: Package },
    { label: "Pelanggan", href: "/admin/customers", icon: Users },
    { label: "Inventaris", href: "/admin/inventory", icon: Boxes },
    { label: "Jasa Pengiriman", href: "/admin/shipping", icon: Truck },
    { label: "Supplier", href: "/admin/suppliers", icon: Factory },
  ]},
  { section: "Pertumbuhan", items: [
    { label: "Marketing", href: "/admin/marketing", icon: Megaphone },
    { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    { label: "Laporan", href: "/admin/reports", icon: FileText },
  ]},
  { section: "AI & Sistem", items: [
    { label: "AI Assistant", href: "/admin/assistant", icon: Bot, highlight: true },
    { label: "Pengaturan", href: "/admin/settings", icon: Settings },
  ]},
] as const;
