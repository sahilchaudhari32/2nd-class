export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { hashSync } from "bcrypt";
import { db } from "@/lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, password, passwordHash, college, city, role } = body;

    const rawPassword = password || passwordHash;
    if (!name || !email || !rawPassword) {
      return NextResponse.json(
        { error: "Name, email, and password are required" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password if not already a bcrypt hash
    const finalHash = rawPassword.startsWith("$2") ? rawPassword : hashSync(rawPassword, 10);

    // Create user
    const userId = db.createUser(
      name,
      email,
      finalHash,
      college ? 1 : null,
      city || "Campus City",
      role || "STUDENT"
    );

    return NextResponse.json(
      { 
        success: true, 
        userId,
        message: "Account created successfully" 
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
