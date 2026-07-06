"use client"

import { useMemo, useState } from "react";
import { useStore } from "@/src/lib/store";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Badge } from "@/src/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import { money, num } from "@/src/lib/format";
import { Search, Plus, Minus, Trash2, Receipt, Beer, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link"
import { ProductType } from "@/src/lib/types";
import ProductCard from "@/src/components/ProductCard";
import CartCard from "@/src/components/CartCard";
import { UsePostApi } from "@/src/config/Action";
export type CartLine = {
  product_id: string;
  product_name: string;
  unit_type: "piece" | "crate";
  unit_price: number;
  quantity: number;
  pieces_per_crate: number;
  stock_pieces: number;
};

type AddField<T, NewFields> = T & NewFields;

export default function SalesPage() {
  const { products, recordSale, loading, cart, setCart, addToCart } = useStore();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");
  // const [cart, setCart] = useState<CartLine[]>([]);
  const [customer, setCustomer] = useState("");
  const [payment, setPayment] = useState("cash");
  const [notes, setNotes] = useState("");

  const active = products ? products.filter(p => p.is_active) : [];
  const categories = useMemo(() => ["all", ...Array.from(new Set(active.map(p => p.category)))], [active]);
  const filtered = active.filter(p =>
    (cat === "all" || p.category === cat) &&
    (p.name.toLowerCase().includes(q.toLowerCase()) || p.brand && p.brand.toLowerCase().includes(q.toLowerCase()))
  );


  const setQty = (i: number, qty: number) => setCart(p => p.map((l, k) => k === i ? { ...l, quantity: Math.max(1, qty) } : l));
  const remove = (i: number) => setCart(p => p.filter((_, k) => k !== i));

  const subtotal = cart.reduce((a, l) => a + l.unit_price * l.quantity, 0);
  const total = Math.max(0, subtotal);
  const totalPieces = cart.reduce((a, l) => a + (l.unit_type === "crate" ? l.pieces_per_crate : 1) * l.quantity, 0);

  const newCart: AddField<CartLine, { subtotal: number }>[] = [];

  const checkout = async () => {
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    // Validate stock before sending
    for (const item of cart) {
      const piecesTotal =
        item.unit_type === "crate"
          ? item.quantity * item.pieces_per_crate
          : item.quantity;

      const fresh = products?.find((p) => p._id === item.product_id);

      if (fresh && piecesTotal > Number(fresh.stock_pieces)) {
        toast.error(
          `${item.product_name}: only ${fresh.stock_pieces} pieces left in stock`
        );
        return;
      }
    }

    const saleItems = cart.map((item) => ({
      product_id: item.product_id,
      product_name: item.product_name,
      unit_type: item.unit_type,
      quantity: item.quantity,
      pieces_total:
        item.unit_type === "crate"
          ? item.quantity * item.pieces_per_crate
          : item.quantity,
      unit_price: item.unit_price,
      subtotal: item.unit_price * item.quantity,
    }));

    try {

      const response = await recordSale({
        customer_name: customer || null,
        payment_method: payment,
        notes: notes || null,
        items: saleItems,
      });

      if (response?.success) {
        toast.success("Sale recorded!");

        setCart([]);
        setCustomer("");
        setPayment("cash");
        setNotes("");
      } else {
        toast.error(response?.message || "Failed to record sale");
      }
    } catch (err: any) {
      toast.error(err.message || "Something went wrong");
    }
  };



  return (
    <div className="p-4 md:p-6 grid lg:grid-cols-[1fr_400px] gap-6 max-w-[1600px] mx-auto">
      <div className="space-y-4 min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-primary font-semibold">Point of Sale</p>
            <h1 className="text-3xl font-extrabold">New Sale</h1>
            <p className="text-muted-foreground text-sm">Tap products to add. Sell by crate or by piece.</p>
          </div>
          <div className="flex gap-2 items-center">
            <div className="relative">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input className="pl-9 w-64" placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} />
            </div>
            <Select value={cat} onValueChange={setCat}>
              <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
              <SelectContent>{categories.map(c => <SelectItem key={c} value={c}>{c === "all" ? "All categories" : c}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-3">
          {
            loading.product ? <div className="col-span-full text-center py-12 text-muted-foreground">Loading products...</div> : (
              filtered.length === 0 ? <div className="col-span-full text-center py-12 text-muted-foreground">No products found.</div> : (
                filtered.map(p => (
                  <ProductCard key={p._id} p={p} addToCart={addToCart} />
                ))
              )
            )
          }
          {/* {filtered.map(p => (
            <ProductCard key={p._id} p={p} addToCart={addToCart} />
          ))}
          {filtered.length === 0 && <div className="col-span-full text-center py-12 text-muted-foreground">No products match.</div>} */}
        </div>
      </div>

      <CartCard
        cart={cart} setQty={setQty} remove={remove}
        customer={customer} setCustomer={setCustomer}
        payment={payment} setPayment={setPayment}
        loading={loading.recordSale}
        notes={notes} setNotes={setNotes}
        subtotal={subtotal} total={total} totalPieces={totalPieces}
        checkout={checkout}
      />
    </div>

  );
}

// function Row({label, value, muted}:{label:string;value:string;muted?:boolean}) {
//   return <div className="flex justify-between"><span className="text-muted-foreground">{label}</span><span className={muted?"text-muted-foreground":"font-medium"}>{value}</span></div>;
// }
