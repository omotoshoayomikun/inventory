"use client"
import React, { useEffect, useState } from "react";
import { useStore } from "@/src/lib/store";
import { ProductType } from "@/src/lib/types";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Badge } from "@/src/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/src/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/src/components/ui/tabs";
import { money, num } from "@/src/lib/format";
import { Plus, Beer, PackagePlus, Search, AlertTriangle, Edit, Layers, Boxes } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link"
import InventoryCard from "@/src/components/InventoryCard";
import ProductDialog from "@/src/components/ProductDialog";
import RestockDialog from "@/src/components/RestockDialog";
import { UseGetApi } from "@/src/config/Action";

const CATS = ["Soft Drinks", "Beer", "Water", "Juice", "Energy", "Wine", "Spirits", "Other"];

export default function InventoryPage() {
  const { products, loading } = useStore();
  const [q, setQ] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [editing, setEditing] = useState<ProductType | null>(null);
  const [restocking, setRestocking] = useState<ProductType | null>(null);

  const filtered = products?.filter(p =>
    p.name.toLowerCase().includes(q.toLowerCase()) || (p.brand && p.brand.toLowerCase().includes(q.toLowerCase()))
  );

  const totalValue = products?.reduce((a, p) => a + Number(p.stock_pieces) * Number(p.price_per_piece), 0);
  const lowCount = products?.filter(p => Number(p.stock_pieces) <= Number(p.low_stock_threshold)).length;
  const totalPieces = products?.reduce((a, p) => a + Number(p.stock_pieces), 0);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1500px] mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-widest text-primary font-semibold">Stock Room</p>
          <h1 className="text-3xl font-extrabold">Inventory</h1>
          <p className="text-muted-foreground text-sm">Add products, restock crates, keep your shelves honest.</p>
        </div>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger asChild><Button className="bg-gradient-brand"><Plus className="size-4 mr-1" />Add product</Button></DialogTrigger>
          <ProductDialog onClose={() => setAddOpen(false)} />
        </Dialog>
      </header>

      <div className="grid sm:grid-cols-3 gap-4">
        <Mini totalValue={money(Number(totalValue))} detail={`${products?.length} SKUs`} title="Inventory value" />
        <Mini totalValue={num(Number(totalPieces)) ?? "0"} detail={`across all categories`} title="Total pieces on hand" />
        <Mini totalValue={lowCount + " " + (lowCount && lowCount > 0 ? <AlertTriangle className="size-5 text-warning" /> : "")} detail={`below threshold`} title="Low stock" />
        {/* <Card className="p-5">
          <div className="text-xs uppercase tracking-wider text-muted-foreground">
            Low stock</div>
          <div className="text-2xl font-extrabold mt-1 flex items-center gap-2">{lowCount} {lowCount && lowCount > 0 && <AlertTriangle className="size-5 text-warning" />}
          </div>
          <div className="text-xs text-muted-foreground">below threshold</div>
        </Card> */}
      </div>

      <Tabs defaultValue="products">
        <TabsList>
          <TabsTrigger value="products"><Boxes className="size-4 mr-1" />Products</TabsTrigger>
          <TabsTrigger value="movements"><Layers className="size-4 mr-1" />Stock movements</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b">
              <div className="relative max-w-sm">
                <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input className="pl-9" placeholder="Search products" value={q} onChange={e => setQ(e.target.value)} />
              </div>
            </div>
            {
              loading.product ? <div className="p-4 text-center text-muted-foreground">Loading products...</div> : (
                filtered && filtered.length > 0 ? (
                  <InventoryCard filtered={filtered} setRestocking={setRestocking} setEditing={setEditing} />
                ) : (
                  <div className="p-4 text-center text-muted-foreground">
                    No products found.
                  </div>
                )

              )
            }

          </Card>
        </TabsContent>

        <TabsContent value="movements">
          <Card className="p-0 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <th className="p-3">Date</th>
                  <th className="p-3">Product</th>
                  <th className="p-3">Reason</th>
                  <th className="p-3 text-right">Change</th>
                  <th className="p-3">Notes</th>
                </tr>
              </thead>
              <tbody>
                {/* {movements.map(m => (
                  <tr key={m.id} className="border-t">
                    <td className="p-3">{new Date(m.created_at).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</td>
                    <td className="p-3 font-medium">{m.product_name}</td>
                    <td className="p-3"><Badge variant="secondary" className="capitalize">{m.reason}</Badge></td>
                    <td className={`p-3 text-right font-bold ${m.change_pieces > 0 ? "text-success" : "text-destructive"}`}>{m.change_pieces > 0 ? "+" : ""}{m.change_pieces}</td>
                    <td className="p-3 text-muted-foreground">{m.notes}</td>
                  </tr>
                ))} */}
                <tr><td colSpan={5} className="p-12 text-center text-muted-foreground">No stock movements yet.</td></tr>
              </tbody>
            </table>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={!!editing} onOpenChange={() => setEditing(null)}>
        {editing && <ProductDialog product={editing} onClose={() => setEditing(null)} />}
      </Dialog>

      <Dialog open={!!restocking} onOpenChange={() => setRestocking(null)}>
        {restocking && <RestockDialog product={restocking} onClose={() => setRestocking(null)} />}
      </Dialog>
    </div>
  );
}

const Mini = ({ totalValue, detail, title }: { totalValue: React.ReactNode; detail: string, title: string }) => {
  return (
    <Card className="p-5">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">
        {title}
      </div>
      <div className="text-xl text-green-950 font-extrabold mt-1">{totalValue}</div>
      <div className="text-xs text-muted-foreground">{detail} </div>
    </Card>
  )
}
