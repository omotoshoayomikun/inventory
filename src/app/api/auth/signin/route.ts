import User from "@/models/User";
import dbConnect from "@/src/lib/dbConnect";
import { NextResponse } from "next/server";


export async function POST(req: Request) {
    try {
    await dbConnect();
    const body = await req.json();
    const { username, password } = body;
    const user = await User.findOne({ username, password });
    if (!user) {
        return NextResponse.json({ message: "Invalid username or password", success: false }, { status: 300 });
    }
    const userData = {
        _id: user._id,
        username: user.username,
        is_admin: user.is_admin,
        active: user.active,
        fullname: user.fullname,
    };
    return NextResponse.json({ message: "Login successful", success: true, data: userData }, { status: 200 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: "Internal server error", success: false }, { status: 500 });
    }


}