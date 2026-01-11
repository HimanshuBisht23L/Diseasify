import cloudinary from "@/lib/Cloudinary";
import { getUserFromToken } from "@/lib/Server/GetUserFromToken";
import { DiagnoseModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export const POST = async (req) => {

    const user = await getUserFromToken();

    if (!user) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const formdata = await req.formData();
    const file = formdata.get('file')
    const cropname = formdata.get('crop')
    const diagnoseResult = formdata.get('diagnose')

    const disease = formdata.get('disease');
    const confidence = formdata.get('confidence');

    if (!file || !cropname || !diagnoseResult) {
        return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 });
    }


    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const base64Image = `data:${file.type};base64,${buffer.toString('base64')}`;

    const uploadedResult = await cloudinary.uploader.upload(base64Image, {
        folder: 'Diseasify_diagnosis_results'
    })

    if (!uploadedResult) {
        return NextResponse.json({ success: false, message: "Failed to upload image" }, { status: 500 });
    }

    const diagnose = await DiagnoseModel.create({
        userId: user._id,
        cropName: cropname,
        diagnoseResult: diagnoseResult,
        image: uploadedResult.secure_url,
        img_public_id: uploadedResult.public_id,
        disease: disease,
        confidence: confidence
    })

    if (!diagnose) {
        return NextResponse.json({ success: false, message: "Failed to save diagnosis" }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "saved successfully" });
}