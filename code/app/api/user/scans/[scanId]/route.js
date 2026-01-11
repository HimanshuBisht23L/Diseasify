import cloudinary from "@/lib/Cloudinary";
import { DiagnoseModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export const DELETE = async (req, { params }) => {
    try {
        const { scanId } = await params;
        console.log(scanId)
        const scan = await DiagnoseModel.findById(scanId);

        if (!scan) {
            return NextResponse.json({ success: false, message: 'Scan not found' }, { status: 404 });
        }

        const image_pid = scan?.img_public_id;

        await cloudinary.uploader.destroy(image_pid);
        await DiagnoseModel.findByIdAndDelete(scanId);
        return NextResponse.json({ success: true, message: 'Scan deleted successfully' }, { status: 200 });
    } catch (error) {
        console.error('Error deleting scan:', error);
        return NextResponse.json({ success: false, message: 'Failed to delete scan' }, { status: 500 });
    }
};