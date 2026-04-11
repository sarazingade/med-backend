import connectToDatabase from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    await connectToDatabase();
    const body = await req.json();
    const { identifier, password } = body;

    if (!identifier || !password) {
      return NextResponse.json(
        { message: "Please provide identifier and password" },
        { status: 400 }
      );
    }

    const trimmedIdentifier = identifier.trim().toLowerCase();
    const upperIdentifier = identifier.trim().toUpperCase();

    // Check Patients collection first
    let user = await Patient.findOne({
      $or: [
        { email: trimmedIdentifier },
        { phone: trimmedIdentifier },
        { patientId: upperIdentifier }
      ]
    });

    // If not found in Patients, check Doctors collection
    if (!user) {
      user = await Doctor.findOne({
        $or: [
          { email: trimmedIdentifier },
          { phone: trimmedIdentifier }
        ]
      });
    }

    if (!user) {
      return NextResponse.json(
        { message: "No account found with this Email, Mobile Number, or Patient ID." },
        { status: 404 }
      );
    }


    if (user.password !== password) {
      return NextResponse.json(
        { message: "Invalid password." },
        { status: 401 }
      );
    }

    // Login Success
    return NextResponse.json(
      { 
        message: "Login successful", 
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          patientId: user.patientId,
          profilePic: user.profilePic || ""
        }
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Login Error:", error);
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

