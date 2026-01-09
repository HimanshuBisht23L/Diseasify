import { deleteByPattern } from "@/lib/Clear_old_redis_data";
import connectDB from "@/lib/ConnectDB";
import { MarketPriceModel, PriceHistoryModel } from "@/models/MarketMSPModel";
import { NextResponse } from "next/server";


function getTodayIST() {
    const ist = new Date(
        new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
    );
    ist.setHours(0, 0, 0, 0);
    return ist;
}

export async function GET(req) {
    try {
        const auth = req.headers.get("authorization");
        if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // TIME
        const nowIST = new Date(
            new Date().toLocaleString("en-US", { timeZone: "Asia/Kolkata" })
        );

        // allow only between 12 AM – 5 AM IST
        if (nowIST.getHours() >= 5) {
            return NextResponse.json({
                skipped: true,
                reason: "Outside allowed update window (12 AM – 5 AM IST)"
            });
        }

        const todayIST = getTodayIST();

        // DB
        await connectDB();

        const prices = await MarketPriceModel.find();
        let updatedCount = 0;

        for (const item of prices) {
            // Skip if already updated today
            if (item.date && item.date >= todayIST) continue;

            // Save old price using its OWN date
            await PriceHistoryModel.create({
                cropId: item.cropId,
                mandiId: item.mandiId,
                price: item.price,
                date: item.date
            });

            // Keep only last 7 history records
            const extra = await PriceHistoryModel.find({
                cropId: item.cropId,
                mandiId: item.mandiId
            })
                .sort({ date: -1 })
                .skip(7);

            if (extra.length > 0) {
                await PriceHistoryModel.deleteMany({
                    _id: { $in: extra.map(e => e._id) }
                });
            }

            // Generate new price (±3%) 
            const factor = 1 + (Math.random() * 0.06 - 0.03);
            item.price = Math.round(item.price * factor);

            // Update market price date to today
            item.date = todayIST;
            await item.save();

            updatedCount++;
        }

        await deleteByPattern("market:*");
        await deleteByPattern("dashboard:nearest-mandi:*");

        return NextResponse.json({
            success: true,
            updatedCount,
            updatedAt: nowIST
        });
    } catch (error) {
        console.error("CRON ERROR:", error);
        return NextResponse.json(
            { error: "Cron failed", details: error.message },
            { status: 500 }
        );
    }
}
