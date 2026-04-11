import connectToDatabase from "@/lib/mongodb";
import Prescription from "@/models/Prescription";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const prescriptions = await Prescription.find({ patientId }).sort({ createdAt: -1 });
        return NextResponse.json(prescriptions, { status: 200 });
    } catch (error) {
        console.error("GET /api/prescriptions Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const prescription = await Prescription.create(body);
        return NextResponse.json(prescription, { status: 201 });
    } catch (error) {
        console.error("POST /api/prescriptions Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
