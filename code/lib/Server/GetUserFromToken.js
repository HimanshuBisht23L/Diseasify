import { cookies } from "next/headers";
import { verifyToken } from "@/lib/JWT";
import connectDB from "@/lib/ConnectDB";
import { userModel } from "@/models/UserModel";

export async function getUserFromToken() {
    await connectDB();

    const token = (await cookies()).get("token")?.value;
    if (!token) return null;

    try {
        const decoded = verifyToken(token);

        const user = await userModel
            .findById(decoded.id)
            .select("-password");

        return user || null;
    } catch (err) {
        return null;
    }
}


