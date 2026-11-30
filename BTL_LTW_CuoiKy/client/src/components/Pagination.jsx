// Ví dụ page=5, pages=10 -> [1, '…', 4, 5, 6, '…', 10]
const getPages = (page, pages) => {
  const set = new Set([1, pages, page - 1, page, page + 1]);
  const list = [...set]
    .filter((p) => p >= 1 && p <= pages)
    .sort((a, b) => a - b);
  return list.flatMap((p, i) =>
    i > 0 && p - list[i - 1] > 1 ? ["…", p] : [p],
  );
};

const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;
  return (
    <nav
      className="mt-6 flex flex-wrap items-center justify-center gap-1"
      aria-label="Phân trang"
    >
      <button
        type="button"
        className="btn-outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Trước
      </button>
      {getPages(page, pages).map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-2">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            aria-current={p === page ? "page" : undefined}
            className={p === page ? "btn" : "btn-outline"}
            onClick={() => onChange(p)}
          >
            {p}
          </button>
        ),
      )}
      <button
        type="button"
        className="btn-outline"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Sau
      </button>
    </nav>
  );
};
export default Pagination;
