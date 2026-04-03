/**
 * Fallback local de capítulos por aula (vídeo).
 * Se o backend não enviar capítulos, use este map.
 * Chave = video.id (UUID do vídeo); valor = lista de { startTime em segundos, title }.
 */

export interface ChapterItem {
  startTime: number;
  title: string;
}

export const chaptersByVideoId: Record<string, ChapterItem[]> = {
  // Exemplo (substitua pelo id real do vídeo):
  // "uuid-do-video": [
  //   { startTime: 0, title: "Introdução" },
  //   { startTime: 120, title: "Conceitos básicos" },
  //   { startTime: 300, title: "Prática" },
  // ],
};

/** Retorna capítulos para um vídeo: primeiro do map local, depois [] se não houver. */
export function getChaptersForVideo(videoId: string): ChapterItem[] {
  return chaptersByVideoId[videoId] ?? [];
}
