import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";

// Migration endpoint to add default passwords to existing users
// This should be run once and then removed
export async function GET() {
  try {
    await dbConnect();
    
    // Find all users without passwords
    const usersWithoutPassword = await User.find({ password: { $exists: false } });
    
    if (usersWithoutPassword.length === 0) {
      return NextResponse.json({ 
        message: "No users without passwords found. Migration not needed." 
      }, { status: 200 });
    }
    
    // Add default password "password123" to each user
    const defaultPassword = await bcrypt.hash("password123", 10);
    
    let updatedCount = 0;
    for (const user of usersWithoutPassword) {
      user.password = defaultPassword;
      await user.save();
      updatedCount++;
    }
    
    return NextResponse.json({ 
      message: `Successfully migrated ${updatedCount} users with default password 'password123'. Please ask users to change their passwords.` 
    }, { status: 200 });
  } catch (error: any) {
    console.error("Error in password migration:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
