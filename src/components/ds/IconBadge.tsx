import { isValidElement, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type IconBadgeVariant = "blue" | "cyan" | "purple" | "gradient" | "soft" | "white" | "dark" | "navy" | "light";
type IconBadgeSize = "sm" | "md" | "lg" | "xl";
type IconBadgeShape = "rounded" | "circle";

const variantClasses: Record<IconBadgeVariant, string> = {
  blue: "border-brand-blue/15 bg-brand-blue/10 text-brand-blue shadow-blue-500/10",
  cyan: "border-brand-cyan/20 bg-brand-cyan/12 text-brand-blue shadow-cyan-500/10",
  purple: "border-brand-purple/15 bg-brand-purple/10 text-brand-purple shadow-purple-500/10",
  gradient: "border-brand-blue/18 bg-[linear-gradient(135deg,rgba(23,105,224,0.12),rgba(122,33,216,0.12))] text-brand-blue shadow-blue-500/10",
  soft: "border-brand-blue/12 bg-white/80 text-brand-navy shadow-blue-500/10",
  white: "border-white/35 bg-white/90 text-brand-blue shadow-blue-500/10",
  dark: "border-brand-navy/15 bg-brand-navy text-white shadow-blue-500/20",
  navy: "border-white/12 bg-white/10 text-white shadow-blue-500/15",
  light: "border-white/20 bg-white/15 text-white shadow-cyan-500/15",
};

const sizeClasses: Record<IconBadgeSize, string> = {
  sm: "h-8 w-8 rounded-lg [&_svg]:h-4 [&_svg]:w-4",
  md: "h-10 w-10 rounded-xl [&_svg]:h-5 [&_svg]:w-5",
  lg: "h-12 w-12 rounded-2xl [&_svg]:h-6 [&_svg]:w-6",
  xl: "h-16 w-16 rounded-3xl [&_svg]:h-8 [&_svg]:w-8",
};

interface IconBadgeProps {
  icon: ElementType | ReactNode;
  variant?: IconBadgeVariant;
  size?: IconBadgeSize;
  shape?: IconBadgeShape;
  active?: boolean;
  interactive?: boolean;
  className?: string;
  "aria-hidden"?: boolean;
}

export function IconBadge({
  icon,
  variant = "blue",
  size = "md",
  shape = "rounded",
  active = false,
  interactive = false,
  className,
  "aria-hidden": ariaHidden = true,
}: IconBadgeProps) {
  return (
    <span
      aria-hidden={ariaHidden}
      className={cn(
        "inline-flex shrink-0 items-center justify-center border shadow-sm backdrop-blur-sm transition-all duration-300",
        sizeClasses[size],
        shape === "circle" && "rounded-full",
        interactive && "hover:-translate-y-0.5 hover:shadow-lg",
        active
          ? "border-white/25 bg-white/20 text-white shadow-lg shadow-cyan-500/20"
          : variantClasses[variant],
        className
      )}
    >
      {isValidElement(icon) ? icon : (() => {
        const Icon = icon as ElementType;
        return <Icon strokeWidth={2.15} />;
      })()}
    </span>
  );
}
