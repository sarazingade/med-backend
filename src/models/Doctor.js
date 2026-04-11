import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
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
        default: "doctor"
    },
    // Doctor Specific Profile Info
    specialization: { type: String, trim: true },
    experience: { type: Number, default: 0 },
    bio: { type: String, trim: true },
    licenseNumber: { type: String, unique: true, sparse: true },
    profilePic: { type: String, default: "" },
    availability: [{
        day: { type: String },
        slots: [{ type: String }]
    }],
    updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

// This forces MongoDB to use the "doctors" collection
export default mongoose.models.Doctor || mongoose.model("Doctor", DoctorSchema, "doctors");
