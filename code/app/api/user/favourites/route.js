import { userModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const { userId, cropId } = await req.json();

        if (!userId || !cropId) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        const user = await userModel.findById(userId);
        if (!user) {
            return NextResponse.json(
                { error: "User not found" },
                { status: 404 }
            );
        }

        const favourites = user.favourites_crops || [];
        const exists = favourites.includes(cropId);

        if (exists) {
            user.favourites_crops = favourites.filter(id => id !== cropId);
        } else {
            if (favourites.length >= 5) {
                return NextResponse.json(
                    { error: "Maximum 5 favourite crops allowed" },
                    { status: 400 }
                );
            }
            user.favourites_crops = [...favourites, cropId];
        }

        user.markModified("favourites_crops");
        await user.save();

        return NextResponse.json(
            {
                success: true,
                action: exists ? "removed" : "added",
                favourites: user.favourites_crops
            },
            { status: 200 }
        );

    } catch (error) {
        return NextResponse.json(
            { error: "Failed to update favourite" },
            { status: 500 }
        );
    }
}
