import connectToDatabase from "@/lib/mongodb";
import Insurance from "@/models/Insurance";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const insurance = await Insurance.find({ patientId });
        return NextResponse.json(insurance, { status: 200 });
    } catch (error) {
        console.error("GET /api/insurance Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const policy = await Insurance.create(body);
        return NextResponse.json(policy, { status: 201 });
    } catch (error) {
        console.error("POST /api/insurance Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, claims } = body;
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        // Use collection.updateOne to bypass schema strictness
        await Insurance.collection.updateOne(
            { _id: new mongoose.Types.ObjectId(id) },
            { $set: { claims } }
        );
        
        const updated = await Insurance.findById(id);
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/insurance Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
