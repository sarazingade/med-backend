import connectToDatabase from "@/lib/mongodb";
import Billing from "@/models/Billing";
import mongoose from "mongoose";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const bills = await Billing.find({ patientId }).sort({ createdAt: -1 });
        return NextResponse.json(bills, { status: 200 });
    } catch (error) {
        console.error("GET /api/billing Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const bill = await Billing.create(body);
        return NextResponse.json(bill, { status: 201 });
    } catch (error) {
        console.error("POST /api/billing Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, claimStatus, status } = body;
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const updateFields = {};
        if (claimStatus) updateFields.claimStatus = claimStatus;
        if (status) updateFields.status = status;

        // Use collection.updateOne to bypass schema strictness
        await Billing.collection.updateOne(
            { _id: new mongoose.Types.ObjectId(id) },
            { $set: updateFields }
        );
        
        const updated = await Billing.findById(id);
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/billing Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
