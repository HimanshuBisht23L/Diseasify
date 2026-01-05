import { contactModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const data = await req.json();
    const { name, email, subject, message, avatar, user_id } = data;

    if (!name || !email || !subject || !message) {
        return NextResponse({ success: false, message: "All fields are required" })
    }
    try {
        await contactModel.create({
            name,
            email,
            subject,
            message,
            avatar_url: avatar,
            user_id
        })
        return NextResponse({ success: true, message: "Contact Message Sent Successfully" })
    } catch (error) {
        return NextResponse({ success: false, message: "Internal Server Error in Sending Contact Message" })
    }
}