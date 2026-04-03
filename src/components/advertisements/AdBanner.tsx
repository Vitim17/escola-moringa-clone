import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

interface Advertisement {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  button_text: string | null;
  button_link: string | null;
  position: string;
}

interface AdBannerProps {
  position: "top_banner" | "sidebar" | "between_content" | "promo";
  className?: string;
}

export function AdBanner({ position, className = "" }: AdBannerProps) {
  const [ad, setAd] = useState<Advertisement | null>(null);

  useEffect(() => {
    const fetchAd = async () => {
      const now = new Date().toISOString();
      // Buscar anúncios ativos - RLS policy já filtra por data
      const { data, error } = await supabase
        .from("advertisements")
        .select("*")
        .eq("position", position)
        .eq("is_active", true)
        .lte("start_date", now)
        .limit(10);

      if (!error && data) {
        // Filtrar no lado do cliente: end_date deve ser null ou >= now
        const validAd = data.find(
          (ad) => !ad.end_date || new Date(ad.end_date) >= new Date(now)
        );
        if (validAd) {
          setAd(validAd);
        }
      }
    };

    fetchAd();
  }, [position]);

  if (!ad) return null;

  const getBannerStyles = () => {
    switch (position) {
      case "top_banner":
        return "w-full p-4 md:p-6 rounded-xl bg-gradient-accent text-primary-foreground";
      case "sidebar":
        return "w-full p-4 rounded-lg bg-card border border-border shadow-sm";
      case "between_content":
        return "w-full p-4 md:p-6 rounded-xl bg-secondary";
      case "promo":
        return "w-full p-6 rounded-2xl bg-primary text-primary-foreground shadow-lg";
      default:
        return "w-full p-4 rounded-lg bg-card border border-border";
    }
  };

  return (
    <div className={`${getBannerStyles()} ${className} animate-fade-in`}>
      <div className="flex flex-col md:flex-row items-center gap-4">
        {ad.image_url && (
          <img
            src={ad.image_url}
            alt={ad.title}
            className="w-full md:w-48 h-32 object-cover rounded-lg"
          />
        )}
        <div className="flex-1 text-center md:text-left">
          <h3 className="font-heading font-bold text-lg mb-1">{ad.title}</h3>
          {ad.description && (
            <p className="text-sm opacity-90 mb-3">{ad.description}</p>
          )}
          {ad.button_text && ad.button_link && (
            <Button
              asChild
              variant={position === "promo" ? "secondary" : "default"}
              size="sm"
            >
              <a href={ad.button_link} target="_blank" rel="noopener noreferrer">
                {ad.button_text}
                <ExternalLink className="h-3 w-3 ml-1" />
              </a>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
