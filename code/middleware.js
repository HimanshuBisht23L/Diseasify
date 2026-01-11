import { NextResponse } from "next/server";
import { jwtVerify } from 'jose';

export async function middleware(req) {
    const { pathname } = req.nextUrl;
    const token = req.cookies.get('token')?.value;

    let isVerified = false;
    try {
        if (token) {
            await jwtVerify(token, new TextEncoder().encode(process.env.JWT_SECRET));
            isVerified = true;
        }
    } catch (error) {
        isVerified = false;
    }

    const isAuthPage = pathname.startsWith('/auth/login') || pathname.startsWith('/auth/register');

    if (isAuthPage) {
        if (isVerified) {
            return NextResponse.redirect(new URL('/profile', req.url));
        }
        return NextResponse.next();
    }

    if (!isVerified) {
        return NextResponse.redirect(new URL('/auth/login', req.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/diagnose/:path*",
        "/market/:path*",
        "/weather/:path*",
        "/profile/:path*",
        "/dashboard/:path*",
        "/auth/login",
        "/auth/register"
    ]
};
