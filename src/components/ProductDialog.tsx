"use client"

import React, { useState } from 'react'
import { ProductType } from '../lib/types';
import { useStore } from '../lib/store';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/src/components/ui/dialog";
import { Card } from "@/src/components/ui/card";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/src/components/ui/select";
import z from 'zod';
import { ProductSchema } from '../schema/Product.schema';

type ProductDialogProps = z.infer<typeof ProductSchema>

function ProductDialog({ product, onClose }: { product?: ProductType; onClose: () => void }) {
  const CATS = ["Soft Drinks", "Beer", "Water", "Juice", "Energy", "Wine", "Spirits", "Other"];

  const { addProduct, updateProduct, loading } = useStore();

  const calculateInitialStockCrates = () => {
    if (product) {
      const stockCrates = Math.floor(Number(product.stock_pieces) / Number(product.pieces_per_crate));
      return stockCrates.toString();
    }
    return "";
  }

  const [f, setF] = useState<ProductDialogProps>({
    name: product?.name ?? "",
    brand: product?.brand ?? "",
    category: product?.category ?? "",
    size_ml: product?.size_ml ?? "",
    pieces_per_crate: product?.pieces_per_crate ?? "",
    price_per_piece: product?.price_per_piece ?? "",
    price_per_crate: product?.price_per_crate ?? "",
    cost_per_crate: product?.cost_per_crate ?? "",
    stock_pieces: product?.stock_pieces ?? "",
    stock_crates: calculateInitialStockCrates(),
    low_stock_threshold: product?.low_stock_threshold ?? "24",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof ProductDialogProps, string>>>({});

  const validateField = (field: keyof ProductDialogProps, value: string) => {
    const fieldSchema = ProductSchema.pick({ [field]: true } as any);
    const result = fieldSchema.safeParse({ [field]: value });
    return result.success ? undefined : result.error.issues[0].message;
  };


  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof ProductDialogProps;

    setF((prev) => ({ ...prev, [fieldName]: value }));

    // Instant error feedback
    const errorMessage = validateField(fieldName, value);
    setErrors((prev) => ({ ...prev, [fieldName]: errorMessage }));
  };

  const handleChangeSelect = (value: string) => {
    setF((prev) => ({ ...prev, category: value }));

    const errorMessage = validateField('category', value);
    setErrors((prev) => ({ ...prev, category: errorMessage }));
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    // Final Validation check
    const result = ProductSchema.safeParse(f);

    if (!result.success) {
      const fieldErrors: any = {};
      result.error.issues.forEach((issue) => {
        fieldErrors[issue.path[0]] = issue.message;
      });
      setErrors(fieldErrors);
      console.log("Validation errors:", fieldErrors);
      toast.info("Please fix the errors in the form");
      return;
    }

    const { stock_crates, stock_pieces, ...otherParsedFields } = f

    const calculatedStockPieces = Number(stock_pieces) + (Number(stock_crates) * Number(f.pieces_per_crate));

    const response = product ? await updateProduct({ _id: product._id, ...(otherParsedFields as ProductDialogProps), stock_pieces: calculatedStockPieces.toString(), }) : await addProduct({ ...(otherParsedFields as ProductDialogProps), stock_pieces: calculatedStockPieces.toString() });
    if (response?.success) {
      toast.success("Product saved successfully");
      if (!product) {
        setF({
          name: "",
          brand: "",
          category: "",
          size_ml: "",
          pieces_per_crate: "",
          price_per_piece: "",
          price_per_crate: "",
          cost_per_crate: "",
          stock_pieces: "",
          stock_crates: "",
          low_stock_threshold: "24",
        });
      }
      onClose();
    }
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader><DialogTitle>{product ? "Edit product" : "New product"}</DialogTitle></DialogHeader>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label>Name</Label>
          <Input
            value={f.name}
            name="name"
            onChange={handleChange}
            placeholder="Coca Cola, Heineken, Evian..."
            error={!!errors.name}
            hint={errors.name}
          />
        </div>
        <div>
          <Label>Brand</Label>
          <Input
            value={f.brand}
            name="brand"
            onChange={handleChange}
            placeholder="Coca Cola, Heineken, Evian..."
            error={!!errors.brand}
            hint={errors.brand}
          />
        </div>
        <div>
          <Label>Category</Label>
          <Select value={f.category} name='category' onValueChange={handleChangeSelect}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">Select a category</SelectItem>
              {CATS.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          {
            errors.category && <div className="text-xs text-destructive mt-1">{errors.category}</div>
          }
        </div>
        <div>
          <Label>Size (ml)</Label>
          <Input
            // placeholder='75'
            name="size_ml"
            type="number"
            value={f.size_ml}
            onChange={handleChange}
            error={!!errors.size_ml}
            hint={errors.size_ml}
          />
        </div>
        <div>
          <Label>Pieces per crate</Label>
          <Input
            name="pieces_per_crate"
            type="number"
            value={f.pieces_per_crate}
            onChange={handleChange}
            error={!!errors.pieces_per_crate}
            hint={errors.pieces_per_crate}
          />
        </div>
        <div className="col-span-2">
          <Label>Price per piece</Label>
          <Input
            name="price_per_piece"
            type="number"
            value={f.price_per_piece}
            onChange={handleChange}
            error={!!errors.price_per_piece}
            hint={errors.price_per_piece}
          />
        </div>
        <div>
          <Label>Cost per crate</Label>
          <Input
            name="cost_per_crate"
            type="number"
            value={f.cost_per_crate}
            onChange={handleChange}
            error={!!errors.cost_per_crate}
            hint={errors.cost_per_crate}
          />
        </div>
        <div>
          <Label>Price per crate</Label>
          <Input
            name="price_per_crate"
            type="number"
            value={f.price_per_crate}
            onChange={handleChange}
            error={!!errors.price_per_crate}
            hint={errors.price_per_crate}
          />
        </div>
        {!product && (
          <>
            <div>
              <Label>Initial stock (crate)</Label>
              <Input
                name="stock_crates"
                type="number"
                value={f.stock_crates}
                onChange={handleChange}
                error={!!errors.stock_crates}
                hint={errors.stock_crates}
              />
            </div>
            <div>
              <Label>Initial stock (pcs)</Label>
              <Input
                name="stock_pieces"
                type="number"
                value={f.stock_pieces}
                onChange={handleChange}
                error={!!errors.stock_pieces}
                hint={errors.stock_pieces}
              />
            </div>
          </>
        )}
        <div className={product ? "col-span-2" : ""}>
          <Label>Low stock alert (pcs)</Label>
          <Input
            name="low_stock_threshold"
            type="number"
            value={f.low_stock_threshold}
            onChange={handleChange}
            error={!!errors.low_stock_threshold}
            hint={errors.low_stock_threshold}
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button className="bg-gradient-brand" onClick={handleSave} loading={loading.product}>
          Save
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}

export default ProductDialog