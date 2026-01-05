import { getUserFromToken } from "@/lib/Server/GetUserFromToken";
import { taskModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    try {
        const { tasks } = await req.json();

        const user = await getUserFromToken();
        if (!user) {
            return NextResponse.json(
                { success: false, message: "Unauthorized" },
                { status: 401 }
            );
        }

        if (!Array.isArray(tasks) || tasks.length === 0) {
            return NextResponse.json(
                { success: true, message: "No tasks to sync" }
            );
        }

        const operations = tasks.map(task => ({
            updateOne: {
                filter: {
                    userId: user._id,
                    clientTaskId: task.clientTaskId
                },
                update: {
                    $set: {
                        userId: user._id,
                        clientTaskId: task.clientTaskId,
                        title: task.title,
                        taskDate: task.date,
                        status: task.completed ? "completed" : "pending",
                        overdue: task.overdue,
                        completedAt: task.completed ? new Date() : null,
                        isDeleted: false
                    }
                },
                upsert: true
            }
        }));

        await taskModel.bulkWrite(operations);

        return NextResponse.json({
            success: true,
            message: "Tasks synced successfully"
        });

    } catch (error) {
        console.error("TASK SYNC ERROR:", error);
        return NextResponse.json(
            { success: false, message: "Server error" },
            { status: 500 }
        );
    }
}
