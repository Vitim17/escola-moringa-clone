import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex touch-manipulation items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 font-sans min-h-[44px] min-w-[44px]",
  {
    variants: {
      variant: {
        default: "bg-gradient-accent text-white shadow-md shadow-blue-500/20 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.985]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-md",
        outline: "border border-brand-blue/24 bg-white text-brand-graphite shadow-sm hover:-translate-y-0.5 hover:border-brand-blue/40 hover:bg-brand-soft hover:text-brand-navy",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-brand-blue/10 shadow-sm",
        secondaryOnDark:
          "border border-white/45 bg-white/92 text-brand-navy shadow-[0_12px_30px_rgba(15,23,42,0.16)] hover:-translate-y-0.5 hover:bg-white hover:text-brand-graphite disabled:bg-white/70 disabled:text-brand-navy/70",
        ghost: "text-brand-graphite/80 hover:bg-brand-blue/10 hover:text-brand-navy",
        link: "text-primary underline-offset-4 hover:underline",
        hero: "bg-gradient-accent text-white shadow-lg shadow-blue-500/25 hover:-translate-y-0.5 hover:shadow-xl active:scale-[0.985]",
        success: "bg-success text-primary-foreground hover:bg-success/90 shadow-md",
        cta: "bg-gradient-accent text-white shadow-md shadow-blue-500/20 hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.985]",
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
