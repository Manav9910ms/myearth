import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
export const runtime = "nodejs";
export async function GET() {
  return NextResponse.json({ authenticated: await isAdmin(), storageConfigured: Boolean(process.env.BLOB_READ_WRITE_TOKEN) });
}