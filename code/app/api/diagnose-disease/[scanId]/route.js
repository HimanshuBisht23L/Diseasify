import { GetScanData } from "@/lib/Server/DiagnoseDisease";
import { NextResponse } from "next/server";

export async function GET(request, { params }) {
    const { scanId } = await params;

    const data = await GetScanData(scanId);

    return NextResponse.json({ success: true, message: "Sccessfully fetched scan data", data })
}