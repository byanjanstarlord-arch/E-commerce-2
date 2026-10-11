export function money(value: string | number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}
export function configurationLabel(configuration: Record<string, string>) {
  return Object.values(configuration)
    .map((value) => value.replaceAll("-", " "))
    .join(" / ");
}
