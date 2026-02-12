import type { CalculationResult } from "./types"

/**
 * Calculate recommended selling price based on HPP, target profit, and fees.
 *
 * Formula: sellingPrice = (HPP + targetProfitAmount + fixedFee) / (1 - totalFeePercent/100)
 *
 * This ensures that after Shopee deducts admin+service fee from the selling price,
 * the seller still receives HPP + desired profit.
 */
export function calculateSellingPrice(
    hpp: number,
    targetProfit: number,
    profitType: "rupiah" | "percentage",
    adminFeePercent: number,
    serviceFeePercent: number,
    fixedFee: number
): number {
    const targetProfitAmount =
        profitType === "percentage" ? hpp * (targetProfit / 100) : targetProfit

    const totalFeePercent = adminFeePercent + serviceFeePercent
    const divisor = 1 - totalFeePercent / 100

    if (divisor <= 0) return 0 // guard against 100%+ fees

    const sellingPrice = (hpp + targetProfitAmount + fixedFee) / divisor

    return Math.round(sellingPrice)
}

/**
 * Calculate full breakdown of a sale given the selling price.
 */
export function calculateBreakdown(
    sellingPrice: number,
    hpp: number,
    adminFeePercent: number,
    serviceFeePercent: number,
    fixedFee: number
): CalculationResult {
    const adminFee = Math.round(sellingPrice * (adminFeePercent / 100))
    const serviceFee = Math.round(sellingPrice * (serviceFeePercent / 100))
    const totalDeductions = adminFee + serviceFee + fixedFee
    const netProfit = sellingPrice - hpp - totalDeductions
    const profitMargin = sellingPrice > 0 ? (netProfit / sellingPrice) * 100 : 0

    return {
        sellingPrice,
        totalDeductions,
        adminFee,
        serviceFee,
        fixedFee,
        netProfit,
        profitMargin,
    }
}
