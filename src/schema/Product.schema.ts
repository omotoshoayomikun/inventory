import { z } from "zod";

export const ProductSchema = z.object({
    user_id: z.string().optional(),
    name: z.string().min(1, "Name is required"),
    brand: z.string().min(1, "Brand is required"),
    category: z.string().min(1, "Category is required"),
    size_ml: z.string().min(1, "Size must be at least 1 ml"),
    pieces_per_crate: z.string().min(1, "Pieces per crate must be at least 1"),
    price_per_piece: z.string().min(1, "Price per piece must be at least 1"),
    price_per_crate: z.string().min(1, "Price per crate must be at least 1"),
    cost_per_crate: z.string().min(1, "Cost per piece must be at least 1"),
    stock_pieces: z.string().min(1, "Stock pieces must be at least 1"),
    stock_crates: z.string().min(1, "Stock crates must be at least 1"),
    low_stock_threshold: z.string().min(1, "Low stock threshold must be at least 1"),
    is_active: z.boolean().optional(),
});