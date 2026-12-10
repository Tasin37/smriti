const BLOB_REFERENCE_PREFIX = "blob1_";

export function encodeCardBlobReference(blobUrl) {
  const bytes = new TextEncoder().encode(blobUrl);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `${BLOB_REFERENCE_PREFIX}${btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")}`;
}

export function isCardBlobReference(reference) {
  return typeof reference === "string" && reference.startsWith(BLOB_REFERENCE_PREFIX);
}

export function decodeCardBlobReference(reference) {
  if (!isCardBlobReference(reference)) return null;

  try {
    const encoded = reference.slice(BLOB_REFERENCE_PREFIX.length);
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }

    const blobUrl = new URL(new TextDecoder().decode(bytes));
    if (
      blobUrl.protocol !== "https:" ||
      !blobUrl.hostname.endsWith(".public.blob.vercel-storage.com") ||
      !blobUrl.pathname.startsWith("/smriti-cards/")
    ) {
      return null;
    }

    return blobUrl.href;
  } catch {
    return null;
  }
}
