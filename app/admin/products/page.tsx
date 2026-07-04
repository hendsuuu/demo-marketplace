"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  Plus, Search, LayoutGrid, List, Pencil, Trash2, MoreVertical, Package,
} from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useDataStore } from "@/lib/store/data-store";
import { categories } from "@/lib/mock/data";
import { CategoryIcon } from "@/components/shared/category-icon";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable } from "@/components/admin/data-table";
import { ProductFormDialog } from "@/components/admin/product-form-dialog";
import { ProductThumb } from "@/components/shared/product-thumb";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { formatIDR, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export default function ProductsPage() {
  const products = useDataStore((s) => s.products);
  const deleteProduct = useDataStore((s) => s.deleteProduct);

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [view, setView] = useState<"table" | "grid">("table");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [toDelete, setToDelete] = useState<Product | null>(null);

  const filtered = useMemo(() => {
    let list = products;
    if (catFilter !== "all") list = list.filter((p) => p.categoryId === catFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q));
    }
    return list;
  }, [products, search, catFilter]);

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (p: Product) => { setEditing(p); setFormOpen(true); };
  const confirmDelete = () => {
    if (toDelete) {
      deleteProduct(toDelete.id);
      toast.success("Produk dihapus", { description: toDelete.name });
      setToDelete(null);
    }
  };

  const columns: ColumnDef<Product>[] = [
    {
      accessorKey: "name",
      header: "Produk",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <ProductThumb image={row.original.image} className="h-10 w-10 rounded-md" />
          <div>
            <div className="line-clamp-1 font-medium text-heading">{row.original.name}</div>
            <div className="text-xs text-muted">{row.original.sku}</div>
          </div>
        </div>
      ),
    },
    { accessorKey: "categoryName", header: "Kategori", cell: ({ getValue }) => <span className="text-sm text-body">{getValue<string>()}</span> },
    { accessorKey: "price", header: "Harga", cell: ({ getValue }) => <span className="font-medium">{formatIDR(getValue<number>())}</span> },
    {
      accessorKey: "stock", header: "Stok",
      cell: ({ getValue }) => {
        const s = getValue<number>();
        return <span className={cn("font-medium", s === 0 ? "text-danger" : s <= 10 ? "text-sale" : "text-heading")}>{s}</span>;
      },
    },
    { accessorKey: "sold", header: "Terjual", cell: ({ getValue }) => <span className="text-sm text-body">{formatNumber(getValue<number>())}</span> },
    {
      accessorKey: "status", header: "Status",
      cell: ({ getValue }) => {
        const s = getValue<string>();
        return <Badge variant={s === "active" ? "success" : s === "draft" ? "warning" : "secondary"}>{s === "active" ? "Aktif" : s === "draft" ? "Draft" : "Arsip"}</Badge>;
      },
    },
    {
      id: "actions", header: "",
      cell: ({ row }) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm"><MoreVertical className="h-4 w-4" /></Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => openEdit(row.original)}><Pencil className="h-4 w-4" /> Edit</DropdownMenuItem>
            <DropdownMenuItem className="text-danger" onClick={() => setToDelete(row.original)}><Trash2 className="h-4 w-4" /> Hapus</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Produk" description={`${products.length} produk dalam katalog`}>
        <Button onClick={openAdd} className="gap-2"><Plus className="h-4 w-4" /> Tambah Produk</Button>
      </PageHeader>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau SKU..." className="pl-11" />
        </div>
        <Select value={catFilter} onValueChange={setCatFilter}>
          <SelectTrigger className="w-52"><SelectValue placeholder="Semua kategori" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Kategori</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                <span className="flex items-center gap-2"><CategoryIcon color={c.color} className="h-4 w-4 text-primary" /> {c.name}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex rounded-pill border border-border p-1">
          <button onClick={() => setView("table")} className={cn("flex h-8 w-8 items-center justify-center rounded-pill transition", view === "table" ? "bg-primary text-on-primary" : "text-body")}>
            <List className="h-4 w-4" />
          </button>
          <button onClick={() => setView("grid")} className={cn("flex h-8 w-8 items-center justify-center rounded-pill transition", view === "grid" ? "bg-primary text-on-primary" : "text-body")}>
            <LayoutGrid className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Package} title="Tidak ada produk" description="Coba ubah pencarian atau tambah produk baru." action={<Button onClick={openAdd}>Tambah Produk</Button>} />
      ) : view === "table" ? (
        <DataTable columns={columns} data={filtered} pageSize={10} />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4">
          {filtered.slice(0, 24).map((p) => (
            <div key={p.id} className="group overflow-hidden rounded-md border border-border bg-surface shadow-[var(--shadow-card)]">
              <div className="relative">
                <ProductThumb image={p.image} className="aspect-square w-full" />
                <div className="absolute right-2 top-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex h-8 w-8 items-center justify-center rounded-pill bg-surface/90 text-heading shadow-sm"><MoreVertical className="h-4 w-4" /></button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-danger" onClick={() => setToDelete(p)}><Trash2 className="h-4 w-4" /> Hapus</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <div className="p-3">
                <div className="line-clamp-1 text-sm font-medium text-heading">{p.name}</div>
                <div className="text-xs text-muted">{p.categoryName}</div>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-bold text-heading">{formatIDR(p.price)}</span>
                  <span className="text-xs text-muted">Stok {p.stock}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ProductFormDialog open={formOpen} onOpenChange={setFormOpen} product={editing} />

      <Dialog open={!!toDelete} onOpenChange={(v) => !v && setToDelete(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Hapus produk?</DialogTitle>
            <DialogDescription>
              Produk <span className="font-medium text-heading">{toDelete?.name}</span> akan dihapus permanen dari katalog.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setToDelete(null)}>Batal</Button>
            <Button variant="destructive" onClick={confirmDelete}>Hapus</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
