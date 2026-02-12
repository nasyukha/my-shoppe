"use client"

export const dynamic = "force-dynamic"

import { useState, useMemo, useCallback, useEffect } from "react"
import { Calculator, ArrowRight, RotateCcw, TrendingUp, Zap, Minus, ArrowDown, Receipt } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { calculateSellingPrice, calculateBreakdown } from "@/lib/calculations"
import { formatRupiah } from "@/lib/format"
import { supabase } from "@/lib/supabase"
import type { Settings } from "@/lib/types"

export default function CalculatorPage() {
    const [hpp, setHpp] = useState("")
    const [targetProfit, setTargetProfit] = useState("")
    const [profitType, setProfitType] = useState<"rupiah" | "percentage">("rupiah")
    const [adminFee, setAdminFee] = useState("4.0")
    const [serviceFee, setServiceFee] = useState("4.0")
    const [fixedFee, setFixedFee] = useState("0")

    useEffect(() => {
        async function load() {
            try {
                const { data } = await supabase.from("settings").select("*").limit(1).single() as { data: Settings | null }
                if (data) { setAdminFee(String(data.admin_fee_percent)); setServiceFee(String(data.service_fee_percent)); setFixedFee(String(data.fixed_fee)) }
            } catch { /* use defaults */ }
        }
        load()
    }, [])

    const result = useMemo(() => {
        const h = parseFloat(hpp) || 0; if (h <= 0) return null
        const sp = calculateSellingPrice(h, parseFloat(targetProfit) || 0, profitType, parseFloat(adminFee) || 0, parseFloat(serviceFee) || 0, parseFloat(fixedFee) || 0)
        return calculateBreakdown(sp, h, parseFloat(adminFee) || 0, parseFloat(serviceFee) || 0, parseFloat(fixedFee) || 0)
    }, [hpp, targetProfit, profitType, adminFee, serviceFee, fixedFee])

    const handleReset = useCallback(() => { setHpp(""); setTargetProfit(""); setProfitType("rupiah") }, [])

    return (
        <div className="space-y-5 sm:space-y-8 max-w-5xl animate-fade-in">
            <div>
                <div className="flex items-center gap-1.5 mb-0.5"><Zap className="h-4 w-4 text-primary" /><span className="text-xs font-medium text-primary">Simulasi</span></div>
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">Kalkulator Cepat</h1>
                <p className="text-muted-foreground mt-0.5 text-sm sm:text-base">Simulasi harga jual secara instan</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-5">
                {/* Input */}
                <Card className="border-0 shadow-lg lg:col-span-3 overflow-hidden">
                    <CardHeader className="bg-gradient-to-r from-primary/5 to-transparent">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-primary/25"><Calculator className="h-5 w-5 text-white" /></div>
                            <div><CardTitle>Input Kalkulasi</CardTitle><CardDescription>Masukkan HPP dan target profit</CardDescription></div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-5 pt-6">
                        <div className="space-y-2">
                            <Label htmlFor="calc-hpp">HPP / Modal + Packing (Rp)</Label>
                            <Input id="calc-hpp" type="number" min="0" value={hpp} onChange={(e) => setHpp(e.target.value)} placeholder="Contoh: 50000" className="h-12 rounded-xl text-lg font-mono" />
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Tipe Target Profit</Label>
                                <Select value={profitType} onValueChange={(v) => setProfitType(v as "rupiah" | "percentage")}>
                                    <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="rupiah">💰 Rupiah (Rp)</SelectItem>
                                        <SelectItem value="percentage">📊 Persentase (%)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="calc-profit">Target Profit {profitType === "rupiah" ? "(Rp)" : "(%)"}</Label>
                                <Input id="calc-profit" type="number" min="0" step={profitType === "percentage" ? "0.1" : "100"} value={targetProfit} onChange={(e) => setTargetProfit(e.target.value)} placeholder={profitType === "rupiah" ? "Contoh: 10000" : "Contoh: 20"} className="h-11 rounded-xl font-mono" />
                            </div>
                        </div>
                        <Separator />
                        <div className="space-y-3">
                            <div className="text-sm font-medium flex items-center gap-2"><Receipt className="h-4 w-4 text-muted-foreground" />Biaya Shopee<Badge variant="outline" className="text-[10px]">dari Settings</Badge></div>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Admin (%)</Label><Input type="number" step="0.1" min="0" value={adminFee} onChange={(e) => setAdminFee(e.target.value)} className="h-10 rounded-xl font-mono text-sm" /></div>
                                <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Layanan (%)</Label><Input type="number" step="0.1" min="0" value={serviceFee} onChange={(e) => setServiceFee(e.target.value)} className="h-10 rounded-xl font-mono text-sm" /></div>
                                <div className="space-y-1.5"><Label className="text-xs text-muted-foreground">Tetap (Rp)</Label><Input type="number" min="0" value={fixedFee} onChange={(e) => setFixedFee(e.target.value)} className="h-10 rounded-xl font-mono text-sm" /></div>
                            </div>
                        </div>
                        <Button variant="outline" onClick={handleReset} className="w-full h-10 rounded-xl gap-2"><RotateCcw className="h-4 w-4" />Reset</Button>
                    </CardContent>
                </Card>

                {/* Result */}
                <Card className="border-0 shadow-lg lg:col-span-2 overflow-hidden">
                    <CardHeader>
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-success shadow-lg shadow-emerald-500/25"><TrendingUp className="h-5 w-5 text-white" /></div>
                            <div><CardTitle>Hasil Kalkulasi</CardTitle><CardDescription>Breakdown harga & biaya</CardDescription></div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        {!result ? (
                            <div className="text-center py-16 text-muted-foreground">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted"><ArrowRight className="h-8 w-8 opacity-30" /></div>
                                <p className="font-medium text-foreground/70">Masukkan HPP untuk mulai</p>
                                <p className="text-sm mt-1">Hasil akan tampil otomatis</p>
                            </div>
                        ) : (
                            <div className="space-y-4 animate-scale-in">
                                <div className="rounded-xl gradient-primary p-5 text-center shadow-lg shadow-primary/25">
                                    <p className="text-xs font-medium text-white/80 uppercase tracking-wider mb-1">Rekomendasi Harga Jual</p>
                                    <p className="text-3xl font-bold text-white">{formatRupiah(result.sellingPrice)}</p>
                                </div>
                                <Separator />
                                <div className="space-y-2.5 text-sm">
                                    <div className="flex justify-between"><span className="text-muted-foreground">HPP (Modal)</span><span className="font-mono font-medium">{formatRupiah(parseFloat(hpp) || 0)}</span></div>
                                    <div className="flex justify-between items-center"><span className="text-muted-foreground flex items-center gap-1"><Minus className="h-3 w-3 text-destructive" />Biaya Admin <span className="text-[10px] opacity-60">({adminFee}% × harga jual)</span></span><span className="font-mono text-destructive">-{formatRupiah(result.adminFee)}</span></div>
                                    <div className="flex justify-between items-center"><span className="text-muted-foreground flex items-center gap-1"><Minus className="h-3 w-3 text-destructive" />Biaya Layanan <span className="text-[10px] opacity-60">({serviceFee}% × harga jual)</span></span><span className="font-mono text-destructive">-{formatRupiah(result.serviceFee)}</span></div>
                                    {result.fixedFee > 0 && <div className="flex justify-between items-center"><span className="text-muted-foreground flex items-center gap-1"><Minus className="h-3 w-3 text-destructive" />Biaya Tetap</span><span className="font-mono text-destructive">-{formatRupiah(result.fixedFee)}</span></div>}
                                    <div className="flex justify-between items-center rounded-lg bg-destructive/10 px-3 py-2"><span className="font-medium flex items-center gap-1"><ArrowDown className="h-3.5 w-3.5 text-destructive" />Total Potongan</span><span className="font-mono font-bold text-destructive">-{formatRupiah(result.totalDeductions)}</span></div>
                                    <Separator />
                                    <div className={`flex justify-between items-center rounded-xl p-4 ${result.netProfit >= 0 ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-destructive/10 border border-destructive/20"}`}>
                                        <div>
                                            <p className="text-xs text-muted-foreground mb-0.5">Profit Bersih</p>
                                            <p className={`text-2xl font-bold font-mono ${result.netProfit >= 0 ? "text-emerald-600" : "text-destructive"}`}>{result.netProfit >= 0 ? "+" : ""}{formatRupiah(result.netProfit)}</p>
                                        </div>
                                        <Badge variant="secondary" className="text-sm font-mono">{result.profitMargin.toFixed(2)}%</Badge>
                                    </div>
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
