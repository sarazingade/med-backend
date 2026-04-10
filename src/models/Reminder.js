import mongoose from "mongoose";

const ReminderSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    name: { 
        type: String, 
        required: true 
    },
    time: { 
        type: String, 
        required: true 
    },
    dosage: { 
        type: String 
    },
    notes: { 
        type: String 
    },
    type: { 
        type: String,
        enum: ["adult", "baby"],
        default: "adult"
    },
    image: { 
        type: String 
    }, // Store base64 or URL
    status: { 
        type: String,
        enum: ["pending", "done"],
        default: "pending"
    }
}, { timestamps: true });

export default mongoose.models.Reminder || mongoose.model("Reminder", ReminderSchema);
