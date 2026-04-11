import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        // Try searching by _id or just generic ID search
        let profile = await User.findOne({ 
            $or: [
                { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined },
                { id: id }
            ].filter(Boolean)
        }).select("name specialization experience bio availability profilePic patientId");
        
        if (!profile) {
            return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
        }
        return NextResponse.json(profile, { status: 200 });
    } catch (error) {
        console.error("GET /api/doctor/profile Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, ...updateData } = body;
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const profile = await User.findOneAndUpdate(
            { 
                $or: [
                    { _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : undefined },
                    { id: id }
                ].filter(Boolean)
            },
            { ...updateData, updatedAt: Date.now() },
            { new: true }
        );
        
        if (!profile) return NextResponse.json({ error: "Doctor not found" }, { status: 404 });

        return NextResponse.json(profile, { status: 200 });
    } catch (error) {
        console.error("PUT /api/doctor/profile Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

