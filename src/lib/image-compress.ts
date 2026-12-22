const SKIP_MIME = new Set(["image/svg+xml", "image/gif"]);
const MAX_DIMENSION = 1200;
const SKIP_IF_UNDER_BYTES = 150 * 1024; // 150 Ko

/**
 * Redimensionne et compresse automatiquement une image côté navigateur
 * avant son envoi vers le serveur / Supabase Storage (JPEG léger, compatible aperçus sociaux).
 */
export async function optimizeImageBeforeUpload(file: File): Promise<File> {
  if (typeof window === "undefined") return file;
  if (!file.type.startsWith("image/") || SKIP_MIME.has(file.type)) {
    return file;
  }

  try {
    const imgUrl = URL.createObjectURL(file);
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image illisible"));
      el.src = imgUrl;
    });

    const width = img.naturalWidth || img.width;
    const height = img.naturalHeight || img.height;

    const needsResize = width > MAX_DIMENSION || height > MAX_DIMENSION;
    if (!needsResize && file.size <= SKIP_IF_UNDER_BYTES && file.type === "image/jpeg") {
      URL.revokeObjectURL(imgUrl);
      return file;
    }

    let targetW = width;
    let targetH = height;
    if (needsResize) {
      const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      targetW = Math.max(1, Math.round(width * ratio));
      targetH = Math.max(1, Math.round(height * ratio));
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      URL.revokeObjectURL(imgUrl);
      return file;
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    // Fond blanc pour éviter les zones noires si la source est un PNG transparent
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.drawImage(img, 0, 0, targetW, targetH);
    URL.revokeObjectURL(imgUrl);

    const outputMime = "image/jpeg";
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, outputMime, 0.82)
    );

    if (!blob || (blob.size >= file.size && !needsResize && file.type === outputMime)) {
      return file;
    }

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "media";
    return new File([blob], `${baseName}.jpg`, {
      type: outputMime,
      lastModified: Date.now(),
    });
  } catch {
    return file;
  }
}
