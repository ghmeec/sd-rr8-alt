import { z } from "zod";

/** DummyJSON's raw shapes. Validate what we use; tolerate the rest (unknown keys are stripped). */
export const ProductSummaryDto = z.object({
  id: z.number(),
  title: z.string(),
  category: z.string(),
  brand: z.string().optional(), // DummyJSON omits brand on some products
  price: z.number(),
  discountPercentage: z.number().catch(0), // non-critical: fall back instead of failing
  rating: z.number().catch(0),
  stock: z.number(),
  thumbnail: z.string().catch(""),
});

export const ProductDto = ProductSummaryDto.extend({
  description: z.string(),
  images: z.array(z.string()).catch([]),
});

export const ProductListDto = z.object({
  products: z.array(ProductSummaryDto),
  total: z.number(),
  skip: z.number(),
  limit: z.number(),
});

export const CategoryListDto = z.array(z.object({ slug: z.string(), name: z.string() }));
