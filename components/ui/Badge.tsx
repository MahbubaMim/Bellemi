import React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?:
    | "leather"
    | "gold"
    | "champagne"
    | "rose"
    | "mauve"
    | "ivory"
    | "plum"
    | "success"
    | "warning"
    | "danger";
  size?: "sm" | "md";
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  variant = "rose",
  size = "md",
  children,
  ...props
}) => {
  const baseStyles =
    "inline-flex items-center justify-center font-medium uppercase tracking-wider rounded-full transition-colors";

  const variants = {
    leather:
      "bg-amber-950 text-amber-100 border border-amber-800/40 shadow-xs",
    gold:
      "bg-brand-champagne/20 text-brand-plum border border-brand-champagne/40",
    champagne:
      "bg-amber-50 text-amber-900 border border-amber-300",
    rose:
      "bg-brand-blush text-brand-plum border border-brand-rose/40",
    mauve:
      "bg-brand-mauve/20 text-brand-plum border border-brand-mauve/30",
    ivory:
      "bg-white/80 text-brand-plum border border-brand-blush shadow-xs",
    plum:
      "bg-brand-plum text-brand-ivory",
    success:
      "bg-emerald-50 text-emerald-800 border border-emerald-200",
    warning:
      "bg-amber-50 text-amber-800 border border-amber-200",
    danger:
      "bg-rose-50 text-rose-800 border border-rose-200",
  };

  const sizes = {
    sm: "text-[10px] px-2 py-0.5",
    md: "text-xs px-2.5 py-1",
  };

  return (
    <span className={cn(baseStyles, variants[variant], sizes[size], className)} {...props}>
      {children}
    </span>
  );
};
