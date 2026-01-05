import connectDB from "@/lib/ConnectDB";
import CropModel from "@/models/CropModel";
import { NextResponse } from "next/server";

export async function POST() {
    try {
        await connectDB();
        const cropDB = await CropModel.find({});
        return NextResponse.json({ cropDB }, { status: 200 });
    } catch (error) {
        console.log(error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
