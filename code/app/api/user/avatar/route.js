import { NextResponse } from "next/server";
import cloudinary from "@/lib/Cloudinary";

export const runtime = "nodejs";

export async function POST(req) {
    try {
        const formData = await req.formData();
        const file = formData.get("image");
        const p_id = formData.get("old_public_id");

        if (!file) {
            return NextResponse.json(
                { success: false, message: "No image received" },
                { status: 400 }
            );
        }


        if (p_id) {
            await cloudinary.uploader.destroy(p_id); // deletes previous avatar
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Convert buffer to base64 data URI (Cloudinary requirement)
        const base64Image = `data:${file.type};base64,${buffer.toString("base64")}`;

        // Upload to Cloudinary
        const uploadResult = await cloudinary.uploader.upload(base64Image, {
            folder: "Diseasify_User_Avatars",
        });

        return NextResponse.json({
            success: true,
            avatarURL: uploadResult.secure_url,
            public_id: uploadResult.public_id
        });

    } catch (error) {
        console.error("Cloudinary upload error:", error);
        return NextResponse.json(
            { success: false, message: "Failed to upload avatar" },
            { status: 500 }
        );
    }
}
