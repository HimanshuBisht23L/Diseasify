import { taskModel } from "@/models/UserModel";
import { NextResponse } from "next/server";

export async function POST(req) {
    const { clientTaskId } = await req.json();

    try {
        const task = await taskModel.findOne({ clientTaskId });
        if (!task) {
            return NextResponse.json({ success: false, message: "Task not found" });
        }

        task.isDeleted = true;
        await task.save();

        return NextResponse.json({ success: true, message: "Task deleted successfully" });

    } catch (error) {
        return NextResponse.json({ success: false, message: "Server Error" });
    }
}