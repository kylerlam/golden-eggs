import type { Asset, AssetCategory, Currency, FinancialGoal } from "./types";

export const currencies: Currency[] = ["CNY", "USD", "HKD", "EUR", "JPY"];

export const exchangeRatesToCny: Record<Currency, number> = {
  CNY: 1,
  USD: 7.22,
  HKD: 0.92,
  EUR: 7.83,
  JPY: 0.05
};

export const defaultAssetCategories: AssetCategory[] = [
  { id: "cash", name: "现金", color: "#34d399", enabled: true, isSystem: true },
  { id: "stock", name: "股票", color: "#38bdf8", enabled: true, isSystem: true },
  { id: "fund", name: "基金", color: "#fbbf24", enabled: true, isSystem: true },
  { id: "bond", name: "债券", color: "#a78bfa", enabled: true, isSystem: true },
  { id: "property", name: "房产", color: "#fb7185", enabled: true, isSystem: true },
  { id: "crypto", name: "数字资产", color: "#f97316", enabled: true, isSystem: true },
  { id: "other", name: "其他", color: "#94a3b8", enabled: true, isSystem: true }
];

export const currencyMeta: Record<Currency, { label: string; symbol: string; color: string }> = {
  CNY: { label: "人民币", symbol: "¥", color: "#34d399" },
  USD: { label: "美元", symbol: "$", color: "#38bdf8" },
  HKD: { label: "港币", symbol: "HK$", color: "#fbbf24" },
  EUR: { label: "欧元", symbol: "€", color: "#fb7185" },
  JPY: { label: "日元", symbol: "¥", color: "#a78bfa" }
};

export const demoAssets: Asset[] = [
  {
    id: "asset-1",
    name: "招商银行现金",
    type: "cash",
    amount: 82000,
    currency: "CNY",
    note: "日常备用金",
    updatedAt: "2026-06-06"
  },
  {
    id: "asset-2",
    name: "港股账户",
    type: "stock",
    amount: 168000,
    currency: "HKD",
    note: "长期持仓",
    updatedAt: "2026-06-09"
  },
  {
    id: "asset-3",
    name: "指数基金",
    type: "fund",
    amount: 132000,
    currency: "CNY",
    note: "定投组合",
    updatedAt: "2026-06-10"
  },
  {
    id: "asset-4",
    name: "美元现金",
    type: "cash",
    amount: 9200,
    currency: "USD",
    note: "旅行与投资预留",
    updatedAt: "2026-06-08"
  },
  {
    id: "asset-5",
    name: "加密钱包",
    type: "crypto",
    amount: 6800,
    currency: "USD",
    note: "高波动仓位",
    updatedAt: "2026-06-05"
  },
  {
    id: "asset-6",
    name: "债券基金",
    type: "bond",
    amount: 54000,
    currency: "CNY",
    note: "稳健仓位",
    updatedAt: "2026-06-11"
  }
];

export const demoGoal: FinancialGoal = {
  currentAge: 28,
  targetAmount: 5000000,
  monthlyContribution: 10000,
  expectedAnnualReturn: 6,
  targetCurrency: "CNY",
  includeInflation: false,
  inflationRate: 2.5
};
