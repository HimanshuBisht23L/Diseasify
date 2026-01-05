import redisClient from "@/lib/RedisClient";
import { MandiModel, MarketPriceModel, MSPModel, PriceHistoryModel } from "@/models/MarketMSPModel";
import { getDistanceKm } from "@/utils/MarketPageCalulations";
import { NextResponse } from "next/server";

export const POST = async (request) => {
    const { location, cropId } = await request.json();

    if (!location?.latitude || !location?.longitude || !cropId) {
        return NextResponse.json(
            { success: false, message: "Invalid request data" },
            { status: 400 }
        );
    }

    const cacheKey = `market:${cropId}:${location.latitude}:${location.longitude}`;

    // Redis HIT
    const cached = await redisClient.get(cacheKey);
    if (cached) {
        return NextResponse.json({
            success: true,
            data: JSON.parse(cached),
            message: "Data Fetched From Cache"
        });
    }

    const AllMandis = await MandiModel.find({});
    const MarketPrice = await MarketPriceModel.find({ cropId });
    const Trends = await PriceHistoryModel.find({ cropId });
    const MSPPrices = await MSPModel.find({ cropId });

    const FindMandiDistance = AllMandis.map((mandi) => {
        const distance = getDistanceKm(
            location.latitude,
            location.longitude,
            mandi.location.lat,
            mandi.location.lng
        );

        return {
            mandiId: mandi.mandiId,
            mandiName: mandi.name,
            mandiState: mandi.state,
            mandiDistrict: mandi.district,
            distance: Number(distance.toFixed(2))
        };
    });

    const MarketPriceData = FindMandiDistance.map((mandi) => {
        const mandiId = mandi.mandiId.toString();

        const MarketData = MarketPrice
            .filter(item => item.mandiId.toString() === mandiId)
            .sort((a, b) => new Date(b.date) - new Date(a.date))[0];

        const TrendData = Trends.filter(
            item => item.mandiId.toString() === mandiId
        );

        const Trend = [...TrendData]
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 7)
            .map(item => ({
                date: item.date,
                price: item.price
            }));

        return {
            ...mandi,
            price: MarketData?.price ?? null,
            trend: Trend
        };
    });

    const AllData = {
        MandiData: MarketPriceData,
        MSPData: MSPPrices.length
            ? { MSPyear: MSPPrices[0].year, MSPprice: MSPPrices[0].msp }
            : null
    };

    await redisClient.set(cacheKey, JSON.stringify(AllData), {
        EX: 60 * 60 * 6 // 6 Hours
    });

    return NextResponse.json({
        success: true,
        data: AllData,
        message: "Data Fetched Successfully"
    });
};

