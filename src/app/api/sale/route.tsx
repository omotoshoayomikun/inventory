import { NextResponse } from "next/server";
import Product from "@/models/Product";
import Sale from "@/models/Sale";
import dbConnect from "@/src/lib/dbConnect";



export async function GET() {
  await dbConnect();
  const sales = (await Sale.find({}).sort({ created_at: -1 }).lean()) || [];
  return NextResponse.json(sales);
}

export async function POST(req: Request) {
  try {
    await dbConnect();

    const body = await req.json();

    const {
      customer_name,
      payment_method = "cash",
      notes,
      items,
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        {
          success: false,
          error: "No items provided.",
        },
        { status: 400 }
      );
    }

    // Validate item structure
    for (const item of items) {
      if (
        !item.product_id ||
        !item.product_name ||
        !item.unit_type ||
        item.quantity == null ||
        item.pieces_total == null ||
        item.unit_price == null ||
        item.subtotal == null
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Invalid sale item received.",
          },
          { status: 400 }
        );
      }
    }

    /**
     * Group total pieces by product
     */

    const groupedProducts = new Map<
      string,
      {
        requestedPieces: number;
        product?: any;
      }
    >();

    for (const item of items) {
      const existing = groupedProducts.get(item.product_id);

      if (existing) {
        existing.requestedPieces += Number(item.pieces_total);
      } else {
        groupedProducts.set(item.product_id, {
          requestedPieces: Number(item.pieces_total),
        });
      }
    }

    /**
     * Fetch products and validate stock
     */

    for (const [productId, value] of groupedProducts) {
      const product = await Product.findById(productId);

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            error: `Product not found.`,
          },
          { status: 404 }
        );
      }

      const available = Number(product.stock_pieces);

      if (value.requestedPieces > available) {
        return NextResponse.json(
          {
            success: false,
            error: `${product.name} has only ${available} pieces remaining.`,
          },
          { status: 400 }
        );
      }

      value.product = product;
    }

    /**
     * Deduct stock
     */

    for (const [, value] of groupedProducts) {
      value.product.stock_pieces =
        Number(value.product.stock_pieces) - value.requestedPieces;

      await value.product.save();
    }

    /**
     * Generate receipt number
     */

    const receiptNumber =
      "REC-" +
      Math.random().toString(36).substring(2, 6).toUpperCase() +
      Date.now().toString(36).toUpperCase();

    /**
     * Calculate sale total
     */

    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + Number(item.subtotal),
      0
    );

    /**
     * Save sale
     */

    const sale = await Sale.create({
      receipt_number: receiptNumber,
      customer_name: customer_name || null,
      payment_method,
      notes: notes || null,
      product_details: items,
      total_amount: totalAmount,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Sale recorded successfully.",
        data: sale,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal Server Error",
      },
      { status: 500 }
    );
  }
}