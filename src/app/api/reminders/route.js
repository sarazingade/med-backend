import connectToDatabase from "@/lib/mongodb";
import Reminder from "@/models/Reminder";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
    try {
        await connectToDatabase();
        const patientId = req.nextUrl.searchParams.get("patientId");
        if (!patientId) return NextResponse.json({ error: "PatientId required" }, { status: 400 });

        const reminders = await Reminder.find({ patientId }).sort({ time: 1 });
        return NextResponse.json(reminders, { status: 200 });
    } catch (error) {
        console.error("GET /api/reminders Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function POST(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const reminder = await Reminder.create(body);
        return NextResponse.json(reminder, { status: 201 });
    } catch (error) {
        console.error("POST /api/reminders Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function PUT(req) {
    try {
        await connectToDatabase();
        const body = await req.json();
        const { id, status, time } = body;
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        const updated = await Reminder.findByIdAndUpdate(id, { status, time }, { new: true });
        return NextResponse.json(updated, { status: 200 });
    } catch (error) {
        console.error("PUT /api/reminders Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(req) {
    try {
        await connectToDatabase();
        const id = req.nextUrl.searchParams.get("id");
        if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

        await Reminder.findByIdAndDelete(id);
        return NextResponse.json({ message: "Reminder deleted" }, { status: 200 });
    } catch (error) {
        console.error("DELETE /api/reminders Error:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
