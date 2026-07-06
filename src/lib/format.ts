export const money = (n: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n || 0);

export const num = (n: number) => new Intl.NumberFormat("en-US").format(n || 0);
