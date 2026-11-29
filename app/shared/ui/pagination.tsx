import { Link } from "react-router";

type Props = { page: number; pageCount: number; hrefFor: (page: number) => string };

export function Pagination({ page, pageCount, hrefFor }: Props) {
  if (pageCount <= 1) return null;
  const item = "rounded-md border px-3 py-1.5 text-sm";
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between">
      {page > 1 ? (
        <Link to={hrefFor(page - 1)} prefetch="intent" rel="prev" className={item}>
          Previous
        </Link>
      ) : (
        <span aria-disabled="true" className={`${item} opacity-40`}>
          Previous
        </span>
      )}
      <span className="text-sm text-zinc-600 dark:text-zinc-400">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Link to={hrefFor(page + 1)} prefetch="intent" rel="next" className={item}>
          Next
        </Link>
      ) : (
        <span aria-disabled="true" className={`${item} opacity-40`}>
          Next
        </span>
      )}
    </nav>
  );
}
