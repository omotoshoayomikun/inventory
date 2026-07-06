import React from 'react'
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Search, Plus, Minus, Trash2, Receipt, Beer, ShoppingCart } from "lucide-react";
import { Badge } from "@/src/components/ui/badge";
import { money, num } from "@/src/lib/format";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";


interface CardProps {
    cart: any[], 
    setQty: (i: number, qty: number) => void, 
    remove: (i: number) => void,
    customer: string, 
    setCustomer: (v: string) => void, 
    payment: string, 
    setPayment: (v: string) => void, 
    // discount: number, 
    // setDiscount: (v: number) => void, 
    notes: string, 
    setNotes: (v: string) => void, 
    subtotal: number, 
    totalPieces: number, 
    total: number, 
    loading?: boolean,
    checkout: () => void
}

function CartCard(
    { cart, setQty, remove, customer, setCustomer, payment, setPayment, notes, setNotes, subtotal, totalPieces, total, checkout, loading }: CardProps) {

    return (

        <Card className="p-5 lg:sticky lg:top-4 self-start max-h-[calc(100vh-2rem)] flex flex-col">
            <div className="flex items-center gap-2 mb-3">
                <ShoppingCart className="size-5 text-primary" />
                <h2 className="font-bold text-lg">Current Order</h2>
                <Badge variant="secondary" className="ml-auto">{cart.length} item{cart.length !== 1 ? "s" : ""}</Badge>
            </div>

            <div className="flex-1 overflow-auto -mx-2 px-2 space-y-2 min-h-[120px]">
                {cart.length === 0 && <div className="text-sm text-muted-foreground text-center py-10">Add products from the left.</div>}
                {cart.map((l, i) => (
                    <div key={i} className="p-3 rounded-xl border bg-card">
                        <div className="flex items-start gap-2">
                            <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm truncate">{l.product_name}</div>
                                <div className="text-[11px] text-muted-foreground">
                                    {l.unit_type === "crate" ? `Crate (${l.pieces_per_crate} pcs)` : "Piece"} • {money(l.unit_price)}
                                </div>
                            </div>
                            <button className="text-muted-foreground hover:text-destructive" onClick={() => remove(i)}><Trash2 className="size-4" /></button>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                            <div className="inline-flex items-center rounded-lg border">
                                <button className="px-2 py-1 hover:bg-muted" onClick={() => setQty(i, l.quantity - 1)}><Minus className="size-3" /></button>
                                <input className="w-10 text-center text-sm bg-transparent outline-none" value={l.quantity}
                                    onChange={e => setQty(i, parseInt(e.target.value) || 1)} />
                                <button className="px-2 py-1 hover:bg-muted" onClick={() => setQty(i, l.quantity + 1)}><Plus className="size-3" /></button>
                            </div>
                            <div className="font-semibold text-sm">{money(l.unit_price * l.quantity)}</div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="border-t pt-3 mt-3 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                    <div>
                        <Label className="text-[11px]">Customer</Label>
                        <Input value={customer} onChange={e => setCustomer(e.target.value)} placeholder="Walk-in" />
                    </div>
                    <div>
                        <Label className="text-[11px]">Payment</Label>
                        <Select value={payment} onValueChange={setPayment}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="cash">Cash</SelectItem>
                                <SelectItem value="card">Card</SelectItem>
                                <SelectItem value="transfer">Transfer</SelectItem>
                                <SelectItem value="credit">On Credit</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
                <div>
                    <Label className="text-[11px]">Discount</Label>
                    {/* <Input type="number" min={0} value={discount} onChange={e => setDiscount(Math.max(0, Number(e.target.value) || 0))} /> */}
                </div>
                <div>
                    <Label className="text-[11px]">Notes</Label>
                    <Input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional note" />
                </div>
                <div className="space-y-1 text-sm">
                    <Row label="Subtotal" value={money(subtotal)} />
                    <Row label="Pieces" value={num(totalPieces)} />
                    {/* {discount > 0 && <Row label="Discount" value={`- ${money(discount)}`} muted />} */}
                    <div className="flex justify-between items-baseline pt-2 border-t">
                        <span className="text-sm text-muted-foreground">Total</span>
                        <span className="text-2xl font-extrabold text-primary">{money(total)}</span>
                    </div>
                </div>
                <Button className="w-full bg-gradient-brand h-11 text-base" disabled={cart.length === 0 || loading} loading={loading} onClick={checkout}>
                    <Receipt className="size-4 mr-2" /> Complete Sale
                </Button>
            </div>
        </Card>
    )
}

export default CartCard


function Row({label, value, muted}:{label:string;value:string;muted?:boolean}) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{label}</span><span className={muted?"text-muted-foreground":"font-medium"}>{value}</span></div>;
}