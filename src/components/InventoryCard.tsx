import React from 'react'
import { ProductType } from '../lib/types';
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/src/components/ui/tabs";
import { money, num } from "@/src/lib/format";
import { Button } from "@/src/components/ui/button";
import { Badge } from "@/src/components/ui/badge";
import { Plus, Beer, PackagePlus, Search, AlertTriangle, Edit, Layers, Boxes } from "lucide-react";


function InventoryCard({ filtered, setRestocking, setEditing }: { filtered: ProductType[], setRestocking: (p: ProductType) => void, setEditing: (p: ProductType) => void }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                    <tr>
                        <th className="p-3">Product</th>
                        <th className="p-3">Category</th>
                        <th className="p-3 text-right">Stock</th>
                        <th className="p-3 text-right">Piece</th>
                        <th className="p-3 text-right">Crate</th>
                        <th className="p-3 text-right">Value</th>
                        <th className="p-3"></th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(p => {
                        const crates = Math.floor(Number(p.stock_pieces) / Number(p.pieces_per_crate));
                        const pieces = Number(p.stock_pieces);
                        const low = Number(p.stock_pieces) <= Number(p.low_stock_threshold);
                        const loose = Number(p.stock_pieces) % Number(p.pieces_per_crate);
                        console.log({
                            product: p.name,
                            stock_pieces: p.stock_pieces,
                            pieces_per_crate: p.pieces_per_crate,
                            crates,
                            loose,
                        });
                        return (
                            <tr key={p._id} className="border-t hover:bg-muted/30">
                                <td className="p-3">
                                    <div className="flex items-center gap-3">
                                        <div className="size-10 rounded-lg bg-gradient-brand text-primary-foreground grid place-items-center"><Beer className="size-4" /></div>
                                        <div>
                                            <div className="font-medium">{p.name}</div>
                                            <div className="text-[11px] text-muted-foreground">{p.brand} • {p.size_ml ? p.size_ml + "ml" : ""} • {p.pieces_per_crate}/crate</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-3"><Badge variant="outline">{p.category}</Badge></td>
                                <td className="p-3 text-right">
                                    <div className={`font-semibold ${low ? "text-warning" : "text-success"}`}>{p.stock_pieces} pcs</div>
                                    <div className="text-[11px] text-muted-foreground">{crates} crate{crates !== 1 ? "s" : ""} + {loose} pcs</div>
                                </td>
                                <td className="p-3 text-right">{money(Number(p.price_per_piece))}</td>
                                <td className="p-3 text-right">{money(Number(p.price_per_crate))}</td>
                                <td className="p-3 text-right font-semibold">{money(Number(pieces) * Number(p.price_per_piece))}</td>
                                <td className="p-3 text-right whitespace-nowrap">
                                    <Button size="sm" variant="outline" onClick={() => setRestocking(p)}><PackagePlus className="size-3.5 mr-1" />Restock</Button>
                                    <Button size="sm" variant="ghost" onClick={() => setEditing(p)}><Edit className="size-3.5" /></Button>
                                </td>
                            </tr>
                        );
                    })}
                    {filtered.length === 0 && <tr><td colSpan={7} className="p-12 text-center text-muted-foreground">No products.</td></tr>}
                </tbody>
            </table>
        </div>
    )
}

export default InventoryCard