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
  Shield,
  StretchHorizontal,
} from "lucide-react";
import { cn } from "@/lib/utils";

pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl;

export interface VaPremiumPdfViewerProps {
  lessonKey: string;
  url: string;
  title: string;
  initialPage?: number;
  onPageChange?: (currentPage: number, totalPages: number) => void;
  onReachedLastPage: () => void;
}

function useNarrowToolbar() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 1023px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return narrow;
}

export function VaPremiumPdfViewer({
  lessonKey,
  url,
  title,
  initialPage = 1,
  onPageChange,
  onReachedLastPage,
}: VaPremiumPdfViewerProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const onPageChangeRef = useRef(onPageChange);
  const onReachedLastPageRef = useRef(onReachedLastPage);
  const pinchStartRef = useRef<{ d0: number; s0: number } | null>(null);
  /** Cancela render anterior — evita “Cannot use the same canvas during multiple render()”. */
  const renderTaskRef = useRef<{ cancel: () => void } | null>(null);
  const resizeRafRef = useRef<number>(0);
  const [pdf, setPdf] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.15);
  const scaleRef = useRef(1.15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fs, setFs] = useState(false);
  const [lastGate, setLastGate] = useState(false);
  const narrowToolbar = useNarrowToolbar();

  useEffect(() => {
    onPageChangeRef.current = onPageChange;
    onReachedLastPageRef.current = onReachedLastPage;
  }, [onPageChange, onReachedLastPage]);

  useEffect(() => {
    scaleRef.current = scale;
  }, [scale]);

  useEffect(() => {
    return () => {
      renderTaskRef.current?.cancel();
      renderTaskRef.current = null;
    };
  }, []);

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
        const safeInitialPage = Math.min(Math.max(1, initialPage || 1), doc.numPages || 1);
        setPageNumber(safeInitialPage);
        onPageChangeRef.current?.(safeInitialPage, doc.numPages);
        if (safeInitialPage === doc.numPages && doc.numPages > 0) {
          setLastGate(true);
          onReachedLastPageRef.current();
        }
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
  }, [url, lessonKey, initialPage]);

  const renderPage = useCallback(async () => {
    const doc = pdf;
    const canvas = canvasRef.current;
    if (!doc || !canvas || pageNumber < 1) return;
    renderTaskRef.current?.cancel();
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
    renderTaskRef.current = renderTask;
    try {
      await renderTask.promise;
    } catch {
      /* RenderingCancelledException ao trocar página/zoom rápido */
    } finally {
      if (renderTaskRef.current === renderTask) renderTaskRef.current = null;
    }
  }, [pdf, pageNumber, scale]);

  useEffect(() => {
    void renderPage();
  }, [renderPage]);

  const fitWidth = useCallback(async () => {
    const doc = pdf;
    const measure = measureRef.current;
    if (!doc || !measure) return;
    const page = await doc.getPage(pageNumber);
    const base = page.getViewport({ scale: 1 });
    const w = measure.clientWidth;
    const safe = Math.max(120, w);
    setScale(Math.max(0.72, Math.min(3.2, safe / base.width)));
  }, [pdf, pageNumber]);

  useEffect(() => {
    if (!pdf || !numPages) return;
    const t = window.setTimeout(() => void fitWidth(), 50);
    return () => clearTimeout(t);
  }, [pdf, numPages, lessonKey, pageNumber, fitWidth]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || !pdf) return;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRafRef.current);
      resizeRafRef.current = window.requestAnimationFrame(() => void fitWidth());
    });
    ro.observe(wrap);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(resizeRafRef.current);
    };
  }, [pdf, fitWidth]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      setScale((s) => Math.max(0.65, Math.min(3.2, s + delta)));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [pdf]);

  const go = (n: number) => {
    if (!numPages) return;
    const next = Math.min(Math.max(1, n), numPages);
    setPageNumber(next);
    onPageChangeRef.current?.(next, numPages);
    if (next === numPages && numPages > 0) {
      setLastGate(true);
      onReachedLastPageRef.current();
    }
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const [a, b] = [e.touches[0], e.touches[1]];
      const d0 = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      pinchStartRef.current = { d0, s0: scaleRef.current };
    }
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length !== 2 || !pinchStartRef.current) return;
    const [a, b] = [e.touches[0], e.touches[1]];
    const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    const { d0, s0 } = pinchStartRef.current;
    const next = s0 * (d / d0);
    setScale(Math.max(0.65, Math.min(3.2, next)));
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (e.touches.length < 2) pinchStartRef.current = null;
  };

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
        "surface-player flex min-h-[min(52dvh,640px)] flex-col overflow-hidden rounded-[var(--radius-card)] sm:min-h-[480px]",
        fs && "rounded-none border-0"
      )}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="flex flex-shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] px-3 py-2.5 sm:px-4 sm:py-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">Material PDF</p>
          <p className="truncate font-heading text-sm font-semibold text-white sm:text-base">{title}</p>
        </div>
        <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white/80 sm:inline-flex">
          <Shield className="h-3.5 w-3.5 text-[color:var(--brand-cyan)]" aria-hidden />
          Leitura protegida
        </span>
      </div>

      <div
        ref={wrapRef}
        className="surface-player-deep relative min-h-[48dvh] flex-1 overflow-auto overscroll-y-contain [-webkit-overflow-scrolling:touch] md:min-h-[48vh]"
        onContextMenu={(e) => e.preventDefault()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
      >
        {loading ? (
          <div className="flex min-h-[280px] items-center justify-center gap-2 text-white/60">
            <Loader2 className="h-7 w-7 animate-spin text-[color:var(--brand-cyan)]" />
            <span className="text-sm">Carregando documento…</span>
          </div>
        ) : error ? (
          <div className="flex min-h-[280px] items-center justify-center p-6 text-center text-sm text-red-300">{error}</div>
        ) : (
          <div ref={measureRef} className="mx-auto flex w-full max-w-[min(100%,920px)] justify-center px-2 py-3 sm:px-4 sm:py-4">
            <canvas ref={canvasRef} className="max-w-full shadow-2xl shadow-black/40" />
          </div>
        )}
      </div>

      <div
        className={cn(
          "surface-player-toolbar flex-shrink-0",
          narrowToolbar ? "sticky bottom-0 z-20 pb-safe pt-2" : "px-2 py-3 pb-safe sm:px-3 md:px-4"
        )}
      >
        {narrowToolbar ? (
          <div className="flex flex-col gap-2 px-2 pb-2">
            <div className="flex items-center justify-between gap-2 rounded-[var(--radius-button)] border border-white/[0.06] bg-white/[0.03] px-1.5 py-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 shrink-0 text-white hover:bg-white/10"
                disabled={pageNumber <= 1 || loading}
                onClick={() => go(pageNumber - 1)}
                aria-label="Página anterior"
              >
                <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
              </Button>
              <span className="min-w-0 flex-1 text-center font-mono text-xs tabular-nums text-white/85">
                {numPages ? `${pageNumber} / ${numPages}` : "—"}
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 shrink-0 text-white hover:bg-white/10"
                disabled={!numPages || pageNumber >= numPages || loading}
                onClick={() => go(pageNumber + 1)}
                aria-label="Próxima página"
              >
                <ChevronRight className="h-5 w-5" strokeWidth={1.75} />
              </Button>
            </div>
            <div className="flex items-center justify-center gap-1 rounded-[var(--radius-button)] border border-white/[0.06] bg-white/[0.03] px-1.5 py-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10"
                onClick={() => setScale((s) => Math.max(0.65, s - 0.12))}
                aria-label="Diminuir zoom"
              >
                <Minus className="h-5 w-5" strokeWidth={1.75} />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10"
                onClick={() => setScale((s) => Math.min(3.2, s + 0.12))}
                aria-label="Aumentar zoom"
              >
                <Plus className="h-5 w-5" strokeWidth={1.75} />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10"
                onClick={() => void fitWidth()}
                aria-label="Ajustar à largura"
              >
                <StretchHorizontal className="h-5 w-5" strokeWidth={1.75} />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-11 w-11 text-white hover:bg-white/10"
                onClick={() => void toggleFs()}
                aria-label={fs ? "Sair da tela cheia" : "Tela cheia"}
              >
                {fs ? <Minimize className="h-5 w-5" strokeWidth={1.75} /> : <Maximize className="h-5 w-5" strokeWidth={1.75} />}
              </Button>
            </div>
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            {/* Grupo de navegação — segmentado */}
            <div className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-white/[0.06] bg-white/[0.03] px-1.5 py-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-white hover:bg-white/10"
                disabled={pageNumber <= 1 || loading}
                onClick={() => go(pageNumber - 1)}
                aria-label="Página anterior"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <span className="min-w-[88px] text-center font-mono text-xs tabular-nums text-white/85">
                {numPages ? `${pageNumber} / ${numPages}` : "—"}
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-white hover:bg-white/10"
                disabled={!numPages || pageNumber >= numPages || loading}
                onClick={() => go(pageNumber + 1)}
                aria-label="Próxima página"
              >
                <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
              </Button>
            </div>

            {/* Grupo de zoom/ajuste/fs — segmentado */}
            <div className="inline-flex flex-wrap items-center gap-1 rounded-[var(--radius-button)] border border-white/[0.06] bg-white/[0.03] px-1.5 py-1 sm:flex-nowrap">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-white hover:bg-white/10"
                onClick={() => setScale((s) => Math.max(0.65, s - 0.1))}
                aria-label="Diminuir zoom"
              >
                <Minus className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-white hover:bg-white/10"
                onClick={() => setScale((s) => Math.min(3.2, s + 0.1))}
                aria-label="Aumentar zoom"
              >
                <Plus className="h-4 w-4" strokeWidth={1.75} />
              </Button>
              <span className="mx-1 hidden h-5 w-px bg-white/[0.08] sm:block" aria-hidden />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="gap-2 text-white hover:bg-white/10 max-sm:h-9 max-sm:px-2"
                onClick={() => void fitWidth()}
              >
                <StretchHorizontal className="h-4 w-4" strokeWidth={1.75} />
                <span className="hidden sm:inline">Ajustar</span>
              </Button>
              <span className="mx-1 hidden h-5 w-px bg-white/[0.08] sm:block" aria-hidden />
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="h-9 w-9 text-white hover:bg-white/10"
                onClick={() => void toggleFs()}
                aria-label={fs ? "Sair da tela cheia" : "Tela cheia"}
              >
                {fs ? <Minimize className="h-4 w-4" strokeWidth={1.75} /> : <Maximize className="h-4 w-4" strokeWidth={1.75} />}
              </Button>
            </div>
          </div>
        )}
      </div>

      <p
        className={cn(
          "flex-shrink-0 border-t border-white/[0.06] bg-[color:var(--brand-navy-deep)] px-4 py-2 text-center text-[11px]",
          lastGate ? "text-[color:var(--brand-cyan)]/90" : "text-white/45"
        )}
      >
        {lastGate
          ? "Última página alcançada — você pode marcar o material como concluído."
          : "Acesse a última página para liberar a conclusão desta aula."}
      </p>
    </div>
  );
}
