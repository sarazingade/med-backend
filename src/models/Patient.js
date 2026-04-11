import mongoose from "mongoose";

const PatientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        sparse: true 
    },
    phone: {
        type: String,
        trim: true,
        unique: true,
        sparse: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        default: "patient"
    },
    patientId: {
        type: String,
        unique: true,
        sparse: true
    },
    // Patient specific info
    bloodGroup: { type: String },
    gender: { type: String },
    dob: { type: Date },
    address: { type: String },
    profilePic: { type: String, default: "" }
}, { timestamps: true });

// This forces MongoDB to use the "patients" collection
export default mongoose.models.Patient || mongoose.model("Patient", PatientSchema, "patients");
