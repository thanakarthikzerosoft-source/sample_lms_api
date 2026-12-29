import { connection, NextResponse } from "next/server";
import { prisma } from "@/server/db";

/**
 * Lightweight API -> database connectivity check.
 * GET /api/health
 */
export async function GET() {
  // Ensure this handler runs per request instead of being prerendered at build time.
  await connection();

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json({ status: "error", database: "unreachable" }, { status: 503 });
  }
}
