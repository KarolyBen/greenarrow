export function formatHUF(value, options = {}) {
  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency: "HUF",
    maximumFractionDigits: 0,
    ...options,
  }).format(Number(value) || 0);
}

