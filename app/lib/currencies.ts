export const currencies = [
  { code: "CNY", name: "人民币", symbol: "¥" },
  { code: "USD", name: "美元", symbol: "$" },
  { code: "VND", name: "越南盾", symbol: "₫" },
  { code: "EUR", name: "欧元", symbol: "€" },
  { code: "GBP", name: "英镑", symbol: "£" },
  { code: "JPY", name: "日元", symbol: "¥" },
  { code: "KRW", name: "韩元", symbol: "₩" },
  { code: "HKD", name: "港币", symbol: "HK$" },
  { code: "TWD", name: "新台币", symbol: "NT$" },
  { code: "SGD", name: "新加坡元", symbol: "S$" },
  { code: "THB", name: "泰铢", symbol: "฿" },
  { code: "MYR", name: "马来西亚林吉特", symbol: "RM" },
  { code: "PHP", name: "菲律宾比索", symbol: "₱" },
  { code: "IDR", name: "印尼盾", symbol: "Rp" },
  { code: "AUD", name: "澳元", symbol: "A$" },
  { code: "CAD", name: "加元", symbol: "C$" },
] as const;

export type CurrencyCode = (typeof currencies)[number]["code"];

export function getCurrencySymbol(code: string): string {
  return currencies.find((c) => c.code === code)?.symbol ?? code;
}

export function getCurrencyName(code: string): string {
  return currencies.find((c) => c.code === code)?.name ?? code;
}

export function formatAmount(amount: number, currency?: string): string {
  return amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
