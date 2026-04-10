import connectToDatabase from "@/lib/mongodb";
import Baby from "@/models/Baby";
import { NextResponse } from "next/server";

export const dynamic = 'force-dynamic'; // Ensures this API route is not statically cached

export async function GET(req) {
  try {
    await connectToDatabase();

    // Use Next.js built-in nextUrl to safely extract query parameters
    const userId = req.nextUrl.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID required" }, { status: 400 });
    }

    const babies = await Baby.find({ userId }).sort({ createdAt: -1 });
    return NextResponse.json(babies, { status: 200 });
  } catch (error) {
    console.error("GET /api/baby Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectToDatabase();

    let data;
    try {
      data = await req.json();
    } catch (parseError) {
      return NextResponse.json({ error: "Invalid or missing JSON payload" }, { status: 400 });
    }

    if (!data.userId || !data.name) {
      return NextResponse.json({ error: "User ID and Name are required" }, { status: 400 });
    }

    const newBaby = await Baby.create(data);
    return NextResponse.json(newBaby, { status: 201 });
  } catch (error) {
    console.error("POST /api/baby Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
