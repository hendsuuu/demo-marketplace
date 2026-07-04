import { Truck } from "lucide-react";
import { CustomerHeader } from "@/components/customer/header";
import { CustomerFooter } from "@/components/customer/footer";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* announcement bar */}
      <div className="bg-primary text-on-primary">
        <div className="container-page flex h-9 items-center justify-center gap-2 text-xs sm:text-sm">
          <Truck className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Gratis ongkir se-Indonesia min. belanja Rp50rb</span>
          <span className="hidden rounded-pill bg-white/20 px-2 py-0.5 font-semibold tracking-wide sm:inline">
            ONGKIRGRATIS
          </span>
        </div>
      </div>
      <CustomerHeader />
      <main className="flex-1">{children}</main>
      <CustomerFooter />
    </div>
  );
}
