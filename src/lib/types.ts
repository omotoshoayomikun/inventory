import { ComponentType, SVGProps } from "react";

export type NavItem = {
  to: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
};

export type ProductType = {
  _id: string;
  user_id?: string;
  name: string;
  brand?: string;
  category: string;
  size_ml: string;
  pieces_per_crate: string;
  price_per_piece: string;
  price_per_crate: string;
  cost_per_crate: string;
  stock_pieces: string;
  stock_crates: string;
  low_stock_threshold: string;
  is_active: boolean;
  created_at: string;
};

export type SaleItemType = {
  id: string;
  product_id: string;
  product_name: string;
  unit_type: "piece" | "crate";
  quantity: number;
  pieces_total: number;
  unit_price: number;
  subtotal: number;
};

export type SaleType = {
  _id: string;
  created_at: string;
  customer_name: string | null;
  payment_method: string;
  subtotal: number;
  discount: number;
  total_amount: number;
  notes: string | null;
  product_details: SaleItemType[];
  receipt_number: string;
};

export type SalesItem = {
    product_id: string;
    product_name: string;
    unit_type: "piece" | "crate";
    quantity: number;
    pieces_total: number;
    unit_price: number;
    subtotal: number;
}[]

export type StockMovementType = {
  id: string;
  created_at: string;
  product_id: string;
  product_name: string;
  change_pieces: number;
  reason: string;
  notes: string | null;
};


export interface ILoading {
  login?: boolean;
  product?: boolean;
  sales?: boolean;
  restock?: boolean;
  recordSale?: boolean;
}