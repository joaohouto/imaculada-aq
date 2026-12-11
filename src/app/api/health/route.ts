import { NextResponse } from "next/server";
import { connectDb, isDbConnected } from "@/server/db/connect";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  if (!isDbConnected() && !process.env.MONGODB_URI) {
    return NextResponse.json({ status: "ok", db: "not_configured" });
  }

  try {
    if (!isDbConnected()) {
      await connectDb();
    }
    return NextResponse.json({ status: "ok", db: "connected" });
  } catch {
    return NextResponse.json(
      { status: "error", db: "unavailable" },
      { status: 503 },
    );
  }
}
