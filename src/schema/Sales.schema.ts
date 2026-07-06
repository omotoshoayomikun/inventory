import { z } from "zod";

export const SalesSchema = z.object({
    product_id: z.string().min(1, "Product ID is required"),
    quantity: z.number().min(0, "Quantity must be a positive number"),
    price: z.number().min(0, "Price must be a positive number")
});

