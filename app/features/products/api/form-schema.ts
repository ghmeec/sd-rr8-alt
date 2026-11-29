import { z } from "zod";

/** Shared by React Hook Form (client) AND the route actions (re-validation). */
export const productFormSchema = z.object({
  title: z.string().trim().min(3, "At least 3 characters").max(120, "Keep it under 120 characters"),
  description: z.string().trim().min(10, "Tell buyers a bit more (10+ characters)").max(2000),
  category: z.string().min(1, "Pick a category"),
  brand: z.string().trim().max(60),
  price: z.number({ error: "Enter a price" }).positive("Must be above 0").max(100_000),
  discountPercentage: z.number({ error: "Enter a number" }).min(0, "Can't be negative").max(90, "Max 90%"),
  stock: z.number({ error: "Enter a number" }).int("Whole numbers only").min(0, "Can't be negative"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
export type ProductField = keyof ProductFormValues;
export const productFieldNames = productFormSchema.keyof();
