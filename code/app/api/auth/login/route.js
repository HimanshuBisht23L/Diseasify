import { createToken } from "@/lib/JWT";
import { userModel } from "@/models/UserModel";
import { NextResponse } from "next/server";
import bcrypt from 'bcryptjs';
import connectDB from "@/lib/ConnectDB";

export async function POST(request) {

    await connectDB();

    const { email, password, rememberMe } = await request.json();

    if (!email || !password) {
        return Response.json({ success: false, message: 'Email and password are required' });
    }

    const AlreadyUser = await userModel.findOne({ email });

    if (!AlreadyUser) {
        return Response.json({ success: false, message: 'User not found' });
    }

    const isPasswordValid = await bcrypt.compare(password, AlreadyUser.password);

    if (!isPasswordValid) {
        return Response.json({ success: false, message: 'Invalid password' });
    }

    // Cookies Generation
    const Token = createToken(AlreadyUser);

    const response = NextResponse.json({ success: true, message: 'User logged in successfully' });
    response.cookies.set('token', Token, {
        httpOnly: true,
        secure: false,
        sameSite: 'strict',
        maxAge: rememberMe ? 60 * 60 * 24 * 7 : 60 * 60 * 24 * 1
    });

    return response;
}


