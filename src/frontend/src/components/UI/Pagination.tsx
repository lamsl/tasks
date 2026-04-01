interface Props {
  page: number
  totalPages: number
  totalCount: number
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, totalCount, onPageChange }: Props) {
  if (totalPages <= 1) return null

  return (
    <div className="flex items-center justify-between py-3 text-sm text-gray-600">
      <span>{totalCount} total records</span>
      <div className="flex gap-1">
        <button
          className="btn-secondary px-3 py-1 text-xs"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </button>
        <span className="px-3 py-1">
          {page} / {totalPages}
        </span>
        <button
          className="btn-secondary px-3 py-1 text-xs"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  )
}
