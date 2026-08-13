import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Cafeteria from "@/models/Cafeteria";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// Helper to get the single cafeteria ID
async function getCafeteriaId() {
  await dbConnect();
  const cafeteria = await Cafeteria.findOne();
  if (!cafeteria) {
    // Create default cafeteria if none exists
    const newCafeteria = await Cafeteria.create({
      name: "Sultan PlayStation",
      isActive: true,
      timeSlots: ["9:00 AM - 9:00 PM"]
    });
    return newCafeteria._id.toString();
  }
  return cafeteria._id.toString();
}

export async function GET() {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeteriaId = await getCafeteriaId();
    await dbConnect();
    const cafeteria = await Cafeteria.findById(cafeteriaId);
    
    if (!cafeteria) {
      return NextResponse.json({ error: "Cafeteria not found" }, { status: 404 });
    }

    return NextResponse.json(cafeteria);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch cafeteria" }, { status: 500 });
  }
}


export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeteriaId = await getCafeteriaId();
    await dbConnect();
    const body = await req.json();
    
    const cafeteria = await Cafeteria.findById(cafeteriaId);
    if (!cafeteria) {
      return NextResponse.json({ error: "Cafeteria not found" }, { status: 404 });
    }

    // Explicitly update fields if they are provided in the request
    const updates: any = {};
    if (typeof body.name === "string") updates.name = body.name;
    if (Array.isArray(body.timeSlots)) updates.timeSlots = body.timeSlots;
    if (typeof body.isActive === "boolean") updates.isActive = body.isActive;

    // Handle paymentQRUrl with special care for deletion
    if (body.paymentQRUrl === "") {
      await Cafeteria.updateOne({ _id: cafeteriaId }, { $unset: { paymentQRUrl: "" } });
    } else if (typeof body.paymentQRUrl === "string") {
      updates.paymentQRUrl = body.paymentQRUrl;
    }

    const updatedCafeteria = await Cafeteria.findByIdAndUpdate(
      cafeteriaId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedCafeteria) {
      return NextResponse.json({ error: "Cafeteria not found" }, { status: 404 });
    }

    return NextResponse.json(updatedCafeteria);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update cafeteria" }, { status: 500 });
  }
}
