import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Order from "@/models/Order";
import Cafeteria from "@/models/Cafeteria";

export async function POST(req: Request) {
  try {
    await dbConnect();
    
    const body = await req.json();
    const { customerName, tableNumber, items, totalAmount } = body;

    // Get the cafeteria
    const cafeteria = await Cafeteria.findOne();
    if (!cafeteria) {
      return NextResponse.json({ error: "Cafeteria not found" }, { status: 404 });
    }

    // Create order
    const order = await Order.create({
      customerName,
      tableNumber,
      items,
      totalAmount,
      cafeteriaId: cafeteria._id,
      status: "pending"
    });

    return NextResponse.json({ order, success: true });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
