import connectToDatabase from "@/lib/mongodb";
import Staff from "@/models/Staff";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const doctorId = req.nextUrl.searchParams.get("doctorId");
        if (!doctorId) return NextResponse.json({ error: "DoctorId required" }, { status: 400 });

        const staff = await Staff.find({ doctorId }).sort({ createdAt: -1 });
        return NextResponse.json(staff, { status: 200 });
    } catch (error) {
        console.error("GET /api/doctor/staff Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        if (!body.doctorId) return NextResponse.json({ error: "DoctorId required" }, { status: 400 });

        const staffMember = await Staff.create(body);
        return NextResponse.json(staffMember, { status: 201 });
    } catch (error) {
        console.error("POST /api/doctor/staff Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, ...updateData } = body;
        if (!id) return NextResponse.json({ error: "Staff ID required" }, { status: 400 });

        const updated = await Staff.findByIdAndUpdate(id, updateData, { new: true });
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/doctor/staff Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "Staff ID required" }, { status: 400 });

        await Staff.findByIdAndDelete(id);
        return NextResponse.json({ message: "Staff removed" }, { status: 200 });
    } catch (error) {
        console.error("DELETE /api/doctor/staff Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
