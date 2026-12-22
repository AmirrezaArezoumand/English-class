const numberFormat = new Intl.NumberFormat("fa-IR");

export function toPersianNumber(value: number): string {
  return numberFormat.format(value);
}
