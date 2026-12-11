import { list } from "@vercel/blob";
import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ world: null, configured: false });
    const { blobs } = await list({ prefix: "myearth/world.mcraft", limit: 1 });
    if (!blobs.length) return NextResponse.json({ world: null, configured: true });
    const response = await fetch(blobs[0].url, { cache: "no-store" });
    if (!response.ok) throw new Error("Stored world could not be loaded.");
    const world = await response.json();
    return NextResponse.json({ world, configured: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load the published world." }, { status: 500 });
  }
}