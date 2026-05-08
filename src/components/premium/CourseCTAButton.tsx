import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

interface CourseCTAButtonProps {
  onClick: () => void;
  label?: string;
  disabled?: boolean;
}

export function CourseCTAButton({ onClick, label = "Continuar assistindo", disabled }: CourseCTAButtonProps) {
  return (
    <Button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="bg-gradient-to-r from-brand-blue to-purple-600 text-white shadow-lg shadow-brand-blue/25 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-brand-blue/20 disabled:pointer-events-none disabled:opacity-45 disabled:hover:translate-y-0"
    >
      <Play className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
