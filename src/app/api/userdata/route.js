import connectToDatabase from "@/lib/mongodb";
import UserData from "@/models/UserData";
import MedicalRecord from "@/models/MedicalRecord";
import Appointment from "@/models/Appointment";
import Prescription from "@/models/Prescription";
import Medicine from "@/models/Medicine";
import Reminder from "@/models/Reminder";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const email = req.nextUrl.searchParams.get("email");
        const patientId = req.nextUrl.searchParams.get("patientId");

        if (!email && !patientId) return NextResponse.json({ error: "Email or PatientId required" }, { status: 400 });

        if (patientId) {
            // Aggregated view for Doctor Dashboard
            const [records, appointments, prescriptions] = await Promise.all([
                MedicalRecord.find({ patientId }),
                Appointment.find({ patientId }),
                Prescription.find({ patientId })
            ]);
            
            // We also need the basic user profile from UserData if it exists
            const userData = await UserData.findOne({ "payload.user.patientId": patientId });
            
            const aggregatedPayload = {
                ...(userData?.payload || {}),
                records,
                appointments,
                prescriptions
            };
            
            return NextResponse.json({ payload: aggregatedPayload }, { status: 200 });
        }

        const userData = await UserData.findOne({ email });
        return NextResponse.json(userData || { payload: null }, { status: 200 });
    } catch (error) {
        console.error("GET /api/userdata Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();

        // Safely parse JSON to prevent crashes on empty bodies
        let body;
        try {
            body = await req.json();
        } catch (parseError) {
            return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
        }

        const { email, payload, patientId } = body;
        if (!email && !patientId) return NextResponse.json({ error: "Email or PatientId required" }, { status: 400 });

        // 🔥 Specialized Data Sync Logic for Doctor-led updates
        if (patientId && payload) {
            const syncPromises = [];
            
            if (payload.prescriptions) {
               syncPromises.push(Prescription.deleteMany({ patientId }).then(() => 
                   Prescription.insertMany(payload.prescriptions.map(p => ({ ...p, patientId })))
               ));
            }
            if (payload.medicines) {
               syncPromises.push(Medicine.deleteMany({ patientId }).then(() => 
                   Medicine.insertMany(payload.medicines.map(m => ({ ...m, patientId })))
               ));
            }
            if (payload.reminders) {
               syncPromises.push(Reminder.deleteMany({ patientId }).then(() => 
                   Reminder.insertMany(payload.reminders.map(r => ({ ...r, patientId })))
               ));
            }
            
            if (syncPromises.length > 0) await Promise.all(syncPromises);
        }

        const query = patientId ? { "payload.user.patientId": patientId } : { email };
        
        let updateData = { payload };
        if (email) {
             updateData.email = email;
        }

        const updatedData = await UserData.findOneAndUpdate(
            query,
            updateData,
            { upsert: true, returnDocument: 'after' } // Replaced deprecated 'new: true'
        );
        return NextResponse.json(updatedData, { status: 200 });
    } catch (error) {
        console.error("POST /api/userdata Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}