import { userModel } from "@/models/UserModel";
import { hash } from "bcryptjs";
import connectDB from "@/lib/ConnectDB";

export async function POST(request) {
    await connectDB();

    const { name, email, password, gender } = await request.json();
    const isExists = await userModel.findOne({ email });

    if (isExists) {
        return Response.json({ success: false, message: 'User already exists' });
    }

    try {
        const hashedPassword = await hash(password, 10);
        const user = await userModel.create({ name, email, password: hashedPassword, gender });
        if (user) {
            return Response.json({ success: true, message: 'User registered successfully' });
        }

    } catch (error) {
        console.log(error);
        return Response.json({ success: false, message: 'User registration failed' });
    }
}
