/** Domain types: what the UI is allowed to know (independent of DummyJSON's raw shape). */
export type ProductSummary = {
  id: number;
  title: string;
  category: string;
  brand: string | null;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  thumbnail: string;
};

export type Product = ProductSummary & { description: string; images: string[] };

export type Category = { slug: string; name: string };

export const toSummary = (p: Product): ProductSummary => ({
  id: p.id,
  title: p.title,
  category: p.category,
  brand: p.brand,
  price: p.price,
  discountPercentage: p.discountPercentage,
  rating: p.rating,
  stock: p.stock,
  thumbnail: p.thumbnail,
});
