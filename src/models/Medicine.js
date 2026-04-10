import mongoose from "mongoose";

const MedicineSchema = new mongoose.Schema({
  patientId: { type: String, required: true, index: true },
  name: String,
  dosage: String,
  time: String,
  imageUrl: String,
  prescriptionFile: String,
});

export default mongoose.models.Medicine ||
  mongoose.model("Medicine", MedicineSchema);