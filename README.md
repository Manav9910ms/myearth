# MyEarth

A public, read-only 3D viewer for worlds exported from MCRAFT.

## Routes
- `/` — displays the currently published world.
- `/admin` — password-protected world upload and publishing.

## Stack
Next.js App Router, React Three Fiber, Three.js and private Vercel Blob storage.

## Required environment variables
Configure these in Vercel Project Settings → Environment Variables:

- `ADMIN_PASSWORD` — a strong private password for the admin page.
- `BLOB_READ_WRITE_TOKEN` — the read/write token for the connected private Vercel Blob store. Vercel adds this automatically when the store is connected to the project.

For local development, place both values in `.env.local`.

## Publish
1. Export a `.mcraft` file from MCRAFT.
2. Open `/admin`, sign in with `ADMIN_PASSWORD`.
3. Select the exported file and click **Upload & Publish World**.
4. The homepage loads the published world through the server-side API.

The world file is stored in a private Blob store. The raw Blob URL is not public; MyEarth's `/api/world` route reads it with the server-side token and intentionally returns the published world to homepage visitors as read-only data.

The upload endpoint validates MCRAFT v1 data and accepts at most 12,000 individual 1×1×1 cubes and 2 MB. Uploading replaces the currently published world.

## Development
```bash
npm install
npm run dev
npm run build
```
