import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import MenuItem from "@/models/MenuItem";
import Cafeteria from "@/models/Cafeteria";
import { getSession } from "@/lib/auth";

// Helper to get the single cafeteria ID
async function getCafeteriaId() {
  await dbConnect();
  const cafeteria = await Cafeteria.findOne();
  if (!cafeteria) {
    // Create default cafeteria if none exists
    const newCafeteria = await Cafeteria.create({
      name: "My Cafeteria",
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
    const menuItems = await MenuItem.find({ cafeteriaId });
    return NextResponse.json(menuItems);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch menu items" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeteriaId = await getCafeteriaId();
    await dbConnect();
    const { name, description, price, category, imageUrl, isAvailable } = await req.json();

    if (!name || !price || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const menuItem = await MenuItem.create({
      cafeteriaId,
      name,
      description,
      price,
      category,
      imageUrl,
      isAvailable,
    });

    return NextResponse.json(menuItem, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create menu item" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeteriaId = await getCafeteriaId();
    await dbConnect();
    const { id, ...updateData } = await req.json();

    const updatedItem = await MenuItem.findOneAndUpdate(
      { _id: id, cafeteriaId },
      updateData,
      { new: true }
    );

    if (!updatedItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json(updatedItem);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update menu item" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const session = await getSession();
  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const cafeteriaId = await getCafeteriaId();
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    const deletedItem = await MenuItem.findOneAndDelete({ _id: id, cafeteriaId });

    if (!deletedItem) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Menu item deleted successfully" });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete menu item" }, { status: 500 });
  }
}
