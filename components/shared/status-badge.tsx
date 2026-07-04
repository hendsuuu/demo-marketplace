import { Badge, type BadgeProps } from "@/components/ui/badge";
import type { OrderStatus } from "@/types";

const MAP: Record<OrderStatus, { variant: BadgeProps["variant"]; label: string }> = {
  Waiting: { variant: "warning", label: "Menunggu" },
  Paid: { variant: "info", label: "Dibayar" },
  Packing: { variant: "secondary", label: "Dikemas" },
  Shipping: { variant: "default", label: "Dikirim" },
  Delivered: { variant: "success", label: "Selesai" },
  Cancelled: { variant: "danger", label: "Dibatalkan" },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { variant, label } = MAP[status];
  return <Badge variant={variant}>{label}</Badge>;
}
