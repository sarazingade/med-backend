import connectToDatabase from "@/lib/mongodb";
import User from "@/models/User";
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
        user = await User.findById(id).select("profilePic name");
      } catch (idError) {
        // Invalid ObjectId format — try as string query for patientId
        user = await User.findOne({ patientId: id }).select("profilePic name");
      }
    } else if (email) {
      user = await User.findOne({ email }).select("profilePic name");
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

    const { id, email, profilePic } = body;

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
    if (id) {
       user = await User.findByIdAndUpdate(id, { profilePic }, { new: true }).select("-password");
    } else {
       user = await User.findOneAndUpdate({ email }, { profilePic }, { new: true }).select("-password");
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

    if (!id) {
      return NextResponse.json({ error: "ID required" }, { status: 400 });
    }

    await User.findByIdAndUpdate(id, { profilePic: "" });

    return NextResponse.json({ message: "Profile picture removed" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/profile-picture Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

