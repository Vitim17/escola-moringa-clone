import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchInputPremiumProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchInputPremium({ value, onChange, placeholder = "Buscar..." }: SearchInputPremiumProps) {
  return (
    <div className="relative w-full max-w-sm">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 rounded-xl border-border/70 bg-white/90 pl-10 shadow-sm"
      />
    </div>
  );
}
