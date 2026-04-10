import mongoose from "mongoose";

const BillingSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    amount: { 
        type: Number, 
        required: true 
    },
    mode: { 
        type: String 
    },
    insuranceId: { 
        type: String 
    },
    insuranceName: { 
        type: String 
    },
    covered: { 
        type: Number, 
        default: 0 
    },
    payable: { 
        type: Number, 
        required: true 
    },
    claimStatus: { 
        type: String, 
        enum: ["none", "pending", "approved", "rejected"], 
        default: "none" 
    },
    status: {
        type: String,
        enum: ["unpaid", "paid"],
        default: "unpaid"
    },
    date: { 
        type: String 
    }
}, { timestamps: true });

// Next.js fix: Allow schema updates in dev mode
if (mongoose.models.Billing) {
    delete mongoose.models.Billing;
}

export default mongoose.model("Billing", BillingSchema);

