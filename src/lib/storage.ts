import { supabase } from "@/integrations/supabase/client";
import * as tus from "tus-js-client";

export interface UploadResult {
  url: string;
  path: string;
  error?: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string;
const PROJECT_ID = SUPABASE_URL.replace("https://", "").split(".")[0];
const TUS_ENDPOINT = `https://${PROJECT_ID}.storage.supabase.co/storage/v1/upload/resumable`;
const CHUNK_SIZE = 6 * 1024 * 1024; // 6 MB - required by Supabase

/**
 * Upload via TUS (resumable) — for large files (videos, ebooks).
 * Falls back to standard upload for small files (< 5 MB).
 */
export async function uploadFile(
  file: File,
  bucket: "videos" | "ebooks" | "covers" | "comunidade",
  path?: string,
  onProgress?: (pct: number) => void
): Promise<UploadResult> {
  try {
    const fileExt = file.name.split(".").pop();
    const fileName =
      path ||
      `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    const useResumable = file.size > 5 * 1024 * 1024;

    if (useResumable) {
      return await uploadResumable(file, bucket, fileName, onProgress);
    }

    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fileName, file, { cacheControl: "3600", upsert: false });

    if (error) return { url: "", path: "", error: error.message };

    const url = getPublicOrSignedUrl(bucket, data.path);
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
  bucket: string,
  fileName: string,
  onProgress?: (pct: number) => void
): Promise<UploadResult> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return { url: "", path: "", error: "Sessão expirada. Faça login novamente." };
  }

  return new Promise((resolve) => {
    const upload = new tus.Upload(file, {
      endpoint: TUS_ENDPOINT,
      retryDelays: [0, 3000, 5000, 10000, 20000],
      headers: {
        authorization: `Bearer ${session.access_token}`,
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
  bucket: "videos" | "ebooks" | "covers" | "comunidade",
  filePath: string
): Promise<string> {
  if (bucket === "covers" || bucket === "comunidade") {
    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    return data.publicUrl;
  }
  const { data } = await supabase.storage
    .from(bucket)
    .createSignedUrl(filePath, 31536000);
  return data?.signedUrl || "";
}

export async function deleteFile(
  bucket: "videos" | "ebooks" | "covers" | "comunidade",
  path: string
): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    return !error;
  } catch (error) {
    console.error("Error deleting file:", error);
    return false;
  }
}

export async function getSignedUrl(
  bucket: "videos" | "ebooks",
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
