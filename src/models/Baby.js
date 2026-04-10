import mongoose from "mongoose";

const GrowthEntrySchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  weight: Number,
  height: Number,
  headCircumference: Number,
});

const VaccinationSchema = new mongoose.Schema({
  vaccineId: String,
  name: String,
  status: { type: String, enum: ["pending", "completed", "overdue"], default: "pending" },
  scheduledDate: Date,
  completedDate: Date,
});

const CareLogSchema = new mongoose.Schema({
  type: { type: String, enum: ["feeding", "diaper", "sleep", "medicine", "doctor"] },
  time: { type: Date, default: Date.now },
  detail: String,
  note: String,
});

const BabySchema = new mongoose.Schema({
  userId: { type: String, required: true }, // Links baby to user email/id
  name: { type: String, required: true },
  gender: { type: String, enum: ["boy", "girl", "other"] },
  birthDate: Date,
  photo: String,
  growthHistory: [GrowthEntrySchema],
  vaccinations: [VaccinationSchema],
  careLogs: [CareLogSchema],
  medicines: [{
    medId: mongoose.Schema.Types.Mixed, // Supports both String and Number IDs
    name: String,
    dose: String,
    dosageType: String,
    timings: [String],
    imageUrl: String,
    taken: { type: Boolean, default: false }
  }],
  documents: [{
    name: String,
    url: String,
    fileType: String,
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

export default mongoose.models.Baby || mongoose.model("Baby", BabySchema);
