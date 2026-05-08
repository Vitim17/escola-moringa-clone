import { useCallback, useEffect, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { Button } from "@/components/ui/button";
import {
  ChevronLeft,
  ChevronRight,
  Loader2,
  Maximize,
  Minimize,
  Minus,
  Plus,
  StretchHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface VaPremiumPdfViewerProps {
  lessonKey: string;
  url: string;
  title: string;
  onReachedLastPage: () => void;
}

export function VaPremiumPdfViewer({ lessonKey, url, title, onReachedLastPage }: VaPremiumPdfViewerProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fs, setFs] = useState(false);
  const [lastGate, setLastGate] = useState(false);

  useEffect(() => {
    const onF = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onF);
    return () => document.removeEventListener("fullscreenchange", onF);
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setPdf(null);
    setNumPages(0);
    setPageNumber(1);
    setLastGate(false);

    const task = pdfjsLib.getDocument({ url, withCredentials: false });
    task.promise
      .then((doc) => {
        if (cancelled) {
          void doc.destroy().catch(() => {});
          return;
        }
        setPdf(doc);
        setNumPages(doc.numPages);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message || "Não foi possível carregar o PDF.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [url, lessonKey]);

  const renderPage = useCallback(async () => {
    const doc = pdf;
    const canvas = canvasRef.current;
    if (!doc || !canvas || pageNumber < 1) return;
    const page = await doc.getPage(pageNumber);
    const viewport = page.getViewport({ scale });
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    canvas.width = Math.floor(viewport.width * dpr);
    canvas.height = Math.floor(viewport.height * dpr);
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const renderTask = page.render({ canvasContext: ctx, viewport });
    await renderTask.promise;
  }, [pdf, pageNumber, scale]);

  useEffect(() => {
    void renderPage();
  }, [renderPage]);

  const go = (n: number) => {
    if (!numPages) return;
    const next = Math.min(Math.max(1, n), numPages);
    setPageNumber(next);
    if (next === numPages && numPages > 0) {
      setLastGate(true);
      onReachedLastPage();
    }
  };

  const fitWidth = async () => {
    const doc = pdf;
    const wrap = wrapRef.current;
    if (!doc || !wrap) return;
    const page = await doc.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const w = wrap.clientWidth - 48;
    setScale(Math.max(0.65, Math.min(2.5, w / base.width)));
  };

  useEffect(() => {
    if (!pdf || !numPages) return;
    const t = window.setTimeout(() => void fitWidth(), 120);
    return () => clearTimeout(t);
  }, [pdf, numPages, lessonKey]);

  const toggleFs = async () => {
    const el = shellRef.current;
    if (!el) return;
    if (!document.fullscreenElement) await el.requestFullscreen().catch(() => {});
    else await document.exitFullscreen().catch(() => {});
  };

  return (
    <div
      ref={shellRef}
      className={cn(
        "flex min-h-[min(420px,70dvh)] flex-col overflow-hidden rounded-2xl border border-brand-blue/30 bg-gradient-to-b from-slate-950 to-[#0a0f1a] shadow-2xl ring-1 ring-white/10 sm:min-h-[480px]",
        fs && "rounded-none border-0"
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-white/10 px-4 py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-cyan/80">Material PDF</p>
          <p className="truncate font-heading text-sm font-semibold text-white">{title}</p>
        </div>
        <span className="shrink-0 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-200">
          Leitura protegida
        </span>
      </div>

      <div
        ref={wrapRef}
        className="relative min-h-[38vh] flex-1 overflow-auto bg-[#0d121c] md:min-h-[48vh]"
        onContextMenu={(e) => e.preventDefault()}
      >
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center gap-2 text-slate-400">
            <Loader2 className="h-8 w-8 animate-spin text-brand-cyan" />
            <span className="text-sm">Carregando documento…</span>
          </div>
        ) : error ? (
          <div className="flex min-h-[280px] items-center justify-center p-6 text-center text-sm text-red-300">{error}</div>
        ) : (
          <div className="flex justify-center p-4">
            <canvas ref={canvasRef} className="max-w-full shadow-2xl shadow-black/50" />
          </div>
        )}
      </div>

      <div className="flex-shrink-0 border-t border-white/10 bg-gradient-to-t from-black via-black/95 to-black/80 px-2 py-3 pb-safe backdrop-blur sm:px-3 md:px-4">
        <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-11 w-11 text-white hover:bg-white/10"
              disabled={pageNumber <= 1 || loading}
              onClick={() => go(pageNumber - 1)}
              aria-label="Página anterior"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <span className="min-w-[96px] text-center font-mono text-xs tabular-nums text-slate-200 sm:text-sm">
              {numPages ? `${pageNumber} / ${numPages}` : "—"}
            </span>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-10 w-10 text-white hover:bg-white/10"
              disabled={!numPages || pageNumber >= numPages || loading}
              onClick={() => go(pageNumber + 1)}
              aria-label="Próxima página"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-11 w-11 text-white hover:bg-white/10 sm:h-10 sm:w-10"
              onClick={() => setScale((s) => Math.max(0.65, s - 0.1))}
              aria-label="Diminuir zoom"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-11 w-11 text-white hover:bg-white/10 sm:h-10 sm:w-10"
              onClick={() => setScale((s) => Math.min(2.5, s + 0.1))}
              aria-label="Aumentar zoom"
            >
              <Plus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="gap-2 text-white hover:bg-white/10 max-sm:h-11 max-sm:w-full max-sm:justify-center"
              onClick={() => void fitWidth()}
            >
              <StretchHorizontal className="h-4 w-4" />
              Ajustar largura
            </Button>
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-11 w-11 text-white hover:bg-white/10 sm:h-10 sm:w-10"
              onClick={() => void toggleFs()}
              aria-label={fs ? "Sair da tela cheia" : "Tela cheia"}
            >
              {fs ? <Minimize className="h-5 w-5" /> : <Maximize className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>

      <p
        className={cn(
          "flex-shrink-0 border-t border-white/5 px-4 py-2 text-center text-[11px]",
          lastGate ? "text-brand-cyan/90" : "text-slate-500"
        )}
      >
        {lastGate
          ? "Última página alcançada — você pode marcar o material como concluído."
          : "Acesse a última página para liberar a conclusão desta aula."}
      </p>
    </div>
  );
}
