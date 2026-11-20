export const formatCurrency = (v: number, currency = 'UZS') =>
  new Intl.NumberFormat('uz-UZ', { style: 'currency', currency, maximumFractionDigits: 0 }).format(v);

export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat('uz-UZ', { dateStyle: 'medium' }).format(new Date(iso));

export const cn = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');