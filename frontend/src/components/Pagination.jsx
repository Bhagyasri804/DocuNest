
import React from "react";
import { ChevronLeft, ChevronRight } from "./icons";

export function Pagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize = 12,
  onPageChange
}) {
  if (totalPages <= 1 && totalItems === undefined) {
    return null;
  }

  const startItem =
    totalItems > 0 ? Math.min((currentPage - 1) * pageSize + 1, totalItems) : 0;

  const endItem =
    totalItems > 0
      ? Math.min(currentPage * pageSize, totalItems)
      : 0;

  return (
    <nav className="pagination-container" aria-label="Document pagination">
      <div className="pagination-info">
        {totalItems !== undefined ? (
          <>
            Showing <strong>{startItem}–{endItem}</strong> of{" "}
            <strong>{totalItems}</strong> documents
          </>
        ) : (
          <>
            Page <strong>{currentPage}</strong> of{" "}
            <strong>{totalPages}</strong>
          </>
        )}
      </div>

      <div className="pagination-controls">
        <button
          type="button"
          className="pagination-button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Go to previous page"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>

        <span
          className="pagination-page"
          aria-current="page"
          aria-label={`Page ${currentPage} of ${totalPages}`}
        >
          {currentPage}
        </span>

        <button
          type="button"
          className="pagination-button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Go to next page"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </nav>
  );
}
