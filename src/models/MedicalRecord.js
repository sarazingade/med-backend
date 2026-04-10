import mongoose from "mongoose";

const MedicalRecordSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    name: { 
        type: String, 
        required: true 
    },
    type: { 
        type: String 
    },
    url: { 
        type: String, 
        required: true 
    }, // Can store base64 or a cloud storage URL
    date: { 
        type: String 
    }
}, { timestamps: true });

export default mongoose.models.MedicalRecord || mongoose.model("MedicalRecord", MedicalRecordSchema);
