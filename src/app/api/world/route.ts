import { get } from "@vercel/blob";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json({ world: null, configured: false }, { headers: { "Cache-Control": "no-store" } });
    }

    const blob = await get("myearth/world.mcraft", { access: "private" });
    if (!blob || blob.statusCode !== 200 || !blob.stream) {
      return NextResponse.json({ world: null, configured: true }, { headers: { "Cache-Control": "no-store" } });
    }

    const world: unknown = await new Response(blob.stream).json();
    return NextResponse.json(
      { world, configured: true },
      { headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } },
    );
  } catch {
    return NextResponse.json({ error: "Could not load the published world." }, { status: 500 });
  }
}
