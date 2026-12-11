import { put } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";
export const runtime = "nodejs";
const allowed = new Set(["grass", "stone", "wood", "glass"]);
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) return NextResponse.json({ error: "Vercel Blob is not configured. Add BLOB_READ_WRITE_TOKEN." }, { status: 503 });
  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Choose a .mcraft file first." }, { status: 400 });
    if (!file.name.toLowerCase().endsWith(".mcraft")) return NextResponse.json({ error: "Only .mcraft files are accepted." }, { status: 400 });
    if (file.size > 2_000_000) return NextResponse.json({ error: "File is too large (maximum 2 MB)." }, { status: 413 });
    const data: unknown = JSON.parse(await file.text());
    if (!data || typeof data !== "object") throw new Error("Invalid world file.");
    const world = data as { format?: string; version?: number; blockSize?: number; name?: string; blocks?: unknown[] };
    if (world.format !== "mcraft-world" || world.version !== 1 || world.blockSize !== 1 || !Array.isArray(world.blocks)) throw new Error("Unsupported MCRAFT file format.");
    if (world.blocks.length < 1 || world.blocks.length > 12000) throw new Error("World must contain between 1 and 12,000 cubes.");
    const occupied = new Set<string>();
    for (const item of world.blocks) {
      if (!item || typeof item !== "object") throw new Error("Invalid cube entry.");
      const block = item as { type?: unknown; x?: unknown; y?: unknown; z?: unknown };
      if (typeof block.type !== "string" || !allowed.has(block.type) || ![block.x, block.y, block.z].every((v) => typeof v === "number" && Number.isSafeInteger(v))) throw new Error("Invalid cube type or coordinates.");
      const key = `${block.x},${block.y},${block.z}`;
      if (occupied.has(key)) throw new Error("The world contains overlapping cubes.");
      occupied.add(key);
    }
    const clean = {
      format: "mcraft-world", version: 1, blockSize: 1,
      name: typeof world.name === "string" && world.name.trim() ? world.name.trim().slice(0, 60) : "MCRAFT World",
      blocks: world.blocks
    };
    const blob = await put("myearth/world.mcraft", JSON.stringify(clean), {
      access: "public", addRandomSuffix: false, allowOverwrite: true,
      contentType: "application/json", cacheControlMaxAge: 60
    });
    return NextResponse.json({ ok: true, name: clean.name, cubes: clean.blocks.length, url: blob.url });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Upload failed." }, { status: 400 });
  }
}