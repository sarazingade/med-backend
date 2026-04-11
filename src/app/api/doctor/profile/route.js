import connectToDatabase from "@/lib/mongodb";
import DoctorProfile from "@/models/DoctorProfile";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        let profile = await DoctorProfile.findOne({ id });
        if (!profile) {
            // Return empty structure if no profile exists yet
            return NextResponse.json({ id, availability: [] }, { status: 200 });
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

        const profile = await DoctorProfile.findOneAndUpdate(
            { id },
            { ...updateData, updatedAt: Date.now() },
            { new: true, upsert: true }
        );
        return NextResponse.json(profile, { status: 200 });
    } catch (error) {
        console.error("PUT /api/doctor/profile Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
