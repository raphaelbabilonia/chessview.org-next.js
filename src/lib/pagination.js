// Splits a list that is already loaded into pages; a page number past the end shows the last one.
export const pageFrom = (value) => {
  const page = Number(Array.isArray(value) ? value[0] : value);
  return Number.isFinite(page) && page >= 1 ? Math.trunc(page) : 1;
};

export const paginate = (list, value, size) => {
  const pages = Math.max(1, Math.ceil(list.length / size));
  const page = Math.min(pageFrom(value), pages);
  return {
    items: list.slice((page - 1) * size, page * size),
    meta: { page, pages, hasPrev: page > 1, hasNext: page < pages },
  };
};

export const renderTemplate = (template, values) =>
  Object.entries(values).reduce((text, [key, value]) => text.replaceAll(`{${key}}`, String(value)), template);

export const getPageItems = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages = new Set([1, totalPages, currentPage, currentPage - 1, currentPage + 1]);
  if (currentPage <= 4) {
    [2, 3, 4, 5].forEach((page) => pages.add(page));
  }
  if (currentPage >= totalPages - 3) {
    [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1].forEach((page) => pages.add(page));
  }

  const sortedPages = [...pages].filter((page) => page >= 1 && page <= totalPages).sort((a, b) => a - b);
  return sortedPages.reduce((items, page, index) => {
    if (index > 0 && page - sortedPages[index - 1] > 1) {
      items.push(`ellipsis-${page}`);
    }
    items.push(page);
    return items;
  }, []);
};
