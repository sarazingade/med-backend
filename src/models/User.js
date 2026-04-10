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
    patientId: {
        type: String,
        unique: true,
        sparse: true
    },
    // 🩺 Doctor Specific Profile
    specialization: { type: String, trim: true },
    experience: { type: Number, default: 0 },
    bio: { type: String, trim: true },
    profilePic: { type: String, default: "" },
    availability: [{
        day: { type: String }, // e.g. "Monday"
        slots: [{ type: String }] // e.g. ["09:00", "10:00"]
    }]
}, { timestamps: true });

export default mongoose.models.User || mongoose.model("User", UserSchema, "users");