import { CropDiagnosis } from "@/lib/Server/DiagnoseDisease";
import { NextResponse } from "next/server";

export async function POST(req) {
    const formdata = await req.formData();
    const file = formdata.get('file');
    const cropName = formdata.get('crop');

    const result = await CropDiagnosis(file, cropName)

    if (result.success) {
        return NextResponse.json({ success: true, result: result.result || [] });
    }

    return NextResponse.json({ success: false, error: result.error });
}