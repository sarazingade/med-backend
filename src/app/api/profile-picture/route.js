import connectToDatabase from "@/lib/mongodb";
import Patient from "@/models/Patient";
import Doctor from "@/models/Doctor";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic';

async function findUserAcrossCollections(query) {
    let user = await Patient.findOne(query);
    if (!user) {
        user = await Doctor.findOne(query);
    }
    return user;
}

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
        // Try as ObjectId first
        try {
            user = await Patient.findById(id).select("profilePic");
            if (!user) user = await Doctor.findById(id).select("profilePic");
        } catch {
            // Try as patientId string
            user = await Patient.findOne({ patientId: id }).select("profilePic");
        }
    } else if (email) {
      user = await findUserAcrossCollections({ email });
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
    const { id, email, profilePic, role } = await req.json();

    if (!id && !email) {
      return NextResponse.json({ error: "ID or email required" }, { status: 400 });
    }

    if (!profilePic) {
      return NextResponse.json({ error: "profilePic (base64) required" }, { status: 400 });
    }

    let user;
    const Model = role === "doctor" ? Doctor : Patient;
    
    if (id) {
        user = await Model.findByIdAndUpdate(id, { profilePic }, { new: true });
        if (!user && !role) { // Try other model if role not provided
            const OtherModel = role === "doctor" ? Patient : Doctor;
            user = await OtherModel.findByIdAndUpdate(id, { profilePic }, { new: true });
        }
    } else {
        user = await Model.findOneAndUpdate({ email }, { profilePic }, { new: true });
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

    if (!id) return NextResponse.json({ error: "ID required" }, { status: 400 });

    const Model = role === "doctor" ? Doctor : Patient;
    await Model.findByIdAndUpdate(id, { profilePic: "" });
    if (!role) await (role === "doctor" ? Patient : Doctor).findByIdAndUpdate(id, { profilePic: "" });

    return NextResponse.json({ message: "Profile picture removed" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/profile-picture Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}


