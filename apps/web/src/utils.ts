import { currencyMeta, exchangeRatesToCny } from "./data";
import type { Asset, AssetCategory, AssetType, BreakdownItem, Currency, FinancialGoal } from "./types";

export function convertCurrency(amount: number, from: Currency, to: Currency) {
  const amountInCny = amount * exchangeRatesToCny[from];
  return amountInCny / exchangeRatesToCny[to];
}

export function formatMoney(value: number, currency: Currency, compact = false) {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0
  }).format(value);
}

export function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function getTotalAssets(assets: Asset[], currency: Currency) {
  return assets.reduce((sum, asset) => sum + convertCurrency(asset.amount, asset.currency, currency), 0);
}

export function getTypeBreakdown(assets: Asset[], currency: Currency, categories: AssetCategory[]): BreakdownItem[] {
  const total = getTotalAssets(assets, currency);
  const categoryMap = new Map(categories.map((category) => [category.id, category]));
  const grouped = assets.reduce<Record<AssetType, number>>((acc, asset) => {
    acc[asset.type] = (acc[asset.type] || 0) + convertCurrency(asset.amount, asset.currency, currency);
    return acc;
  }, {} as Record<AssetType, number>);

  return Object.entries(grouped)
    .map(([key, amount]) => {
      const category = categoryMap.get(key);
      return {
        key,
        label: category?.name ?? "未分类",
        amount,
        color: category?.color ?? "#94a3b8",
        percentage: total ? (amount / total) * 100 : 0
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function getCurrencyBreakdown(assets: Asset[], currency: Currency): BreakdownItem[] {
  const total = getTotalAssets(assets, currency);
  const grouped = assets.reduce<Record<Currency, number>>((acc, asset) => {
    acc[asset.currency] = (acc[asset.currency] || 0) + convertCurrency(asset.amount, asset.currency, currency);
    return acc;
  }, {} as Record<Currency, number>);

  return Object.entries(grouped)
    .map(([key, amount]) => {
      const meta = currencyMeta[key as Currency];
      return {
        key,
        label: key,
        amount,
        color: meta.color,
        percentage: total ? (amount / total) * 100 : 0
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function calculateProjection(currentAssets: number, goal: FinancialGoal) {
  const annualContribution = goal.monthlyContribution * 12;
  const nominalRate = goal.expectedAnnualReturn / 100;
  const inflationRate = goal.includeInflation ? goal.inflationRate / 100 : 0;
  const annualRate = Math.max(nominalRate - inflationRate, -0.95);
  const target = goal.targetAmount;
  const points: Array<{ year: number; age: number; amount: number; target: number }> = [];

  if (currentAssets >= target) {
    return {
      yearsNeeded: 0,
      targetAge: goal.currentAge,
      progress: 100,
      projectedAmount: currentAssets,
      points: [{ year: 0, age: goal.currentAge, amount: currentAssets, target }]
    };
  }

  let amount = currentAssets;
  let yearsNeeded = Infinity;
  for (let year = 0; year <= 60; year += 1) {
    if (year > 0) {
      amount = amount * (1 + annualRate) + annualContribution;
    }

    points.push({
      year,
      age: goal.currentAge + year,
      amount,
      target
    });

    if (amount >= target) {
      yearsNeeded = year;
      break;
    }
  }

  const lastPoint = points[points.length - 1];
  const progress = Math.min(100, (currentAssets / target) * 100);

  return {
    yearsNeeded,
    targetAge: Number.isFinite(yearsNeeded) ? goal.currentAge + yearsNeeded : null,
    progress,
    projectedAmount: lastPoint.amount,
    points
  };
}

export function makeAssetId() {
  return `asset-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function makeAssetCategoryId() {
  return `category-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
