import connectToDatabase from "@/lib/mongodb";
import AccessRequest from "@/models/AccessRequest";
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
        const requests = await AccessRequest.find(query).sort({ createdAt: -1 });
        return NextResponse.json(requests, { status: 200 });
    } catch (error) {
        console.error("GET /api/access-requests Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        
        // Prevent duplicates
        const existing = await AccessRequest.findOne({ 
            patientId: body.patientId, 
            doctorId: body.doctorId 
        });
        
        if (existing) {
            return NextResponse.json(existing, { status: 200 });
        }

        const newRequest = await AccessRequest.create(body);
        return NextResponse.json(newRequest, { status: 201 });
    } catch (error) {
        console.error("POST /api/access-requests Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const { id, status } = await req.json();
        
        if (!id || !status) {
            return NextResponse.json({ error: "ID and Status required" }, { status: 400 });
        }

        const updated = await AccessRequest.findByIdAndUpdate(id, { status }, { new: true });
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/access-requests Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
