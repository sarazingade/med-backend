import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 3
    },
    email: {
        type: String,
        lowercase: true,
        trim: true,
        unique: true,
        sparse: true // Allows nulls to be unique if they only provide a phone number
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
        enum: ["patient", "doctor", "admin"],
        default: "patient"
    },
    // 🩺 Patient Specific Profile
    patientId: {
        type: String,
        unique: true,
        sparse: true
    },
    bloodGroup: { type: String },
    gender: { type: String },
    dob: { type: Date },
    address: { type: String },
    
    // 🩺 Doctor Specific Profile
    specialization: { type: String, trim: true },
    experience: { type: Number, default: 0 },
    bio: { type: String, trim: true },
    licenseNumber: { type: String, unique: true, sparse: true },
    profilePic: { type: String, default: "" },
    availability: [{
        day: { type: String }, // e.g. "Monday"
        slots: [{ type: String }] // e.g. ["09:00", "10:00"]
    }],
    updatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema, "users");