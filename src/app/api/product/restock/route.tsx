import dbConnect from "@/src/lib/dbConnect";
import Product from "@/models/Product";
import User from "@/models/User";
import Restock from "@/models/Restock";
import { NextResponse } from "next/server";

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { product_id, user_id, quantity, reason, notes } = body;

    const parsedQuantity = Number(quantity);
    
    // const parsedQuantity = parseInt(quantity, 10);
    if (isNaN(parsedQuantity)) {
      return NextResponse.json({ message: "Invalid quantity", success: false }, { status: 400 });
    }
    
    // const parsedQuantity = parseInt(quantity, 10);
    // if (isNaN(parsedQuantity)) {
    //   return NextResponse.json({ message: "Invalid quantity", success: false }, { status: 400 });
    // }

    // 1. Fetch user and product data concurrently
    const [user, productDetails] = await Promise.all([
      User.findById(user_id),
      Product.findById(product_id)
    ]);

    // 2. Guards
    if (!user?.is_admin) {
      return NextResponse.json({ message: "Unauthorized", success: false }, { status: 403 });
    }
    if (!productDetails) {
      return NextResponse.json({ message: "Product not found", success: false }, { status: 404 });
    }

    // const stockField = mode === "piece" ? "stock_pieces" : "stock_crates";
    
    // 3. Convert current string stock to number for calculation
    const currentStock = parseInt(productDetails.stock_pieces || "0", 10);
    const newStockAmount = currentStock + parsedQuantity; // Assuming quantity is already a number

    // Guard against negative stock values
    if (newStockAmount < 0) {
      return NextResponse.json({ message: "Insufficient stock available", success: false }, { status: 400 });
    }

    // 4. Update using explicit matching and returnDocument syntax
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: product_id },
      { $set: { stock_pieces: newStockAmount.toString() } }, // Save back as string
      { returnDocument: 'after' } // Replaces deprecated { new: true }
    );

    if (!updatedProduct) {
      return NextResponse.json({ message: "Failed to update product", success: false }, { status: 404 });
    }

    // 5. Create audit log record
    const restockRecord = new Restock({ product_id, user_id, quantity, new_stock: newStockAmount, reason, notes });
    await restockRecord.save();

    return NextResponse.json({ message: "Product updated", data: updatedProduct, success: true }, { status: 200 });

  } catch (error) {
    console.error("Restock error:", error);
    return NextResponse.json({ message: "Server error", success: false }, { status: 500 });
  }
}
