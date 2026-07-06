import { Schema, model, models } from "mongoose";

// 1. Define the sub-schema for individual items in the sale
const saleItemSchema = new Schema({
  product_id: { type: String, required: true },
  product_name: { type: String, required: true },
  unit_type: { type: String, enum: ["piece", "crate"], required: true },
  quantity: { type: Number, required: true },      // e.g., 2 crates
  pieces_total: { type: Number, required: true },  // e.g., 48 pieces total
  unit_price: { type: Number, required: true },
  subtotal: { type: Number, required: true },
}, { _id: false }); // Prevents Mongoose from auto-generating an _id for every single item row

// 2. Main Sale Schema
const saleSchema = new Schema({
  receipt_number: { type: String, required: true, unique: true },
  customer_name: { type: String, default: null },
  payment_method: { type: String, default: "cash" },
  notes: { type: String, default: null },
  
  // Accept an array of the nested items schema
  product_details: [saleItemSchema], 
  
  // Transaction totals
  total_amount: { type: Number, required: true, default: 0 } 
}, { 
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } 
});

const Sale = models.Sale || model('Sale', saleSchema);

export default Sale;