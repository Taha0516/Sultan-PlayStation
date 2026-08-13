import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Cafeteria from "@/models/Cafeteria";

export async function GET() {
  try {
    await dbConnect();
    
    // Get the first (and only) cafeteria
    let cafeteria = await Cafeteria.findOne();
    
    if (!cafeteria) {
      // Create a default cafeteria if none exists
      cafeteria = await Cafeteria.create({
        name: "Sultan PlayStation",
        isActive: true,
        timeSlots: ["9:00 AM - 9:00 PM"]
      });
    }

    // Fetch menu items for this cafeteria
    const menuItems = await MenuItem.find({ 
      cafeteriaId: cafeteria._id, 
      isAvailable: true 
    });

    return NextResponse.json({ cafeteria, menuItems });
  } catch (error) {
    console.error("Error in menu API:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
