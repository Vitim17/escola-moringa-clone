import { supabase } from "@/integrations/supabase/client";
import * as tus from "tus-js-client";

export interface UploadResult {
  url: string;
  path: string;
  error?: string;
}

export type StorageBucket =
  | "course-thumbnails"
  | "lesson-videos"
  | "lesson-materials"
  | "avatars"
  | "community";

type LegacyBucket = "videos" | "ebooks" | "covers" | "comunidade";
type AnyBucket = StorageBucket | LegacyBucket;

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const PROJECT_ID = SUPABASE_URL.replace("https://", "").split(".")[0];
const TUS_ENDPOINT = `https://${PROJECT_ID}.storage.supabase.co/storage/v1/upload/resumable`;
const CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB - required by Supabase
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 1024 * 1024 * 1024;
const MAX_PDF_BYTES = 25 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const ALLOWED_VIDEO_TYPES = new Set(["video/mp4", "video/webm", "video/quicktime"]);
const ALLOWED_DOC_TYPES = new Set(["application/pdf"]);

/**
 * Upload via TUS (resumable) — for large files (videos, ebooks).
 * Falls back to standard upload for small files (< 5 MB).
 */
export async function uploadFile(
  file: File,
  bucket: AnyBucket,
  path?: string,
  onProgress?: (pct: number) => void
): Promise<UploadResult> {
  try {
    const normalizedBucket = normalizeBucket(bucket);
    const validationError = validateFileForBucket(file, normalizedBucket);
    if (validationError) return { url: "", path: "", error: validationError };

    const fileExt = file.name.split(".").pop();
    const safeName = sanitizeFileName(file.name, fileExt);
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id ?? "anonymous";
    const fileName =
      sanitizePath(path) ||
      `${userId}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}-${safeName}`;

    const useResumable = file.size > 5 * 1024 * 1024;

    if (useResumable) {
      return await uploadResumable(file, normalizedBucket, fileName, onProgress);
    }

    const { data, error } = await supabase.storage
      .from(normalizedBucket)
      .upload(fileName, file, { cacheControl: "3600", upsert: false });

    if (error) return { url: "", path: "", error: error.message };

    const url = getPublicOrSignedUrl(normalizedBucket, data.path);
    return { url: await url, path: data.path };
  } catch (error) {
    return {
      url: "",
      path: "",
      error: error instanceof Error ? error.message : "Erro desconhecido no upload",
    };
  }
}

async function uploadResumable(
  file: File,
  bucket: StorageBucket,
  fileName: string,
  onProgress?: (pct: number) => void
): Promise<UploadResult> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;

  if (!token) {
    return { url: "", path: "", error: "Sessão expirada. Faça login novamente." };
  }

  return new Promise((resolve) => {
    const upload = new tus.Upload(file, {
      endpoint: TUS_ENDPOINT,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${token}`,
        "x-upsert": "true",
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      metadata: {
        bucketName: bucket,
        objectName: fileName,
        contentType: file.type || "application/octet-stream",
        cacheControl: "3600",
      },
      chunkSize: CHUNK_SIZE,
      onError(error) {
        resolve({
          url: "",
          path: "",
          error: error.message || "Falha no upload resumable",
        });
      },
      onProgress(bytesUploaded, bytesTotal) {
        const pct = Math.round((bytesUploaded / bytesTotal) * 100);
        onProgress?.(pct);
      },
      async onSuccess() {
        try {
          const url = await getPublicOrSignedUrl(bucket as any, fileName);
          resolve({ url, path: fileName });
        } catch {
          resolve({ url: "", path: fileName, error: "Upload OK, mas falha ao obter URL." });
        }
      },
    });

    upload.findPreviousUploads().then((prev) => {
      if (prev.length) upload.resumeFromPreviousUpload(prev[0]);
      upload.start();
    });
  });
}

async function getPublicOrSignedUrl(
  bucket: StorageBucket,
  filePath: string
): Promise<string> {
  if (bucket === "course-thumbnails" || bucket === "community" || bucket === "avatars") {
    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  }
  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, 31536000);
  return data?.signedUrl || "";
}

export async function deleteFile(
  bucket: AnyBucket,
  path: string
): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(normalizeBucket(bucket)).remove([path]);
    return !error;
  } catch (error) {
    console.error("Error deleting file:", error);
    return false;
  }
}

export async function getSignedUrl(
  bucket: Extract<StorageBucket, "lesson-videos" | "lesson-materials">,
  path: string,
  expiresIn = 3600
): Promise<string | null> {
  try {
    const { data, error } = await supabase.storage
      .from(bucket)
      .createSignedUrl(path, expiresIn);
    if (error) {
      console.error("Error creating signed URL:", error);
      return null;
    }
    return data?.signedUrl || null;
  } catch (error) {
    console.error("Error getting signed URL:", error);
    return null;
  }
}

const THUMB_SIGNED_TTL = 60 * 60 * 12; // 12h — cards/listagens renovam ao recarregar

export async function resolveMediaUrl(
  bucket: StorageBucket,
  directUrl: string | null | undefined,
  storagePath: string | null | undefined
): Promise<string | null> {
  if (directUrl && String(directUrl).trim()) return directUrl;
  if (!storagePath) return null;

  // Thumbnails / avatars / comunidade: bucket pode ser público ou privado — tenta signed primeiro
  if (bucket === "course-thumbnails" || bucket === "avatars" || bucket === "community") {
    const signed = await supabase.storage.from(bucket).createSignedUrl(storagePath, THUMB_SIGNED_TTL);
    if (!signed.error && signed.data?.signedUrl) return signed.data.signedUrl;
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return data.publicUrl || null;
  }

  const { data } = await supabase.storage.from(bucket).createSignedUrl(storagePath, 3600);
  return data?.signedUrl || null;
}

function normalizeBucket(bucket: AnyBucket): StorageBucket {
  switch (bucket) {
    case "videos":
      return "lesson-videos";
    case "ebooks":
      return "lesson-materials";
    case "covers":
      return "course-thumbnails";
    case "comunidade":
      return "community";
    default:
      return bucket;
  }
}

function sanitizePath(path?: string): string | undefined {
  if (!path) return undefined;
  return path
    .replace(/\\/g, "/")
    .split("/")
    .map((segment) => segment.replace(/[^a-zA-Z0-9._-]/g, "-"))
    .filter(Boolean)
    .join("/");
}

function sanitizeFileName(name: string, fallbackExt?: string): string {
  const base = name
    .toLowerCase()
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "") || "file";
  const ext = (fallbackExt || "bin").toLowerCase().replace(/[^a-z0-9]/g, "") || "bin";
  return `${base}.${ext}`;
}

function validateFileForBucket(file: File, bucket: StorageBucket): string | null {
  if (bucket === "course-thumbnails" || bucket === "avatars" || bucket === "community") {
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      return "Tipo inválido. Use JPG, PNG ou WEBP.";
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return "Imagem excede 5MB.";
    }
    return null;
  }

  if (bucket === "lesson-videos") {
    if (!ALLOWED_VIDEO_TYPES.has(file.type)) {
      return "Tipo de vídeo inválido. Use MP4, WEBM ou MOV.";
    }
    if (file.size > MAX_VIDEO_BYTES) {
      return "Vídeo excede 1GB.";
    }
    return null;
  }

  if (bucket === "lesson-materials") {
    if (!ALLOWED_DOC_TYPES.has(file.type)) {
      return "Tipo inválido. Use apenas PDF.";
    }
    if (file.size > MAX_PDF_BYTES) {
      return "PDF excede 25MB.";
    }
    return null;
  }

  return "Bucket de upload inválido.";
}
