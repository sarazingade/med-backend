import mongoose from "mongoose";

const ClaimSchema = new mongoose.Schema({
    billId: { 
        type: String 
    },
    amount: { 
        type: Number 
    },
    status: { 
        type: String, 
        enum: ["pending", "approved", "rejected"], 
        default: "pending" 
    },
    date: { 
        type: String 
    }
});

const InsuranceSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    policyName: { 
        type: String, 
        required: true 
    },
    policyId: { 
        type: String, 
        required: true 
    },
    provider: { 
        type: String, 
        required: true 
    },
    file: { 
        type: String 
    },
    claims: [ClaimSchema]
}, { timestamps: true });

// Next.js fix: Allow schema updates in dev mode
if (mongoose.models.Insurance) {
    delete mongoose.models.Insurance;
}

export default mongoose.model("Insurance", InsuranceSchema);

