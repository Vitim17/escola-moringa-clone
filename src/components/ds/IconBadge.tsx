import { isValidElement, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type IconBadgeVariant = "blue" | "cyan" | "purple" | "gradient" | "soft" | "white" | "dark" | "navy" | "light";
type IconBadgeSize = "sm" | "md" | "lg" | "xl";
type IconBadgeShape = "rounded" | "circle";

const variantClasses: Record<IconBadgeVariant, string> = {
  blue: "border-brand-blue/14 bg-brand-blue/[0.08] text-brand-blue shadow-none",
  cyan: "border-brand-cyan/18 bg-brand-cyan/[0.07] text-brand-navy shadow-none",
  purple: "border-brand-purple/14 bg-brand-purple/[0.08] text-brand-purple shadow-none",
  gradient:
    "border-brand-blue/12 bg-[linear-gradient(145deg,rgba(16,20,71,0.06),rgba(27,111,239,0.08),rgba(103,56,232,0.07))] text-brand-navy shadow-none",
  soft: "border-[color:var(--card-border)] bg-brand-tinted/60 text-brand-navy shadow-none",
  white: "border-white/28 bg-white/88 text-brand-navy shadow-none",
  dark: "border-white/10 bg-brand-navy text-white shadow-none",
  navy: "border-white/10 bg-white/[0.09] text-white shadow-none",
  light: "border-white/14 bg-white/[0.08] text-white shadow-none",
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
        "inline-flex shrink-0 items-center justify-center border backdrop-blur-[2px] transition-[transform,box-shadow,background-color] duration-200",
        sizeClasses[size],
        shape === "circle" && "rounded-full",
        interactive && "hover:-translate-y-0.5 hover:shadow-lg",
        active
          ? "border-white/22 bg-white/[0.14] text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
          : variantClasses[variant],
        className
      )}
    >
      {isValidElement(icon) ? icon : (() => {
        const Icon = icon as ElementType;
        return <Icon strokeWidth={1.75} />;
      })()}
    </span>
  );
}
