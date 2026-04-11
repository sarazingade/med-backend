import connectToDatabase from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { name, email, phone, password, role } = body;

    if (!name || (!email && !phone) || !password) {
      return NextResponse.json(
        { message: "Please provide all required fields" },
        { status: 400 }
      );
    }

    const targetRole = role === "doctor" ? "doctor" : "patient";
    const Model = targetRole === "doctor" ? Doctor : Patient;

    // Check if user already exists in the specific collection
    const existingUser = await Model.findOne({
      $or: [
        { email: email ? email.toLowerCase() : null },
        { phone: phone || null }
      ].filter(condition => Object.values(condition)[0] !== null)
    });

    if (existingUser) {
      return NextResponse.json(
        { message: `A ${targetRole} with this email or phone already exists` },
        { status: 409 }
      );
    }

    let newUser;
    if (targetRole === "patient") {
      // Generate a unique patientId for patients
      let patientId = `PT-${Math.floor(100000 + Math.random() * 900000)}`;
      while (await Patient.findOne({ patientId })) {
        patientId = `PT-${Math.floor(100000 + Math.random() * 900000)}`;
      }

      newUser = new Patient({
        name,
        email: email ? email.toLowerCase() : undefined,
        phone,
        password, // Using plain text to match existing demo logic
        role: "patient",
        patientId
      });
    } else {
      newUser = new Doctor({
        name,
        email: email ? email.toLowerCase() : undefined,
        phone,
        password,
        role: "doctor"
      });
    }

    await newUser.save();

    return NextResponse.json(
      { 
        message: `${targetRole.charAt(0).toUpperCase() + targetRole.slice(1)} created successfully in separate collection`, 
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          ...(newUser.patientId && { patientId: newUser.patientId })
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { message: error.message || "Internal server error" }, 
      { 
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );
  }
}

export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}
