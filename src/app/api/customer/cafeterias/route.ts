import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Cafeteria from "@/models/Cafeteria";

export async function GET() {
  try {
    await dbConnect();
    
    const cafeterias = await Cafeteria.find({}).sort({ name: 1 });
    
    return NextResponse.json({ cafeterias });
  } catch (error) {
    console.error("Error fetching cafeterias:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
