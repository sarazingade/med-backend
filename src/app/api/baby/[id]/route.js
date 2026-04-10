import connectToDatabase from "@/lib/mongodb";
import Baby from "@/models/Baby";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function PUT(req, { params }) {
  try {
    await connectToDatabase();

    const { id } = await params;

    const data = await req.json();

    const updatedBaby = await Baby.findByIdAndUpdate(
      id,
      { $set: data },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updatedBaby) {
      return NextResponse.json({ error: "Baby profile not found" }, { status: 404 });
    }

    return NextResponse.json(updatedBaby, { status: 200 });
  } catch (error) {
    console.error("PUT /api/baby/[id] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await connectToDatabase();
    const { id } = await params;

    const deletedBaby = await Baby.findByIdAndDelete(id);

    if (!deletedBaby) {
      return NextResponse.json({ error: "Baby profile not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/baby/[id] Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}