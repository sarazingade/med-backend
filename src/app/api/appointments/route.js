import connectToDatabase from "@/lib/mongodb";
import Appointment from "@/models/Appointment";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        const doctorId = req.nextUrl.searchParams.get("doctorId");

        if (!patientId && !doctorId) {
          return NextResponse.json({ error: "Identifier required" }, { status: 400 });
        }

        const query = patientId ? { patientId } : { doctorId };
        const appointments = await Appointment.find(query).sort({ date: 1, time: 1 });
        return NextResponse.json(appointments, { status: 200 });
    } catch (error) {
        console.error("GET /api/appointments Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const appointment = await Appointment.create(body);
        return NextResponse.json(appointment, { status: 201 });
    } catch (error) {
        console.error("POST /api/appointments Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, status } = body;
        if (!id || !status) return NextResponse.json({ error: "ID and Status required" }, { status: 400 });

        const updated = await Appointment.findByIdAndUpdate(id, { status }, { new: true });
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/appointments Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
