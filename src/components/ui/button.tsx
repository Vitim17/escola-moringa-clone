import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-[var(--radius-button)] text-sm font-semibold ring-offset-background transition-[transform,box-shadow,background-color,border-color,color] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-sans min-h-[44px] min-w-[44px]",
  {
    variants: {
      variant: {
        default:
          "bg-brand-navy text-white shadow-md shadow-slate-900/10 hover:bg-[#151a5c] hover:shadow-lg hover:shadow-slate-900/14 active:scale-[0.99]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm",
        outline:
          "border border-[color:var(--card-border)] bg-white/95 text-brand-navy shadow-sm hover:border-brand-blue/25 hover:bg-brand-tinted hover:text-brand-navy",
        secondary:
          "border border-transparent bg-brand-tinted/80 text-brand-navy shadow-sm hover:bg-brand-tinted hover:border-[color:var(--card-border)]",
        secondaryOnDark:
          "border border-white/38 bg-white/94 text-brand-navy shadow-[0_12px_30px_rgba(15,23,42,0.12)] hover:bg-white hover:text-brand-graphite disabled:bg-white/72 disabled:text-brand-navy/70",
        ghost: "text-brand-graphite/85 hover:bg-brand-blue/[0.07] hover:text-brand-navy",
        link: "text-primary underline-offset-4 hover:underline min-h-0 min-w-0 px-0 py-0",
        hero:
          "bg-gradient-primary text-white shadow-md shadow-[rgba(16,20,71,0.25)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[rgba(27,111,239,0.2)] active:scale-[0.985]",
        success: "bg-success text-primary-foreground hover:bg-success/90 shadow-sm",
        cta:
          "bg-gradient-primary text-white shadow-md shadow-[rgba(16,20,71,0.22)] hover:-translate-y-0.5 hover:shadow-lg hover:shadow-[rgba(103,56,232,0.15)] active:scale-[0.985]",
        dark:
          "bg-gradient-dark-premium text-white shadow-md shadow-slate-950/25 hover:brightness-[1.06] active:scale-[0.985]",
      },
      size: {
        default: "h-11 px-5 py-2.5",
        sm: "h-10 min-h-[40px] rounded-md px-4",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-11 w-11 min-h-[44px] min-w-[44px]",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading, children, disabled, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    const isDisabled = disabled || loading
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        disabled={isDisabled}
        aria-busy={loading}
        {...props}
      >
        {loading && !asChild ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {children}
          </>
        ) : (
          children
        )}
      </Comp>
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
