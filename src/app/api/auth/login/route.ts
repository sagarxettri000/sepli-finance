import { NextRequest, NextResponse } from "next/server";
import { verifyPassword, createUser, getUserByEmail } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, action } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 }
      );
    }

    // Create user if first time (development only)
    // In production, users are created through admin panel
    if (action === "create-admin") {
      const existing = getUserByEmail(email);
      if (!existing) {
        const user = createUser(email, "System Administrator", password, "admin");
        return NextResponse.json({
          success: true,
          user,
          token: `demo-token-${Date.now()}`,
        });
      }
      return NextResponse.json(
        { error: "Admin user already exists." },
        { status: 409 }
      );
    }

    // Login
    if (!password) {
      return NextResponse.json(
        { error: "Password is required." },
        { status: 400 }
      );
    }

    // Verify password
    const user = verifyPassword(email, password);
    if (user) {
      // Get token (in production, this would be a JWT)
      const token = `session-${Date.now()}-${user.id}`;
      return NextResponse.json({
        success: true,
        user,
        token,
      });
    }

    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}