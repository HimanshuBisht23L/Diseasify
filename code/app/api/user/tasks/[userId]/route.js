import { getUserFromToken } from "@/lib/Server/GetUserFromToken";
import { taskModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req, { params }) {
    const { userId } = await params;

    if (!userId) {
        return NextResponse.json([], { status: 200 });
    }

    try {
        const user = await getUserFromToken();
        if (!user || user._id.toString() !== userId) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        const tasksInfo = await taskModel.find({ userId, isDeleted: false });

        const tasks = tasksInfo.map(t => ({
            clientTaskId: t.clientTaskId,
            title: t.title,
            date: t.taskDate,
            completed: t.status === "completed",
            overdue: t.overdue
        }));

        return NextResponse.json(tasks);
    } catch (error) {
        console.error("TASK FETCH ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
