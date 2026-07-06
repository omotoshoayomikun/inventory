import dbConnect from "@/src/lib/dbConnect";
import Product from "@/models/Product";
import { NextResponse } from "next/server";
import User from "@/models/User";

export async function GET() {
  await dbConnect();
  const products = (await Product.find({}).sort({ created_at: -1 }).lean()) || [];
  return NextResponse.json(products);
}

export async function POST(req: Request) {

  try {
    await dbConnect();
    const body = await req.json();
    const { user_id } = body;

    console.log(body)


    const checkIsAdmin = await User.findById(user_id);
    if (!checkIsAdmin || !checkIsAdmin.is_admin) {
      return NextResponse.json({ message: "Unauthorized: Only admins can add products", success: false }, { status: 403 });
    }

    const product = new Product(body);
    await product.save();
    return NextResponse.json({ message: "Product created successfully", data: product, success: true }, { status: 200 });
  } catch (error) {
    console.log(error)
    return NextResponse.json({ message: "Failed to create product", success: false }, { status: 500 });
  }

}

export async function PUT(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { _id, user_id, ...updateData } = body;

    const checkIsAdmin = await User.findById(user_id);
    if (!checkIsAdmin || !checkIsAdmin.is_admin) {
      return NextResponse.json({ message: "Unauthorized: Only admins can update products", success: false }, { status: 403 });
    }

    const product = await Product.findByIdAndUpdate(_id, updateData, { new: true });
    if (!product) {
      return NextResponse.json({ message: "Product not found", success: false }, { status: 404 });
    }
    return NextResponse.json({ message: "Product updated successfully", data: product, success: true }, { status: 200 });
  } catch (error) {
    console.log(error)
    return NextResponse.json({ message: "Failed to update product", success: false }, { status: 500 });
  }

}

export async function DELETE(req: Request) {
  await dbConnect();
  const body = await req.json();
  const { id } = body;
  const product = await Product.findByIdAndDelete(id);
  if (!product) {
    return NextResponse.json({ message: "Product not found", success: false }, { status: 404 });
  }
  return NextResponse.json({ message: "Product deleted successfully", success: true }, { status: 200 });
}