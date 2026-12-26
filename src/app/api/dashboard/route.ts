import { NextRequest, NextResponse } from "next/server";
import { getDashboardMetrics } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const metrics = await getDashboardMetrics();
    return NextResponse.json(metrics);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch dashboard data." },
      { status: 500 }
    );
  }
}