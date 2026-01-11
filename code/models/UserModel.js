import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    gender: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    avatar_url: {
        type: String,
        default: ""
    },
    avatar_public_id: {
        type: String,
        default: ""
    },
    favourites_crops: {
        type: [String],
        default: [],
        validate: {
            validator: function (arr) {
                return arr.length <= 5;
            },
            message: "Maximum 5 favourite crops allowed"
        }
    }
}, { timestamps: true })


const ContactSchema = new mongoose.Schema({
    user_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        default: null
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    subject: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    avatar_url: {
        type: String,
        default: ""
    }
}, { timestamps: true })



const TaskSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "users",
            required: true,
            index: true
        },

        // frontend UUID
        clientTaskId: {
            type: String,
            required: true,
            index: true
        },

        title: {
            type: String,
            required: true
        },

        taskDate: {
            type: String,
            required: true,
            index: true
        },

        status: {
            type: String,
            enum: ["pending", "completed"],
            default: "pending"
        },

        overdue: {
            type: Boolean,
            default: false
        },

        completedAt: {
            type: Date,
            default: null
        },

        isDeleted: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

// prevent duplicate inserts from multiple syncs
TaskSchema.index(
    { userId: 1, clientTaskId: 1 },
    { unique: true }
);

const DiagnosisSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users',
        required: true
    },
    cropName: {
        type: String,
        required: true
    },
    diagnoseResult: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    img_public_id: {
        type: String,
        required: true
    },
    disease: {
        type: String,
        default: "Mismatch Crop"
    },
    confidence: {
        type: Number,
        default: 0
    }
}, { timestamps: true });



const taskModel = mongoose.models.tasks || mongoose.model("tasks", TaskSchema);
const userModel = mongoose.models.users || mongoose.model("users", UserSchema);
const contactModel = mongoose.models.contacts || mongoose.model("contacts", ContactSchema);
const DiagnoseModel = mongoose.models.diagnoses || mongoose.model("diagnoses", DiagnosisSchema);

export { userModel, contactModel, taskModel, DiagnoseModel };


