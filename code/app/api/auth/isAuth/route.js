import { getUserFromToken } from "@/lib/Server/GetUserFromToken";
import { NextResponse } from "next/server";

export async function GET() {
    const user = await getUserFromToken();

    if (!user) {
        return NextResponse.json({ success: false });
    }

    return NextResponse.json({
        success: true,
        user
    });
}

