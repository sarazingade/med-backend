import connectToDatabase from "@/lib/mongodb";
import Medicine from "@/models/Medicine";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const medicines = await Medicine.find({ patientId });
        return NextResponse.json(medicines, { status: 200 });
    } catch (error) {
        console.error("GET /api/medicines Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const medicine = await Medicine.create(body);
        return NextResponse.json(medicine, { status: 201 });
    } catch (error) {
        console.error("POST /api/medicines Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// ✅ NEW: Update medicine fields (e.g. taken: true/false)
export async function PUT(req) {
    try {
        await connectToDatabase();
        const { id, ...updates } = await req.json();
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const updated = await Medicine.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true }
        );
        if (!updated) return NextResponse.json({ error: "Medicine not found" }, { status: 404 });

        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/medicines Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        await Medicine.findByIdAndDelete(id);
        return NextResponse.json({ message: "Medicine deleted" }, { status: 200 });
    } catch (error) {
        console.error("DELETE /api/medicines Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}