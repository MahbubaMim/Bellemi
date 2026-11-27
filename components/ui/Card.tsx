import React from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  className,
  hoverEffect = false,
  children,
  ...props
}) => {
  return (
    <div
      className={cn(
        "rounded-2xl border border-brand-rose/20 bg-white/90 p-5 shadow-soft transition-all duration-300",
        hoverEffect && "hover:shadow-hover hover:-translate-y-1 hover:border-brand-rose/40",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
