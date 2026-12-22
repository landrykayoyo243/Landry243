import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";

function getSupabaseConfig() {
  const rawUrl = process.env.SUPABASE_URL?.trim() || "";
  const baseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET?.trim() || "media";

  return {
    enabled: Boolean(baseUrl && serviceKey),
    baseUrl,
    serviceKey,
    bucket,
  };
}

export function isSupabaseStorageEnabled(): boolean {
  return getSupabaseConfig().enabled;
}

/**
 * Crée automatiquement le bucket public dans Supabase Storage s'il n'existe pas encore.
 */
export async function ensurePublicBucket(): Promise<{
  ok: boolean;
  bucket: string;
  created?: boolean;
  error?: string;
}> {
  const { enabled, baseUrl, serviceKey, bucket } = getSupabaseConfig();
  if (!enabled) {
    return {
      ok: false,
      bucket,
      error: "SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquant.",
    };
  }

  const headers = {
    Authorization: `Bearer ${serviceKey}`,
    apikey: serviceKey,
    "Content-Type": "application/json",
  };

  const checkRes = await fetch(`${baseUrl}/storage/v1/bucket/${bucket}`, {
    method: "GET",
    headers,
  });

  if (checkRes.ok) {
    return { ok: true, bucket, created: false };
  }

  const createRes = await fetch(`${baseUrl}/storage/v1/bucket`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      id: bucket,
      name: bucket,
      public: true,
      file_size_limit: 5 * 1024 * 1024,
      allowed_mime_types: [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/svg+xml",
      ],
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => createRes.statusText);
    return { ok: false, bucket, error: errText };
  }

  return { ok: true, bucket, created: true };
}

export async function uploadMediaFile(params: {
  buffer: Buffer;
  filename: string;
  folder: string;
  mimeType: string;
}): Promise<{ url: string; storageProvider: "supabase" | "local" }> {
  const cfg = getSupabaseConfig();

  if (cfg.enabled) {
    await ensurePublicBucket();
    const objectPath = `${params.folder}/${params.filename}`;
    const uploadRes = await fetch(
      `${cfg.baseUrl}/storage/v1/object/${cfg.bucket}/${objectPath}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${cfg.serviceKey}`,
          apikey: cfg.serviceKey,
          "Content-Type": params.mimeType,
          "x-upsert": "true",
        },
        body: new Uint8Array(params.buffer),
      }
    );

    if (!uploadRes.ok) {
      const errText = await uploadRes.text().catch(() => uploadRes.statusText);
      throw new Error(`Supabase Storage upload failed: ${errText}`);
    }

    return {
      url: `${cfg.baseUrl}/storage/v1/object/public/${cfg.bucket}/${objectPath}`,
      storageProvider: "supabase",
    };
  }

  // Fallback local en développement
  const uploadDir = path.join(process.cwd(), "public", "uploads", params.folder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, params.filename), params.buffer);

  return {
    url: `/uploads/${params.folder}/${params.filename}`,
    storageProvider: "local",
  };
}

export async function deleteMediaFile(url: string): Promise<void> {
  const cfg = getSupabaseConfig();
  const publicPrefix = `${cfg.baseUrl}/storage/v1/object/public/${cfg.bucket}/`;

  if (cfg.enabled && url.startsWith(publicPrefix)) {
    const objectPath = url.slice(publicPrefix.length);
    await fetch(
      `${cfg.baseUrl}/storage/v1/object/${cfg.bucket}/${objectPath}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${cfg.serviceKey}`,
          apikey: cfg.serviceKey,
        },
      }
    ).catch(() => {});
    return;
  }

  if (url.startsWith("/uploads/")) {
    const absPath = path.join(process.cwd(), "public", url.replace(/^\//, ""));
    await unlink(absPath).catch(() => {});
  }
}
