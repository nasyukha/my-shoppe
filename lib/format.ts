/**
 * Format a number as Indonesian Rupiah currency.
 * Example: 150000 → "Rp 150.000"
 */
export function formatRupiah(amount: number): string {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount)
}

/**
 * Format a number as percentage.
 * Example: 12.5 → "12.5%"
 */
export function formatPercent(value: number): string {
    return `${value.toFixed(1)}%`
}
