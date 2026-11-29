import { useQueryClient } from "@tanstack/react-query";
import { href, Link } from "react-router";
import { discounted, formatPrice } from "~/shared/lib/format";
import { productQueries } from "../api/queries";
import type { ProductSummary } from "../model";

export function ProductCard({ product }: { product: ProductSummary }) {
  const qc = useQueryClient();
  // Start loading the detail data on hover/keyboard focus. Repeat calls are free while data is fresh.
  const prefetch = () => void qc.prefetchQuery(productQueries.detail(product.id));

  return (
    <li>
      <Link
        to={href("/products/:productId", { productId: String(product.id) })}
        prefetch="intent" // also preloads the route's JS chunk
        onMouseEnter={prefetch}
        onFocus={prefetch}
        className="group block rounded-lg border p-3 hover:shadow-sm focus-visible:outline-2 dark:border-zinc-800"
      >
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt=""
            width={300}
            height={300}
            loading="lazy"
            decoding="async"
            className="aspect-square w-full rounded-md bg-zinc-100 object-cover dark:bg-zinc-800"
          />
        ) : (
          <div className="aspect-square w-full rounded-md bg-zinc-100 dark:bg-zinc-800" />
        )}
        <h3 className="mt-2 line-clamp-1 font-medium group-hover:underline">{product.title}</h3>
        <p className="text-sm text-zinc-500">{product.brand ?? product.category}</p>
        <p className="mt-1 font-semibold">{formatPrice(discounted(product.price, product.discountPercentage))}</p>
        {product.stock === 0 && <span className="text-xs text-red-600">Out of stock</span>}
      </Link>
    </li>
  );
}
