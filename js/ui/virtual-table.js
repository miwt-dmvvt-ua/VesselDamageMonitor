function paginateSlice(items, page, size) {
  const total = items.length, pages = Math.max(1, Math.ceil(total / size)), safe = Math.min(Math.max(1, page), pages);
  return { rows: items.slice((safe - 1) * size, safe * size), page: safe, pages, total };
}
