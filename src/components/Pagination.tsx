import { ChevronLeft, ChevronRight } from 'lucide-react';

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination">
      <button
        type="button"
        className="btnSecondary paginationBtn"
        disabled={page === 0}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeft className="btnIcon" /> Previous
      </button>
      <span className="paginationInfo">
        Page {page + 1} of {totalPages}
      </span>
      <button
        type="button"
        className="btnSecondary paginationBtn"
        disabled={page >= totalPages - 1}
        onClick={() => onPageChange(page + 1)}
      >
        Next <ChevronRight className="btnIcon" />
      </button>
    </div>
  );
}
