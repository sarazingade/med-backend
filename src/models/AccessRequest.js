import mongoose from "mongoose";

const AccessRequestSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    patientName: { 
        type: String 
    },
    doctorId: { 
        type: String, 
        required: true,
        index: true
    },
    doctorName: {
        type: String
    },
    status: { 
        type: String, 
        enum: ["pending", "approved", "rejected"], 
        default: "pending" 
    },
    timestamp: {
        type: Number,
        default: Date.now
    }
}, { timestamps: true });

export default mongoose.models.AccessRequest || mongoose.model("AccessRequest", AccessRequestSchema, "accessrequests");
