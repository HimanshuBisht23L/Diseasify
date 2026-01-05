import mongoose from "mongoose";

const marketPriceSchema = new mongoose.Schema({
    cropId: {
        type: String,
        ref: "Crop",
        required: true
    },

    mandiId: {
        type: String,
        ref: "Mandi",
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });


const mspSchema = new mongoose.Schema({
    cropId: {
        type: String,
        ref: "Crop",
        required: true
    },

    year: {
        type: Number,
        required: true
    },

    msp: {
        type: Number,
        required: true
    }
}, { timestamps: true });


const mandiSchema = new mongoose.Schema({
    mandiId: {
        type: String,
        required: true,
        unique: true
    },

    name: {
        type: String,
        required: true
    },

    state: String,
    district: String,

    location: {
        lat: Number,
        lng: Number
    }
}, { timestamps: true });




const priceHistorySchema = new mongoose.Schema({
    cropId: {
        type: String,
        ref: "Crop",
        required: true
    },

    mandiId: {
        type: String,
        ref: "Mandi",
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    date: {
        type: Date,
        required: true
    }
}, { timestamps: true });

priceHistorySchema.index(
    { cropId: 1, mandiId: 1, date: 1 },
    { unique: true }
);


const MarketPriceModel = mongoose.models.marketprices || mongoose.model("marketprices", marketPriceSchema);
const MandiModel = mongoose.models.mandis || mongoose.model("mandis", mandiSchema);
const MSPModel = mongoose.models.msps || mongoose.model("msps", mspSchema);
const PriceHistoryModel = mongoose.models.pricehistories || mongoose.model("pricehistories", priceHistorySchema);

export {
    MarketPriceModel,
    PriceHistoryModel,
    MandiModel,
    MSPModel
};
