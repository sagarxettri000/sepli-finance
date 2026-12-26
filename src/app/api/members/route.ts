import { NextRequest, NextResponse } from "next/server";
import { getMembers } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const members = await getMembers();
    return NextResponse.json({ data: members, total: members.length });
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch members." },
      { status: 500 }
    );
  }
}