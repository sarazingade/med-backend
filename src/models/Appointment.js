import mongoose from "mongoose";

const AppointmentSchema = new mongoose.Schema({
    patientId: { 
        type: String, 
        required: true,
        index: true
    },
    patientName: { 
        type: String 
    },
    doctor: { 
        type: String, 
        required: true 
    },
    fullDoctor: { 
        type: String 
    },
    date: { 
        type: String, 
        required: true 
    },
    time: { 
        type: String, 
        required: true 
    },
    doctorId: {
        type: String,
        index: true
    },
    status: { 
        type: String, 
        enum: ["Pending", "Approved", "Cancelled", "Rejected", "Completed"], 
        default: "Pending" 
    }
}, { timestamps: true });

export default mongoose.models.Appointment || mongoose.model("Appointment", AppointmentSchema, "appointments");
