import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  const generatePages = (): (number | "...")[] => {
    const pages: (number | "...")[] = [];

    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
      return pages;
    }

    pages.push(1); // always show first page

    if (currentPage > 3) {
      pages.push("...");
    }

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      if (!pages.includes(i)) {
        pages.push(i);
      }
    }

    if (currentPage < totalPages - 2) {
      pages.push("...");
    }

    if (!pages.includes(totalPages)) {
      pages.push(totalPages);
    }

    return pages;
  };

  const handlePrevious = () => {
    if (currentPage > 1) onPageChange(currentPage - 1);
  };

  const handleNext = () => {
    if (currentPage < totalPages) onPageChange(currentPage + 1);
  };

  // Nothing to page through: don't render a control that offers fake pages.
  if (totalPages <= 1) return null;

  const paginationItems = generatePages();
  const atStart = currentPage <= 1;
  const atEnd = currentPage >= totalPages;
  const arrow =
    "flex h-8 w-8 items-center justify-center rounded-full bg-black text-white transition";
  const enabled = "cursor-pointer hover:opacity-80";
  const disabled = "cursor-not-allowed opacity-30";

  return (
    <div className="mt-4 flex w-full items-center justify-between">
      {/* Left Arrow */}
      <button
        type="button"
        onClick={handlePrevious}
        disabled={atStart}
        aria-label="Previous page"
        className={`${arrow} ${atStart ? disabled : enabled}`}
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {/* Page Numbers */}
      <div className="flex items-center space-x-2">
        {paginationItems.map((page, idx) =>
          page === "..." ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-gray-500">
              ...
            </span>
          ) : (
            <div
              key={page}
              onClick={() => onPageChange(page)}
              className={`flex h-7 w-7 items-center justify-center rounded-full text-sm transition-colors ${
                page === currentPage
                  ? "bg-black text-white"
                  : "cursor-pointer bg-gray-200 text-black hover:bg-gray-300"
              }`}
            >
              {page}
            </div>
          )
        )}
      </div>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={handleNext}
        disabled={atEnd}
        aria-label="Next page"
        className={`${arrow} ${atEnd ? disabled : enabled}`}
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
};

/** Number of pages for `total` items at `pageSize` per page (at least 1). */
export const pageCount = (total: number, pageSize: number): number =>
  Math.max(1, Math.ceil((total || 0) / pageSize));

/** The items on 1-based `page`, for lists the API returns in full. */
export const slicePage = <T,>(items: T[], page: number, pageSize: number): T[] =>
  items.slice((page - 1) * pageSize, page * pageSize);
