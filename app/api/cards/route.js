import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";

export const runtime = "nodejs";

const MAX_CARD_BYTES = 4 * 1024 * 1024;

export async function POST(request) {
  const requestOrigin = new URL(request.url).origin;
  const originHeader = request.headers.get("origin");
  let origin;
  try {
    origin = originHeader ? new URL(originHeader).origin : "";
  } catch {
    origin = "";
  }
  if (!origin || origin !== requestOrigin) {
    return Response.json({ error: "Share requests must come from this site." }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > MAX_CARD_BYTES) {
    return Response.json(
      { error: "This card is too large to share. Reduce its uploaded media and try again." },
      { status: 413 }
    );
  }

  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > MAX_CARD_BYTES) {
    return Response.json(
      { error: "This card is too large to share. Reduce its uploaded media and try again." },
      { status: 413 }
    );
  }

  let config;
  try {
    config = JSON.parse(body);
  } catch {
    return Response.json({ error: "The card data is invalid." }, { status: 400 });
  }

  if (!config || typeof config !== "object" || Array.isArray(config)) {
    return Response.json({ error: "The card data is invalid." }, { status: 400 });
  }

  if (
    !process.env.BLOB_READ_WRITE_TOKEN &&
    !(process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)
  ) {
    return Response.json(
      { error: "Share storage is not configured. Connect a Vercel Blob store to this project." },
      { status: 503 }
    );
  }

  try {
    const blob = await put(`smriti-cards/${randomUUID()}.json`, body, {
      access: "public",
      addRandomSuffix: true,
      contentType: "application/json",
    });

    return Response.json({ blobUrl: blob.url });
  } catch (error) {
    console.error("Could not store the shareable card.", error);
    return Response.json(
      { error: "Could not store the card. Check the Vercel Blob connection and try again." },
      { status: 503 }
    );
  }
}
