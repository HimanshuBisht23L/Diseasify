import dotenv from "dotenv";
import mongoose from "mongoose";
import CropModel from "../models/CropModel.js";
import { MandiModel, MarketPriceModel, MSPModel, PriceHistoryModel } from "../models/MarketMSPModel.js";
import mandiDB from "../public/Data/MandiDataDB.json" with { type: 'json' };
import cropDB from "../public/Data/CropDataDB.json" with { type: 'json' };
import marketPriceDB from "../public/Data/MarketPriceDB.json" with { type: 'json' };
import mspPriceDB from "../public/Data/MSPPriceDB.json" with { type: 'json' };
import priceHistoryDB from "../public/Data/7DaysTrendDB.json" with { type: 'json' };
dotenv.config();


// 🔹 TRANSFORM TO DB FORMAT
const transformCrop = (crop) => ({
    _id: crop.id,
    name: crop.name,
    category: crop.category ?? null,

    pH: {
        min: crop.pH[0],
        max: crop.pH[1]
    },

    moisture: {
        min: crop.moisture[0],
        max: crop.moisture[1]
    },

    nutrients: {
        nitrogen: crop.nitrogen ?? null,
        phosphorus: crop.phosphorus ?? null,
        potassium: crop.potassium ?? null
    },
    imageURL: crop.imageURL ?? "", // change this to cloudinary url after uploading /public/icons/crops/ to cloudinary
    season: crop.season ?? [],
    regions: crop.regions ?? [],

    createdAt: new Date()
});

const transformMandi = (mandi) => ({
    mandiId: mandi.mandiId,
    name: mandi.name,
    state: mandi.state,
    district: mandi.district,
    location: {
        lat: mandi.location.lat,
        lng: mandi.location.lng
    },
    createdAt: new Date()
});


const transformMarketPrice = (marketPrice) => ({
    cropId: marketPrice.cropId,
    mandiId: marketPrice.mandiId,
    price: marketPrice.price,
    date: marketPrice.date,
    createdAt: new Date()
});


const transformMSPPrice = (mspPrice) => ({
    cropId: mspPrice.cropId,
    year: mspPrice.year,
    msp: mspPrice.msp,
    createdAt: new Date()
});


// 🔹 SEED FUNCTION
async function seedCrops() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected")
        const docs = cropDB.map(transformCrop);
        console.log(docs);
        await CropModel.deleteMany({});
        await CropModel.insertMany(docs);
        console.log(`Seeded ${docs.length} crops successfully`);
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}


async function seedMandi() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected")
        const docs = mandiDB.map(transformMandi);
        console.log(docs);
        await MandiModel.deleteMany({});
        await MandiModel.insertMany(docs);
        console.log(`Seeded ${docs.length} Mandis successfully`);
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}


async function seedMarketPrice() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected")
        const docs = marketPriceDB.map(transformMarketPrice);
        console.log(docs);
        await MarketPriceModel.deleteMany({});
        await MarketPriceModel.insertMany(docs);
        console.log(`Seeded ${docs.length} MarketPrices successfully`);
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}


async function seedMSPPrice() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected")
        const docs = mspPriceDB.map(transformMSPPrice);
        console.log(docs);
        await MSPModel.deleteMany({});
        await MSPModel.insertMany(docs);
        console.log(`Seeded ${docs.length} MSPPrices successfully`);
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}

const transformPriceHistory = (priceHistory) => ({
    cropId: priceHistory.cropId,
    mandiId: priceHistory.mandiId,
    price: priceHistory.price,
    date: priceHistory.date,
    createdAt: new Date()
});


async function seedPriceHistory() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("connected")
        const docs = priceHistoryDB.map(transformPriceHistory);
        console.log(docs);
        await PriceHistoryModel.deleteMany({});
        await PriceHistoryModel.insertMany(docs);
        console.log(`Seeded ${docs.length} PriceHistory successfully`);
        process.exit(0);
    } catch (err) {
        console.error("Seeding failed:", err);
        process.exit(1);
    }
}


// seedCrops();
// seedMandi();
// seedMarketPrice();
// seedMSPPrice();
// seedPriceHistory();


