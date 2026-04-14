const PKR_LOCALE = 'en-PK';

const PKR_CURRENCY_OPTIONS: Intl.NumberFormatOptions = {
  style: 'currency',
  currency: 'PKR',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
};

/**
 * Formats numeric values as PKR currency for consistent storefront/admin displays.
 */
export const formatCurrency = (
  value: number,
  options?: Intl.NumberFormatOptions,
) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat(PKR_LOCALE, {
    ...PKR_CURRENCY_OPTIONS,
    ...options,
  }).format(safeValue);
};

/**
 * Formats plain numbers (no currency) using the Pakistan locale.
 */
export const formatNumber = (
  value: number,
  options?: Intl.NumberFormatOptions,
) => {
  const safeValue = Number.isFinite(value) ? value : 0;

  return new Intl.NumberFormat(PKR_LOCALE, options).format(safeValue);
};
