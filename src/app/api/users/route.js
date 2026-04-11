import connectToDatabase from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    await connectToDatabase();
    
    // Allow querying by specific patientId
    const patientId = req.nextUrl.searchParams.get("patientId");
    
    if (patientId) {
      const user = await Patient.findOne({ patientId }, "-password");
      if (!user) {
        return NextResponse.json({ message: "Patient not found" }, { status: 404 });
      }
      return NextResponse.json(user, { status: 200 });
    }

    // Optional: Return all users (for general doctor view if needed)
    const role = req.nextUrl.searchParams.get("role");
    
    let doctors = [];
    let patients = [];

    if (!role || role === "doctor") {
      doctors = await Doctor.find({}, "-password");
    }
    if (!role || role === "patient") {
      patients = await Patient.find({}, "-password");
    }
    
    return NextResponse.json([...doctors, ...patients], { status: 200 });
  } catch (error) {
    console.error("GET /api/users Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req) {
  try {
    await connectToDatabase();
    const { id, password, role } = await req.json();
    
    if (!id || !password) {
      return NextResponse.json({ message: "ID and new password are required" }, { status: 400 });
    }

    const Model = role === "doctor" ? Doctor : Patient;
    const updatedUser = await Model.findByIdAndUpdate(id, { password }, { new: true });
    
    if (!updatedUser) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Password updated successfully" }, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/users Error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}

