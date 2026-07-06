import { ProductType } from "@/src/lib/types";
import { Schema, model, models } from "mongoose";

const productSchema = new Schema<ProductType>({
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    category: { type: String, required: true },
    size_ml: { type: String, required: true },
    pieces_per_crate: { type: String, required: true },
    price_per_piece: { type: String, required: true },
    price_per_crate: { type: String, required: true },
    cost_per_crate: { type: String, required: true },
    stock_pieces: { type: String, required: true },
    // stock_crates: { type: String, required: true },
    low_stock_threshold: { type: String, required: true },
    is_active: { type: Boolean, default: true },
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Product = models.Product || model<ProductType>('Product', productSchema);

export default Product;
