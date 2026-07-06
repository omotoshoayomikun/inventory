import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/src/components/ui/dialog";
import { Search, Receipt, Eye, TrendingUp, ShoppingBag, Coins } from "lucide-react";
import { money, num } from "@/src/lib/format";
import { SaleItemType, SaleType } from '../lib/types';

function HistoryDialog({ view, setView }: { view: SaleType | null; setView: (v: SaleType | null) => void }) {
    return (

        <Dialog open={!!view} onOpenChange={() => setView(null)}>
            <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle className="flex items-center gap-2"><Receipt className="size-5 text-primary" />Receipt</DialogTitle></DialogHeader>
                {view && (
                    <div className="space-y-3">
                        <div className="text-xs text-muted-foreground font-mono">#{view._id}</div>
                        <div className="flex justify-between text-sm"><span>Date</span><span>{new Date(view.created_at).toLocaleString()}</span></div>
                        <div className="flex justify-between text-sm"><span>Customer</span><span>{view.customer_name || "Walk-in"}</span></div>
                        <div className="flex justify-between text-sm"><span>Payment</span><span className="capitalize">{view.payment_method}</span></div>
                        <div className="border-t pt-3 space-y-2">
                            {view.product_details.map((i: SaleItemType) => (
                                <div key={i.id} className="flex justify-between text-sm">
                                    <div>
                                        <div className="font-medium">{i.product_name}</div>
                                        <div className="text-[11px] text-muted-foreground">{i.quantity} × {i.unit_type} @ {money(i.unit_price)}</div>
                                    </div>
                                    <div className="font-semibold">{money(i.subtotal)}</div>
                                </div>
                            ))}
                        </div>
                        <div className="border-t pt-3 flex justify-between text-sm"><span>Subtotal</span><span>{money(view.total_amount)}</span></div>
                        {view.discount > 0 && <div className="flex justify-between text-sm text-muted-foreground"><span>Discount</span><span>- {money(view.discount)}</span></div>}
                        <div className="flex justify-between items-baseline border-t pt-2"><span className="text-muted-foreground">Total</span><span className="text-2xl font-extrabold text-primary">{money(view.total_amount)}</span></div>
                        {view.notes && <div className="text-xs text-muted-foreground italic">"{view.notes}"</div>}
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

export default HistoryDialog