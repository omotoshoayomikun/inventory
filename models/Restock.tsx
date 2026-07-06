import { model, models, Schema } from "mongoose";

const restockSchema = new Schema({
    product_id: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    quantity: { type: Number, required: true },
    new_stock: { type: Number, required: true },
    // mode: { type: String, enum: ["piece", "crate"], required: true },
    reason: { type: String, required: true },
    notes: { type: String }
}, { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } });

const Restock = models.Restock || model('Restock', restockSchema);

export default Restock;
