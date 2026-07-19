export type Currency = "CNY" | "USD" | "HKD" | "EUR" | "JPY";

export type AssetType = string;

export interface AssetCategory {
  id: AssetType;
  name: string;
  color: string;
  enabled: boolean;
  isSystem: boolean;
}

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  amount: number;
  currency: Currency;
  note?: string;
  updatedAt: string;
}

export interface FinancialGoal {
  currentAge: number;
  targetAmount: number;
  monthlyContribution: number;
  expectedAnnualReturn: number;
  targetCurrency: Currency;
  includeInflation: boolean;
  inflationRate: number;
}

export interface BreakdownItem {
  key: string;
  label: string;
  amount: number;
  percentage: number;
  color: string;
}
