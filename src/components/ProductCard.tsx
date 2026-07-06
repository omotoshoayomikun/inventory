import React from 'react'
import { ProductType } from '../lib/types'
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Badge } from "@/src/components/ui/badge";
import { money, num } from "@/src/lib/format";
import { Search, Plus, Minus, Trash2, Receipt, Beer, ShoppingCart } from "lucide-react";

function ProductCard({ p, addToCart }: { p: ProductType, addToCart: (product: ProductType, unit_type: "piece" | "crate") => void }) {

    // const crates = (Math.floor(Number(p.stock_pieces) / Number(p.pieces_per_crate))) + Number(p.stock_crates);
    // const pieces = crates * Number(p.pieces_per_crate) + Number(p.stock_pieces);
    // const low = pieces <= Number(p.low_stock_threshold);
    // const loose = Number(pieces) % Number(p.pieces_per_crate);

    console.log(p)

    const crates = Math.floor(Number(p.stock_pieces) / Number(p.pieces_per_crate));
    const loose = Number(p.stock_pieces) % Number(p.pieces_per_crate);
    const low = Number(p.stock_pieces) <= Number(p.low_stock_threshold);
    const pieces = p.stock_pieces;

    return (
        <Card key={p._id} className="p-4 hover:shadow-glow transition group">
            <div className="flex items-start gap-3">
                <div className="size-12 rounded-xl bg-gradient-brand text-primary-foreground grid place-items-center shrink-0"><Beer className="size-5" /></div>
                <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{p.name}</div>
                    <div className="text-xs text-muted-foreground">{p.brand} • {p.category}</div>
                    <div className="mt-1 flex items-center gap-2">
                        <Badge variant={low ? "destructive" : "secondary"} className="text-[10px]">{crates} crt {loose} pcs</Badge>
                        <span className="text-[10px] text-muted-foreground">{p.pieces_per_crate}/crate</span>
                    </div>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-3">
                <Button size="sm" variant="outline" disabled={(Number(pieces)) < 1} onClick={() => addToCart(p, "piece")}>
                    <Plus className="size-2" /> 
                    <span className="text-[10px]">{money(Number(p.price_per_piece))}</span>
                    <span className="text-[10px] text-muted-foreground">pc</span>
                </Button>
                <Button size="sm" className="bg-gradient-accent text-accent-foreground" disabled={crates < 1} onClick={() => addToCart(p, "crate")}>
                    <Plus className="size-3" /> 
                    <span className="text-[10px]">{money(Number(p.price_per_crate))}</span>
                    <span className="text-[10px] opacity-80">crate</span>
                </Button>
            </div>
        </Card>
    )
}

export default ProductCard