import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getSiteUrl } from "@/lib/site-url";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const PUBLIC_CACHE_HEADER =
  "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";

function isSvgUrl(raw: string): boolean {
  const clean = raw.split(/[?#]/)[0].toLowerCase();
  return clean.endsWith(".svg");
}

function isAllowedHost(target: URL): boolean {
  if (target.protocol !== "https:" && target.protocol !== "http:") {
    return false;
  }

  const host = target.hostname.toLowerCase();

  try {
    const siteHost = new URL(getSiteUrl()).hostname.toLowerCase();
    if (host === siteHost) return true;
  } catch {
    // Ignore invalid SITE_URL during fallback check
  }

  const rawSupabaseUrl = process.env.SUPABASE_URL?.trim();
  if (rawSupabaseUrl) {
    try {
      const supabaseHost = new URL(rawSupabaseUrl).hostname.toLowerCase();
      if (host === supabaseHost) return true;
    } catch {
      // Ignore invalid SUPABASE_URL
    }
  }

  return host.endsWith(".supabase.co");
}

async function serveFallbackImage() {
  const fallbackPath = path.join(process.cwd(), "public", "og-landry-net.jpg");
  const buffer = await readFile(fallbackPath);
  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(buffer.byteLength),
      "Cache-Control": PUBLIC_CACHE_HEADER,
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(request: NextRequest) {
  const src = request.nextUrl.searchParams.get("src")?.trim() || "";

  if (!src || isSvgUrl(src)) {
    return serveFallbackImage();
  }

  let targetUrl: URL;
  try {
    targetUrl = src.startsWith("/") ? new URL(src, getSiteUrl()) : new URL(src);
  } catch {
    return serveFallbackImage();
  }

  if (!isAllowedHost(targetUrl)) {
    return NextResponse.json({ error: "Host non autorisé" }, { status: 400 });
  }

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: "GET",
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 86400 },
    });

    if (!upstream.ok) {
      return serveFallbackImage();
    }

    const contentType = (upstream.headers.get("content-type") || "")
      .split(";")[0]
      .trim()
      .toLowerCase();

    if (!ALLOWED_IMAGE_TYPES.has(contentType)) {
      return serveFallbackImage();
    }

    const normalizedType = contentType === "image/jpg" ? "image/jpeg" : contentType;
    const arrayBuffer = await upstream.arrayBuffer();

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": normalizedType,
        "Content-Length": String(arrayBuffer.byteLength),
        "Cache-Control": PUBLIC_CACHE_HEADER,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return serveFallbackImage();
  }
}
