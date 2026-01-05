import { userModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const data = await req.json();
        const { name, email, gender, avatar_url, avatar_public_id } = data;

        const user = await userModel.findOne({ email });

        if (!user) {
            return NextResponse.json(
                { success: false, error: "User not found" },
                { status: 404 }
            );
        }

        user.name = name;
        user.gender = gender;
        user.avatar_url = avatar_url;
        user.avatar_public_id = avatar_public_id;

        await user.save();

        return NextResponse.json({
            success: true,
            message: "User updated successfully",
        });
    } catch (err) {
        return NextResponse.json(
            { success: false, error: "failed to update user" },
            { status: 500 }
        );
    }
}