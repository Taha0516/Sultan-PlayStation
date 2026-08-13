import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import User from "@/models/User";
import { login } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const { email, password, loginPanel } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Find the user by email
    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Check if user has a password (migrate existing users if needed)
    if (!user.password) {
      return NextResponse.json({ error: "Please use OTP login to set up your account first" }, { status: 400 });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Role-based access control
    if (loginPanel === "superadmin") {
      // Only the configured SUPERADMIN_EMAIL may log in here
      const superadminEmail = process.env.SUPERADMIN_EMAIL?.toLowerCase();
      if (email.toLowerCase() !== superadminEmail) {
        return NextResponse.json({ error: "Access Denied: This link is reserved for the primary platform administrator." }, { status: 403 });
      }
      
      if (user.role !== "superadmin") {
        user.role = "superadmin";
        await user.save();
      }
    } else if (loginPanel === "admin") {
      // Strict Check: ONLY allow existing users with the 'admin' role
      if (user.role !== "admin") {
        return NextResponse.json({ 
          error: "Access Denied: This account does not have cafeteria management privileges." 
        }, { status: 403 });
      }
    } else if (loginPanel === "customer") {
      // Customer Panel: Reject if they are actually an admin or superadmin
      if (user.role !== "customer") {
        return NextResponse.json({ 
          error: `This account is registered as ${user.role}. Please use the ${user.role} dashboard to sign in.` 
        }, { status: 403 });
      }
    }

    // Create session cookie
    await login(user);

    return NextResponse.json({ 
      message: "Login successful", 
      user: user.toObject()
    }, { status: 200 });
  } catch (error: any) {
    console.error("Error in login API:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
