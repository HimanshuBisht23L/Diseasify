import { taskModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req, { params }) {
    try {
        const { taskId } = await params;

        const task = await taskModel.findById(taskId);
        if (!task) {
            return NextResponse.json({ success: false, error: "Task not found" });
        }

        task.status = "completed";
        task.completedAt = Date.now();
        await task.save();

        return NextResponse.json({ success: true, message: 'Task Completed Successfully' });
    } catch (error) {
        console.error("Error updating task status:", error);
        return NextResponse.json({ success: false, error: error.message });
    }

}