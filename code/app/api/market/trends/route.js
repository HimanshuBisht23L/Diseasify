import redisClient from "@/lib/RedisClient";
import { PriceHistoryModel } from "@/models/MarketMSPModel";
import { NextResponse } from "next/server";

export async function POST(request) {

    const { cropId, mandiId } = await request.json();

    try {
        const cacheKey = `market:trend:${cropId}:${mandiId}`;

        const cached = await redisClient.get(cacheKey);
        if (cached) {
            return NextResponse.json({
                success: true,
                data: JSON.parse(cached),
                message: "Trends Fetched From Cache"
            });
        }

        const Trends = await PriceHistoryModel.find({ cropId: cropId, mandiId: mandiId }).sort({ date: -1 });
        const TrendData = Trends.slice(0, 7).map((item) => {
            return {
                date: item.date,
                price: item.price
            }
        })

        await redisClient.set(cacheKey, JSON.stringify(TrendData), {
            EX: 60 * 60 * 6 // 6 Hours
        });


        return NextResponse.json({ success: true, message: "Trends Fetched Successfully", data: TrendData })
    } catch (error) {
        return NextResponse.json({ success: false, message: "Trends Not Fetched Successfully" })
    }


}