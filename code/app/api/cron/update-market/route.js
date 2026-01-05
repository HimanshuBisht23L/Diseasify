import connectDB from "@/lib/ConnectDB";
import { MarketPriceModel, PriceHistoryModel } from "@/models/MarketMSPModel";
import { NextResponse } from "next/server";

// helper: start of today in IST
function getTodayIST() {
    const nowIST = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
    nowIST.setHours(0, 0, 0, 0);
    return nowIST;
}

export async function GET(req) {
    // Security
    const auth = req.headers.get("authorization");
    if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Allow only between 12 AM – 5 AM IST
    const nowIST = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
    const hour = nowIST.getHours();

    if (hour >= 5) {
        return NextResponse.json({
            skipped: true,
            reason: "Outside allowed update window (12 AM – 5 AM IST)"
        });
    }

    const todayIST = getTodayIST();

    await connectDB();

    const prices = await MarketPriceModel.find();

    for (const item of prices) {
        // Skip if already updated today
        if (item.date >= todayIST) continue;

        // Save OLD price into trends
        await PriceHistoryModel.create({
            cropId: item.cropId,
            mandiId: item.mandiId,
            price: item.price,
            date: item.date // yesterday's date (Date object)
        });

        // Keep ONLY last 7 days for this crop+mandi
        const trends = await PriceHistoryModel.find({
            cropId: item.cropId,
            mandiId: item.mandiId
        }).sort({ date: -1 });

        if (trends.length > 7) {
            const extra = trends.slice(7);
            await PriceHistoryModel.deleteMany({
                _id: { $in: extra.map(t => t._id) }
            });
        }

        // Generate new price (±3%)
        const factor = 1 + (Math.random() * 0.06 - 0.03);
        item.price = Math.round(item.price * factor);

        // Update date to today (Date type)
        item.date = todayIST;

        await item.save();
    }

    return NextResponse.json({
        success: true,
        updatedAt: nowIST
    });
}
