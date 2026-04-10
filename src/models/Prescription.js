import mongoose from "mongoose";

const PrescriptionSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    medicine: { 
        type: String, 
        required: true 
    },
    doctor: { 
        type: String, 
        required: true 
    },
    date: { 
        type: String,
        required: true
    },
    notes: {
        type: String
    }
}, { timestamps: true });

export default mongoose.models.Prescription || mongoose.model("Prescription", PrescriptionSchema);
