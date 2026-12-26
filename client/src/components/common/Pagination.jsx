import { ChevronLeft, ChevronRight } from 'lucide-react';

export function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-2 mt-8 flex-wrap"
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="Previous page"
        className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-strong bg-light-surface text-light-on-surface font-body text-label-md hover:border-light-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {pages.map((page) => {
        const isCurrent = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-current={isCurrent ? 'page' : undefined}
            className={`min-w-[38px] h-[38px] px-3 rounded border font-body text-label-md tabular-nums cursor-pointer transition-colors ${
              isCurrent
                ? 'bg-light-primary text-light-on-primary border-light-primary'
                : 'bg-light-surface text-light-on-surface border-light-outline hover:border-light-primary'
            }`}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="Next page"
        className="inline-flex items-center gap-1 px-3 py-2 rounded border border-light-outline-strong bg-light-surface text-light-on-surface font-body text-label-md hover:border-light-primary disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export default Pagination;
