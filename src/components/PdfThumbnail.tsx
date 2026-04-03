import { useEffect, useState, memo } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { BookOpen, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

// Usar o worker da mesma versão do pacote (5.4.530) - evita incompatibilidade de versões
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface PdfThumbnailProps {
  pdfUrl: string;
  alt: string;
  className?: string;
  fallbackClassName?: string;
}

// Cache para armazenar thumbnails gerados
const thumbnailCache = new Map<string, string>();

function PdfThumbnailComponent({ 
  pdfUrl, 
  alt, 
  className = "w-full h-full object-cover",
  fallbackClassName = "w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/5"
}: PdfThumbnailProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const generateThumbnail = async () => {
      if (!pdfUrl) {
        setError(true);
        setLoading(false);
        return;
      }

      // Verificar cache primeiro
      if (thumbnailCache.has(pdfUrl)) {
        setThumbnailUrl(thumbnailCache.get(pdfUrl)!);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(false);

        let finalUrl = pdfUrl;
        
        // Se for URL do Supabase Storage, tentar obter URL pública
        if (pdfUrl.includes("supabase.co/storage")) {
          // Extrair bucket e path da URL
          const urlParts = pdfUrl.split("/storage/v1/object/");
          if (urlParts.length > 1) {
            const pathParts = urlParts[1].split("/");
            const visibility = pathParts[0]; // 'public' ou 'sign'
            const bucket = pathParts[1];
            const filePath = pathParts.slice(2).join("/");
            
            if (visibility === "public") {
              // Já é pública, usar diretamente
              finalUrl = pdfUrl;
            } else {
              // Tentar obter URL assinada
              const { data } = await supabase.storage
                .from(bucket)
                .createSignedUrl(filePath, 60 * 60); // 1 hora
              
              if (data?.signedUrl) {
                finalUrl = data.signedUrl;
              }
            }
          }
        }

        // Baixar o PDF como ArrayBuffer
        const response = await fetch(finalUrl, {
          mode: 'cors',
          credentials: 'omit',
        });
        
        if (!response.ok) {
          throw new Error(`Falha ao baixar PDF: ${response.status}`);
        }
        
        const pdfData = await response.arrayBuffer();

        // Carregar o documento PDF
        const loadingTask = pdfjsLib.getDocument({
          data: pdfData,
          isEvalSupported: false,
          useSystemFonts: true,
        });
        
        const pdf = await loadingTask.promise;

        // Obter a primeira página
        const page = await pdf.getPage(1);

        // Configurar escala para thumbnail
        const scale = 1.5;
        const viewport = page.getViewport({ scale });

        // Criar canvas
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");

        if (!context) {
          throw new Error("Não foi possível criar contexto do canvas");
        }

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Renderizar a página
        await page.render({
          canvasContext: context,
          viewport: viewport,
        }).promise;

        // Converter para imagem
        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        
        // Salvar no cache
        thumbnailCache.set(pdfUrl, dataUrl);
        
        if (isMounted) {
          setThumbnailUrl(dataUrl);
          setLoading(false);
        }
        
        // Limpar recursos
        pdf.destroy();
      } catch (err) {
        console.error("Erro ao gerar thumbnail do PDF:", err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    generateThumbnail();

    return () => {
      isMounted = false;
    };
  }, [pdfUrl]);

  // Estado de carregamento
  if (loading) {
    return (
      <div className={fallbackClassName}>
        <Loader2 className="h-8 w-8 text-primary/50 animate-spin" />
      </div>
    );
  }

  // Estado de erro
  if (error || !thumbnailUrl) {
    return (
      <div className={fallbackClassName}>
        <BookOpen className="h-16 w-16 text-primary/50" />
      </div>
    );
  }

  // Thumbnail gerada
  return (
    <img
      src={thumbnailUrl}
      alt={alt}
      className={className}
    />
  );
}

// Memoizar para evitar re-renders desnecessários
export const PdfThumbnail = memo(PdfThumbnailComponent);
