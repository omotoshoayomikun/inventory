import dbConnect from "@/src/lib/dbConnect";
import Sale from "@/models/Sale";
import { NextResponse } from "next/server";

export async function GET() {
    await dbConnect();
    const sales = await Sale.find({});
    return NextResponse.json(sales);
}

export async function POST(req: Request) {
    await dbConnect();
    const body = await req.json();
    const sale = new Sale(body);
    await sale.save();
    return NextResponse.json(sale);
}

export async function PUT(req: Request) {
    await dbConnect();
    const body = await req.json();
    const { id, ...updateData } = body;
    const sale = await Sale.findByIdAndUpdate(id, updateData, { new: true });
    if (!sale) {
        return NextResponse.json({ error: "Sale not found" }, { status: 404 });
    }
    return NextResponse.json(sale);
}

export async function DELETE(req: Request) {
    await dbConnect();
    const body = await req.json();
    const { id } = body;
    const sale = await Sale.findByIdAndDelete(id);
    if (!sale) {
        return NextResponse.json({ error: "Sale not found" }, { status: 404 });
    }
    return NextResponse.json({ message: "Sale deleted successfully" });
}