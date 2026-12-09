export function createCurrencyFormatter(
  currency?: string | null,
  options: Omit<Intl.NumberFormatOptions, 'style' | 'currency'> = {}
): Intl.NumberFormat {
  const normalized =
    typeof currency === 'string' ? currency.trim().toUpperCase() : '';

  if (normalized.length === 3) {
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: normalized,
        ...options,
      });
    } catch {
      // Fall back to USD if the 3-letter code is not a valid ISO 4217 currency
    }
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    ...options,
  });
}