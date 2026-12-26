import { getPageItems, renderTemplate } from "@/lib/pagination";

export function Pagination({ copy, hrefFor, meta }) {
  if (!meta?.pages || meta.pages <= 1) return null;

  const pageLabel = renderTemplate(copy.pageLabel, {
    page: meta.page,
    pages: meta.pages,
  });

  return (
    <nav className="pagination" aria-label={copy.pagination}>
      <p className="pagination-status">{pageLabel}</p>
      <div className="pagination-controls">
        {meta.hasPrev ? (
          <a className="pagination-action" href={hrefFor(meta.page - 1)} aria-label={copy.previous}>
            <span className="pagination-action-icon" aria-hidden="true">
              &lsaquo;
            </span>
            <span className="pagination-action-label">{copy.previous}</span>
          </a>
        ) : (
          <span className="pagination-action pagination-disabled" aria-disabled="true">
            <span className="pagination-action-icon" aria-hidden="true">
              &lsaquo;
            </span>
            <span className="pagination-action-label">{copy.previous}</span>
          </span>
        )}
        <div className="pagination-pages" aria-label={pageLabel}>
          {getPageItems(meta.page, meta.pages).map((item) =>
            typeof item === "number" ? (
              item === meta.page ? (
                <span className="pagination-page is-current" aria-current="page" key={item}>
                  {item}
                </span>
              ) : (
                <a className="pagination-page" href={hrefFor(item)} key={item}>
                  {item}
                </a>
              )
            ) : (
              <span className="pagination-page pagination-ellipsis" aria-hidden="true" key={item}>
                ...
              </span>
            )
          )}
        </div>
        {meta.hasNext ? (
          <a
            className="pagination-action pagination-action-primary"
            href={hrefFor(meta.page + 1)}
            aria-label={copy.next}
          >
            <span className="pagination-action-label">{copy.next}</span>
            <span className="pagination-action-icon" aria-hidden="true">
              &rsaquo;
            </span>
          </a>
        ) : (
          <span className="pagination-action pagination-disabled" aria-disabled="true">
            <span className="pagination-action-label">{copy.next}</span>
            <span className="pagination-action-icon" aria-hidden="true">
              &rsaquo;
            </span>
          </span>
        )}
      </div>
    </nav>
  );
}
