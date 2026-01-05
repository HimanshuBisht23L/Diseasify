import { analyzeSoilEngine } from "@/lib/SoilEngine";
import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const data = await req.json();
        const result = await analyzeSoilEngine(data);
        return NextResponse.json(result);
    } catch (err) {
        return NextResponse.json(
            { error: "Soil analysis failed" },
            { status: 500 }
        );
    }
}
