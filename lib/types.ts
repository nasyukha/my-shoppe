export interface Settings {
    id: string
    admin_fee_percent: number
    service_fee_percent: number
    fixed_fee: number
    updated_at: string
}

export interface Product {
    id: string
    name: string
    sku: string | null
    stock: number
    total_sold: number
    hpp: number
    target_profit: number
    profit_type: "rupiah" | "percentage"
    selling_price: number
    created_at: string
    updated_at: string
}

export interface Sale {
    id: string
    product_id: string
    quantity: number
    selling_price: number
    hpp: number
    total_revenue: number
    total_hpp: number
    total_profit: number
    notes: string | null
    created_at: string
    // joined
    product?: Product
}

export interface CalculationResult {
    sellingPrice: number
    totalDeductions: number
    adminFee: number
    serviceFee: number
    fixedFee: number
    netProfit: number
    profitMargin: number
}
