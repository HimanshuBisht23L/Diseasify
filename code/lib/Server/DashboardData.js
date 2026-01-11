'use server';

import { DiagnoseModel, taskModel, userModel } from "@/models/UserModel";
import redisClient from "../RedisClient";
import { getDistanceKm } from "@/utils/MarketPageCalulations";
import { MandiModel, MarketPriceModel, MSPModel } from "@/models/MarketMSPModel";
import CropModel from "@/models/CropModel";
import { getUserFromToken } from "./GetUserFromToken";
import connectDB from "../ConnectDB";



export const GetDashboardWeather = async (location) => {
    try {
        const cacheKey = `weather:${location.latitude}:${location.longitude}`;
        const cachedData = await redisClient.get(cacheKey);

        if (cachedData) {
            return {
                weatherData: JSON.parse(cachedData),
                success: true
            };
        }

        const apiKey = process.env.NEXT_PUBLIC_WEATHER_API_KEY;
        const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${location.latitude}&lon=${location.longitude}&appid=${apiKey}&units=metric`);
        if (!response.ok) {
            throw new Error('Failed to load weather data !');
        }
        const data = await response.json();

        const now = Date.now();
        const list = data?.list || [];

        const currentWeather = list.reduce((closest, item) => {
            const itemTime = item.dt * 1000;
            const diff = Math.abs(itemTime - now);

            if (!closest || diff < closest.diff) {
                return { diff, item };
            }

            return closest;
        }, null)?.item;

        const DataToBeStored = {
            cityName: data?.city?.name,
            country: data?.city?.country,
            temp: currentWeather?.main?.temp,
            temp_Max: currentWeather?.main?.temp_max,
            condition: currentWeather?.weather[0]?.main,
            icon: currentWeather?.weather[0]?.icon,
            wind: currentWeather?.wind?.speed,
            precipitation: currentWeather?.pop || 0,
            humidity: currentWeather?.main?.humidity,
        }

        const advisory = generateFarmerAdvisory(DataToBeStored);
        DataToBeStored.advisory = advisory;

        if (data) {
            await redisClient.set(
                cacheKey, // Cache Key
                JSON.stringify(DataToBeStored), // Data to be stored
                { EX: 60 * 60 * 6 }// 6 Hours
            );
        }

        return {
            weatherData: DataToBeStored,
            success: true
        };

    } catch (error) {

        return {
            success: false
        };
    }
}


export const GetDashboardFavCrop = async (userId, location) => {
    try {
        if (!userId || !location?.latitude || !location?.longitude) {
            return { success: false, message: "Invalid input" };
        }

        // USER FAVOURITES - DB
        await connectDB();

        const user = await userModel
            .findById(userId)
            .select("favourites_crops")
            .lean();

        const favCrops = user?.favourites_crops || [];

        if (favCrops.length === 0) {
            return {
                success: true,
                message: "No favourite crops",
                favourite_crops: []
            };
        }

        // NEAREST MANDI - REDIS
        const lat = location.latitude;
        const lng = location.longitude;
        const mandiKey = `dashboard:nearest-mandi:${lat}:${lng}`;

        let nearestMandi = await redisClient.get(mandiKey);
        if (nearestMandi) {
            nearestMandi = JSON.parse(nearestMandi);
        } else {
            const mandis = await MandiModel.find({}).lean();

            nearestMandi = mandis
                .map(m => ({
                    mandiId: m.mandiId,
                    mandiName: m.name,
                    state: m.state,
                    district: m.district,
                    distance: getDistanceKm(
                        lat,
                        lng,
                        m.location.lat,
                        m.location.lng
                    )
                }))
                .sort((a, b) => a.distance - b.distance)[0];

            await redisClient.set(mandiKey, JSON.stringify(nearestMandi), {
                EX: 60 * 60 * 24
            });
        }

        // MARKET PRICES - REDIS
        const today = new Date().toISOString().slice(0, 10);
        const priceKey = `market:prices:${nearestMandi.mandiId}:${today}`;

        let marketPrices = await redisClient.get(priceKey);
        if (marketPrices) {
            marketPrices = JSON.parse(marketPrices);
        } else {
            const prices = await MarketPriceModel.find({
                mandiId: nearestMandi.mandiId,
                cropId: { $in: favCrops }
            }).lean();

            marketPrices = {};
            prices.forEach(p => {
                marketPrices[p.cropId] = p.price;
            });

            await redisClient.set(priceKey, JSON.stringify(marketPrices), {
                EX: 60 * 60 * 6
            });
        }

        // MSP - REDIS
        let mspMap = await redisClient.get("msp:all");
        if (mspMap) {
            mspMap = JSON.parse(mspMap);
        } else {
            const msps = await MSPModel.find({}).lean();
            mspMap = {};
            msps.forEach(m => {
                mspMap[m.cropId] = m.msp;
            });

            await redisClient.set("msp:all", JSON.stringify(mspMap), {
                EX: 60 * 60 * 24 // change  this to 1 year Once data is uploaded in DB
            });
        }

        // Crop Names
        const crops = await CropModel.find({
            _id: { $in: favCrops }
        }).select("_id name").lean();

        const cropNameMap = {};
        crops.forEach(c => {
            cropNameMap[c._id] = c.name;
        });


        const result = favCrops.map(cropId => ({
            cropId,
            cropName: cropNameMap[cropId] || cropId,
            mandiId: nearestMandi.mandiId,
            mandiName: nearestMandi.mandiName,
            state: nearestMandi.state,
            district: nearestMandi.district,
            distance: Number((nearestMandi.distance).toFixed(2)),
            marketPrice: marketPrices[cropId] || 0,
            msp: mspMap[cropId] || 0
        }));

        return {
            success: true,
            message: "Favourite crops fetched successfully",
            favourite_crops: result
        };

    } catch (err) {
        console.error("Dashboard Fav Error:", err);
        return { success: false, message: "Failed to fetch favourites" };
    }
};


export const GetDashboardTask = async () => {
    try {
        const user = await getUserFromToken();

        if (!user) {
            return {
                success: false,
                message: "Unauthorized"
            };
        }

        const userId = user._id;

        const tasks = await taskModel.find({ userId, isDeleted: false }).lean();

        if (!tasks) {
            return { success: false, message: "Invalid user ID" };
        }


        const result = tasks.map(task => {
            return {
                task_id: task._id.toString(),
                task_clientTaskId: task.clientTaskId,
                task_title: task.title,
                task_date: task.taskDate,
                task_status: task.status,
                task_completedAt: task.completedAt
            }
        });


        return {
            success: true,
            tasks: result,
            message: "Task feched Successfully"
        };

    } catch (error) {
        console.error("Dashboard Task Error:", error);
        return { success: false, message: "Failed to fetch tasks" };
    }
}



export async function GetDashboardCropScan() {
    try {
        const user = await getUserFromToken();

        if (!user) {
            return {
                success: false,
                message: "Unauthorized"
            };
        }

        const userId = user._id;

        const scans = await DiagnoseModel.find({ userId }).lean();

        if (!scans) {
            return { success: false, message: "Invalid user ID" };
        }


        const result = scans.map(scan => {
            return {
                scan_id: scan._id.toString(),
                scan_date: scan.scanDate,
                scan_crop: scan.cropName,
                scan_result: scan.diagnoseResult,
                scan_createdAt: scan.createdAt,
                scan_image: scan.image,
                scan_disease: scan.disease,
                scan_confidence: scan.confidence
            }
        });


        return {
            success: true,
            scans: result || [],
            message: "Scan feched Successfully"
        };

    } catch (error) {
        console.error("Dashboard Scan Error:", error);
        return { success: false, message: "Failed to fetch scans" };
    }
}




function generateFarmerAdvisory(weather) {
    if (!weather) {
        return {
            severity: 10,
            level: "info",
            title: "Weather Data Unavailable",
            message: "Unable to generate advisory due to missing weather data.",
            actions: [],
        };
    }

    const {
        temp = null,
        temp_Max = null,
        condition = "",
        wind = 0,
        humidity = null,
        precipitation = 0,
    } = weather;

    let severity = 0;
    const actions = [];

    // RAIN / STORM RULES 
    if (["Rain", "Thunderstorm"].includes(condition)) {
        severity += 40;
        actions.push("Avoid pesticide spraying");
        actions.push("Postpone irrigation");
    }

    // WIND RULES 
    if (wind >= 7) {
        severity += 30;
        actions.push("High wind: spraying not recommended");
    } else if (wind >= 4) {
        severity += 15;
        actions.push("Moderate wind: spray only in early morning");
    }

    // HEAT STRESS RULES 
    if (temp_Max >= 38) {
        severity += 35;
        actions.push("Severe heat stress: irrigate crops in evening");
        actions.push("Avoid field work during afternoon");
    } else if (temp_Max >= 32) {
        severity += 20;
        actions.push("High temperature: monitor crop moisture");
    }

    // COLD STRESS RULES 
    if (temp !== null && temp <= 8) {
        severity += 25;
        actions.push("Low temperature: avoid spraying");
    }

    // HUMIDITY & DISEASE RISK 
    if (humidity !== null && humidity >= 85) {
        severity += 20;
        actions.push("High humidity: increased risk of fungal diseases");
    }

    // EXCESS MOISTURE 
    if (precipitation >= 10) {
        severity += 25;
        actions.push("Excess rainfall: check field drainage");
    }

    // IDEAL CONDITIONS 
    const isIdeal =
        severity < 20 &&
        wind < 3 &&
        humidity < 75 &&
        temp >= 15 &&
        temp <= 30 &&
        ["Clear", "Clouds"].includes(condition);

    if (isIdeal) {
        return {
            severity: 5,
            level: "success",
            title: "Ideal Farming Conditions",
            message:
                "Weather conditions are favorable for spraying and regular field activities.",
            actions: ["Proceed with pesticide spraying", "Ensure proper hydration"],
        };
    }

    // Normalize severity 
    severity = Math.min(severity, 100);

    // Determine advisory level 
    let level = "info";
    if (severity >= 70) level = "danger";
    else if (severity >= 40) level = "warning";

    const messageMap = {
        danger: "Unfavorable weather conditions. Immediate caution required.",
        warning: "Weather conditions require careful planning.",
        info: "Weather conditions are manageable with monitoring.",
    };

    return {
        severity,
        level,
        title: "Farmer Advisory",
        message: messageMap[level],
        actions: [...new Set(actions)],
    };
}
