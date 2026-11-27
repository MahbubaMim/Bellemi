import React from "react";
import { cn } from "@/lib/utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "rect" | "circle" | "text";
}

export const Skeleton: React.FC<SkeletonProps> = ({
  className,
  variant = "rect",
  ...props
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "animate-shimmer bg-brand-blush/40",
        variant === "circle" && "rounded-full",
        variant === "text" && "h-4 rounded-md w-3/4",
        variant === "rect" && "rounded-xl",
        className
      )}
      {...props}
    />
  );
};
