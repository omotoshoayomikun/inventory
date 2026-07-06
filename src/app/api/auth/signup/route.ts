import User from "@/models/User";
import dbConnect from "@/src/lib/dbConnect";
import { NextResponse } from "next/server";


export async function POST(req: Request) {

    try {
        await dbConnect();
        const body = await req.json();
        console.log(body)
        const { fullname, username, password } = body;

        const checkUser = await User.findOne({ username: username });
        if (checkUser) {
            return NextResponse.json({ message: "User already exists", success: false }, { status: 400 });
        }

        const user = await User.create({ fullname, username, password });
        if (!user) {
            return NextResponse.json({ message: "Error creating user", success: false }, { status: 500 });
        }
        const userData = {
            _id: user._id,
            fullname: user.fullname,
            username: user.username,
            role: user.role,
        };
        return NextResponse.json({ message: "User created successfully", success: true, data: userData }, { status: 201 });
    } catch (err) {
        console.error(err);
        return NextResponse.json({ message: "Internal server error", success: false }, { status: 500 });
    }

}
