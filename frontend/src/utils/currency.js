export function formatCurrency(amount) {
  const numericAmount = Number(amount ?? 0);

  return `Frw ${numericAmount.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}
