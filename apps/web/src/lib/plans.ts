// Pure helpers — no static plan data. Plans come from the backend.

export const inr = (n: number | bigint | string) => {
  const x = typeof n === 'bigint' ? Number(n) : typeof n === 'string' ? Number(n) : n;
  return '₹' + x.toLocaleString('en-IN', { maximumFractionDigits: 0 });
};

export type ApiPlan = {
  id: string;
  code: string;
  name: string;
  description?: string | null;
  feeInr: number;
  gstPct: number;
  accountSizeInr: string;
  steps: number;
  splitPctTrader: number;
  features: any[];
  active: boolean;
  sortOrder: number;
};
