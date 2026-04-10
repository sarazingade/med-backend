import mongoose from "mongoose";

const StaffSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  email: { type: String, required: true },
  shift: { type: String, enum: ["Morning", "Evening", "Night"], default: "Morning" },
  status: { type: String, enum: ["Active", "On Leave", "Off Duty"], default: "Active" },
  doctorId: { type: String, required: true }, // The doctor who owns this staff record
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Staff || mongoose.model("Staff", StaffSchema, "staffs");
