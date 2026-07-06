import React from 'react'
import { SaleType } from "@/src/lib/types";
import { Card } from "@/src/components/ui/card";
import { Badge } from "@/src/components/ui/badge";
import { Input } from "@/src/components/ui/input";
import { Search, Receipt, Eye, TrendingUp, ShoppingBag, Coins } from "lucide-react";
import { money, num } from "@/src/lib/format";

function HistoryCard({ q, setQ, filtered, setView }: { q: string; setQ: (v: string) => void; filtered: SaleType[]; setView: (s: SaleType) => void }) {
    return (

        <Card className="p-0 overflow-hidden">
            <div className="p-4 border-b flex items-center gap-2">
                <div className="relative flex-1 max-w-sm">
                    <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-9" placeholder="Search by customer or order id" value={q} onChange={e => setQ(e.target.value)} />
                </div>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-left text-xs uppercase tracking-wider text-muted-foreground">
                        <tr>
                            <th className="p-3">Date</th><th className="p-3">Customer</th><th className="p-3">Items</th>
                            <th className="p-3">Payment</th><th className="p-3 text-right">Total</th><th className="p-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(s => (
                            <tr key={s._id} className="border-t hover:bg-muted/30">
                                <td className="p-3">
                                    <div className="font-medium">{new Date(s.created_at).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}</div>
                                    <div className="text-[11px] text-muted-foreground font-mono">#{s.receipt_number}</div>
                                </td>
                                <td className="p-3">{s.customer_name || <span className="text-muted-foreground italic">Walk-in</span>}</td>
                                <td className="p-3"><Badge variant="secondary">{s.product_details.length} line{s.product_details.length !== 1 ? "s" : ""}</Badge></td>
                                <td className="p-3 capitalize"><Badge variant="outline">{s.payment_method}</Badge></td>
                                <td className="p-3 text-right font-bold">{money(s.total_amount)}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => setView(s)} className="text-primary hover:underline inline-flex items-center gap-1 text-xs"><Eye className="size-3.5" />View</button>
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && <tr><td colSpan={6} className="p-12 text-center text-muted-foreground">No sales yet.</td></tr>}
                    </tbody>
                </table>
            </div>
        </Card>
    )
}

export default HistoryCard