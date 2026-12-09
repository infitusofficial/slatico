/** Locale-independent thousands separator ("1,798", "12,586") used for every count on the site. */
const FORMATTER = new Intl.NumberFormat("en-US");

export function formatNumber(value: number): string {
  return FORMATTER.format(value);
}
