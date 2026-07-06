"use client"

import React, { useEffect, useState } from 'react'
import { ProductType } from '../lib/types';
import { useStore } from '../lib/store';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/src/components/ui/dialog";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import { UsePutApi } from '../config/Action';
import { readSessionPayload } from '../config/session';

export interface RestockDialogProps {
  quantity: string;
  reason: string;
  notes?: string;
  mode: "crate" | "piece";
  product_id?: string;
}

function RestockDialog({ product, onClose }: { product: ProductType; onClose: () => void }) {
  const { restockProduct, loading } = useStore();

  const [value, setValue] = useState<RestockDialogProps>({
    quantity: "",
    reason: "restock",
    notes: "",
    mode: "crate"
  });

  // const [loading, setLoading] = useState(false);

  const [user_id, setUser_id] = useState<string | null>(null);
  useEffect(() => {
    const getUserInfo = async () => {
      const response = await readSessionPayload();
      console.log(response)
      setUser_id(response?.id ?? null);
    }

    getUserInfo();
  }, []);

  // const [mode, setMode] = useState<"crate" | "piece">("crate");
  // const [qty, setQty] = useState("");
  // const [reason, setReason] = useState("restock");
  // const [notes, setNotes] = useState("");

  // const crates = (Math.floor(Number(product.stock_pieces) / Number(product.pieces_per_crate))) + Number(product.stock_crates);
  // const stockPieces = crates * Number(product.pieces_per_crate) + Number(product.stock_pieces);
  // const low = product.stock_pieces <= product.low_stock_threshold;

  // const pieces = value.mode === "crate" ? Number(value.quantity) * Number(product.pieces_per_crate) : Number(value.quantity);
  // const signed = value.reason === "loss" || value.reason === "adjustment-out" ? -pieces : pieces;

  const crates = Math.floor(Number(product.stock_pieces) / Number(product.pieces_per_crate));
  const stockPieces = Number(product.stock_pieces);
  // const newStockAmount = value.mode === "crate" ? stockPieces + (Number(value.quantity) * Number(product.pieces_per_crate)) : stockPieces + Number(value.quantity);
  // const newStockAmount = stockPieces + (value.mode === "crate" ? Number(value.quantity) * Number(product.pieces_per_crate) : Number(value.quantity));
  const low = stockPieces <= Number(product.low_stock_threshold);

  const save = async () => {
    if (!user_id) {
      toast.error("User not authenticated");
      return;
    }

    if (value.quantity == "") {
      toast.error("Quantity must be greater than 0");
      return;
    }

    const totalPiecesToAdd = value.mode === "crate" ? Number(value.quantity) * Number(product.pieces_per_crate) : Number(value.quantity);

    const responseData = await restockProduct({ reason: value.reason, notes: value.notes, quantity: totalPiecesToAdd.toString(), product_id: product._id, mode: value.mode });
    if (responseData?.success) {
      toast.success(responseData.message);
      onClose();
    }
  }

    return (
      <DialogContent>
        <DialogHeader><DialogTitle>Restock — {product.name}</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground">Current stock: <span className="font-bold text-foreground">{value.mode === "crate" ? `${crates} crates` : `${stockPieces} pieces`}</span></div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant={value.mode === "crate" ? "default" : "outline"} onClick={() => setValue({ ...value, mode: "crate" })}>Crate</Button>
            <Button variant={value.mode === "piece" ? "default" : "outline"} onClick={() => setValue({ ...value, mode: "piece" })}>Piece</Button>
          </div>
          <div>
            <Label>Quantity ({value.mode}s)</Label>
            <Input type="number" value={value.quantity} onChange={e => setValue({ ...value, quantity: e.target.value })} />
          </div>
          <div>
            <Label>Reason</Label>
            <Select value={value.reason} onValueChange={reason => setValue({ ...value, reason })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="restock">Restock / Purchase</SelectItem>
                <SelectItem value="adjustment-in">Adjustment (in)</SelectItem>
                <SelectItem value="adjustment-out">Adjustment (out)</SelectItem>
                <SelectItem value="loss">Loss / Breakage</SelectItem>
                <SelectItem value="return">Customer return</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Notes (options)</Label>
            <Input value={value.notes} onChange={e => setValue({ ...value, notes: e.target.value })} placeholder="Optional" />
          </div>
          {/* <div className="bg-muted/50 rounded-lg p-3 text-sm flex justify-between">
          <span>Stock change</span>
          <span className={`font-bold ${signed > 0 ? "text-success" : "text-destructive"}`}>

            {value.mode === "crate" ? `${signed / Number(product.pieces_per_crate)} crates` : `${signed} pieces`} 
            {signed > 0 ? "+" : ""}{signed} pcs → {Number(product.stock_pieces) + Number(signed)} pcs 
          </span>
        </div> */}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button className="bg-gradient-brand" onClick={save} disabled={loading.restock} loading={loading.restock}>
            Apply
          </Button>
        </DialogFooter>
      </DialogContent>
    );
  }

  export default RestockDialog