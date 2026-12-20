interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onChange }: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }
  const pages = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const visible = [...pages].filter((item) => item >= 1 && item <= totalPages).sort((a, b) => a - b);

  return (
    <nav className="pagination" aria-label="分页">
      <button type="button" onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="上一页">
        上一页
      </button>
      {visible.map((item, index) => {
        const prev = visible[index - 1];
        return (
          <span key={item} style={{ display: 'contents' }}>
            {prev && item - prev > 1 ? <span aria-hidden="true">…</span> : null}
            <button
              type="button"
              aria-current={item === page ? 'page' : undefined}
              aria-label={`第 ${item} 页`}
              onClick={() => onChange(item)}
            >
              {item}
            </button>
          </span>
        );
      })}
      <button
        type="button"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="下一页"
      >
        下一页
      </button>
    </nav>
  );
}
