'use server'

import { cookies } from "next/headers";

export async function POST(request) {
    console.log((await cookies()).get("token")?.value);
    (await cookies()).delete("token");
    console.log((await cookies()).get("token")?.value);
    return Response.json({ success: true, message: "Logout successful" });
}
