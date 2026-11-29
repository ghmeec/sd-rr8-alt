const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export const formatPrice = (n: number) => money.format(n);
export const discounted = (price: number, pct: number) => price * (1 - pct / 100);
