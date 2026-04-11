import connectToDatabase from "@/lib/mongodb";
import MedicalRecord from "@/models/MedicalRecord";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const records = await MedicalRecord.find({ patientId }).sort({ createdAt: -1 });
        return NextResponse.json(records, { status: 200 });
    } catch (error) {
        console.error("GET /api/records Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { patientId, name, type, url, date } = body;

        if (!patientId || !name || !url) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const newRecord = await MedicalRecord.create({
            patientId, name, type, url, date
        });

        return NextResponse.json(newRecord, { status: 201 });
    } catch (error) {
        console.error("POST /api/records Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        await MedicalRecord.findByIdAndDelete(id);
        return NextResponse.json({ message: "Record deleted" }, { status: 200 });
    } catch (error) {
        console.error("DELETE /api/records Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
