"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  className,
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

  return (
    <nav
      role="navigation"
      aria-label="Pagination Navigation"
      className={cn("flex items-center justify-center gap-1.5 py-6", className)}
    >
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-rose/30 bg-white/80 text-brand-plum transition-colors hover:bg-brand-blush disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {getPageNumbers().map((item, idx) => {
        if (typeof item === "string") {
          return (
            <span
              key={`ellipsis-${idx}`}
              className="px-2 text-sm text-brand-mauve tracking-widest"
            >
              ...
            </span>
          );
        }

        const isActive = item === currentPage;
        return (
          <button
            key={`page-${item}`}
            onClick={() => onPageChange(item)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full text-xs font-medium transition-all duration-200",
              isActive
                ? "bg-brand-plum text-brand-ivory shadow-xs"
                : "border border-transparent hover:border-brand-rose/40 hover:bg-brand-blush/60 text-brand-plum"
            )}
          >
            {item}
          </button>
        );
      })}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-rose/30 bg-white/80 text-brand-plum transition-colors hover:bg-brand-blush disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
};
