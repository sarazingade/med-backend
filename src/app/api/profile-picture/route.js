import connectToDatabase from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

// GET profile picture by user id or email
export async function GET(req) {
  try {
    await connectToDatabase();
    const id = req.nextUrl.searchParams.get("id");
    const email = req.nextUrl.searchParams.get("email");

    if (!id && !email) {
      return NextResponse.json({ profilePic: "" }, { status: 200 });
    }

    let user = null;
    if (id) {
      try {
        user = await Patient.findById(id).select("profilePic name");
        if (!user) user = await Doctor.findById(id).select("profilePic name");
      } catch (idError) {
        // Invalid ObjectId format — try as string query
        user = await Patient.findOne({ patientId: id }).select("profilePic name");
      }
    } else if (email) {
      user = await Patient.findOne({ email }).select("profilePic name");
      if (!user) user = await Doctor.findOne({ email }).select("profilePic name");
    }

    return NextResponse.json({ profilePic: user?.profilePic || "" }, { status: 200 });
  } catch (error) {
    console.error("GET /api/profile-picture Error:", error);
    return NextResponse.json({ profilePic: "" }, { status: 200 });
  }
}

// POST/Update profile picture (base64)
export async function POST(req) {
  try {
    await connectToDatabase();

    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }

    const { id, email, role, profilePic } = body;

    if (!id && !email) {
      return NextResponse.json({ error: "ID or email required" }, { status: 400 });
    }

    if (!profilePic) {
      return NextResponse.json({ error: "profilePic (base64) required" }, { status: 400 });
    }

    // Limit size to ~5MB base64
    if (profilePic.length > 7_000_000) {
      return NextResponse.json({ error: "Image too large (max 5MB)" }, { status: 413 });
    }

    let user;
    if (role === "doctor") {
      user = id
        ? await Doctor.findByIdAndUpdate(id, { profilePic }, { new: true }).select("-password")
        : await Doctor.findOneAndUpdate({ email }, { profilePic }, { new: true }).select("-password");
    } else {
      user = id
        ? await Patient.findByIdAndUpdate(id, { profilePic }, { new: true }).select("-password")
        : await Patient.findOneAndUpdate({ email }, { profilePic }, { new: true }).select("-password");
    }

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ profilePic: user.profilePic, message: "Profile picture updated" }, { status: 200 });
  } catch (error) {
    console.error("POST /api/profile-picture Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

// DELETE profile picture
export async function DELETE(req) {
  try {
    await connectToDatabase();
    const id = req.nextUrl.searchParams.get("id");
    const role = req.nextUrl.searchParams.get("role");

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    const Model = role === "doctor" ? Doctor : Patient;
    await Model.findByIdAndUpdate(id, { profilePic: "" });

    return NextResponse.json({ message: "Profile picture removed" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/profile-picture Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
