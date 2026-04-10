import mongoose from "mongoose";

const UserDataSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    payload: { type: mongoose.Schema.Types.Mixed, default: {} } // Flexible bucket for all app state
}, { timestamps: true });

export default mongoose.models.UserData || mongoose.model("UserData", UserDataSchema);