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
      variant="cta"
      onClick={onClick}
      disabled={disabled}
      className="disabled:pointer-events-none disabled:opacity-45"
    >
      <Play className="mr-2 h-4 w-4" />
      {label}
    </Button>
  );
}
