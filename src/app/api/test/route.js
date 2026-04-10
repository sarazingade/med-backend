import connectToDatabase from "@/lib/mongodb";

export async function GET() {
  try {
    await connectToDatabase();
    return Response.json({ message: "MongoDB Connected Successfully 🚀" });
  } catch (error) {
    console.error("ERROR:", error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}