"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Product } from "@/types";
import { useDataStore } from "@/lib/store/data-store";
import { categories } from "@/lib/mock/data";
import { CategoryIcon } from "@/components/shared/category-icon";
import { GRADIENTS } from "@/lib/mock/seed";
import { IMAGE_POOLS, ALL_IMAGES } from "@/lib/mock/product-images";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

export function ProductFormDialog({
  open, onOpenChange, product,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  product?: Product | null;
}) {
  const { addProduct, updateProduct } = useDataStore();
  const editing = !!product;

  const [form, setForm] = useState({
    name: "", categoryId: "cat-1", brand: "Aura",
    price: "", stock: "", description: "", glyph: "📦",
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name, categoryId: product.categoryId, brand: product.brand,
        price: String(product.price), stock: String(product.stock),
        description: product.description, glyph: product.glyph,
      });
    } else {
      setForm({ name: "", categoryId: "cat-1", brand: "Aura", price: "", stock: "", description: "", glyph: "📦" });
    }
  }, [product, open]);

  const submit = () => {
    if (!form.name.trim()) return toast.error("Nama produk wajib diisi");
    const cat = categories.find((c) => c.id === form.categoryId)!;
    const payload = {
      name: form.name.trim(),
      categoryId: form.categoryId,
      categoryName: cat.name,
      brand: form.brand,
      price: Number(form.price) || 0,
      stock: Number(form.stock) || 0,
      description: form.description || `${form.name} — produk berkualitas.`,
      glyph: cat.icon,
      gradient: GRADIENTS[cat.color] as [string, string],
      image: product?.image ?? (IMAGE_POOLS[cat.color] ?? ALL_IMAGES)[0],
    };
    if (editing && product) {
      updateProduct(product.id, payload);
      toast.success("Produk diperbarui", { description: form.name });
    } else {
      addProduct(payload);
      toast.success("Produk ditambahkan", { description: form.name });
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle>
          <DialogDescription>
            {editing ? "Perbarui detail produk." : "Isi detail produk untuk menambah ke katalog."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4">
          <div className="space-y-1.5">
            <Label>Nama Produk</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="cth. Aura Wireless Earbuds" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Kategori</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      <span className="flex items-center gap-2"><CategoryIcon color={c.color} className="h-4 w-4 text-primary" /> {c.name}</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Brand</Label>
              <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Harga (Rp)</Label>
              <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="199000" />
            </div>
            <div className="space-y-1.5">
              <Label>Stok</Label>
              <Input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="50" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Deskripsi</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Deskripsi produk..." />
          </div>
        </div>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>Batal</Button>
          <Button onClick={submit}>{editing ? "Simpan Perubahan" : "Tambah Produk"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
