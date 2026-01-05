import mongoose from "mongoose";

const CropSchema = new mongoose.Schema({
    _id: {
        type: String,
        required: true
    }, // crop ID (rice, pearl_millet)
    name: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true
    },

    pH: {
        min: Number,
        max: Number
    },

    moisture: {
        min: Number,
        max: Number
    },

    nutrients: {
        nitrogen: Number,
        phosphorus: Number,
        potassium: Number
    },
    imageURL: String || "",
    season: [String],
    regions: [String]
});

export default mongoose.models.crops || mongoose.model("crops", CropSchema);
