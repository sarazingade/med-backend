import mongoose from "mongoose";

const DoctorProfileSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true }, // Same as auth user id/uid
  name: { type: String, required: true },
  specialization: { type: String },
  experience: { type: Number, default: 0 },
  bio: { type: String },
  availability: [
    {
      day: { type: String },
      slots: [{ type: String }]
    }
  ],
  updatedAt: { type: Date, default: Date.now }
});

export default mongoose.models.DoctorProfile || mongoose.model("DoctorProfile", DoctorProfileSchema, "doctorprofiles");
