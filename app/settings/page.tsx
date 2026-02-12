"use client"

export const dynamic = "force-dynamic"

import { useEffect, useState } from "react"
import {
    Save,
    Loader2,
    RotateCcw,
    Shield,
    Percent,
    Coins,
    AlertCircle,
    CheckCircle2,
} from "lucide-react"
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

export default function SettingsPage() {
    const [adminFee, setAdminFee] = useState("4.0")
    const [serviceFee, setServiceFee] = useState("4.0")
    const [fixedFee, setFixedFee] = useState("0")
    const [settingsId, setSettingsId] = useState<string | null>(null)
    const [saving, setSaving] = useState(false)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function loadSettings() {
            try {
                const { data } = await supabase
                    .from("settings")
                    .select("*")
                    .limit(1)
                    .single()
                if (data) {
                    setSettingsId(data.id)
                    setAdminFee(String(data.admin_fee_percent))
                    setServiceFee(String(data.service_fee_percent))
                    setFixedFee(String(data.fixed_fee))
                }
            } catch {
                // silently fail
            } finally {
                setLoading(false)
            }
        }
        loadSettings()
    }, [])

    async function handleSave() {
        setSaving(true)
        try {
            const payload = {
                admin_fee_percent: parseFloat(adminFee) || 0,
                service_fee_percent: parseFloat(serviceFee) || 0,
                fixed_fee: parseFloat(fixedFee) || 0,
                updated_at: new Date().toISOString(),
            }

            if (settingsId) {
                const { error } = await supabase
                    .from("settings")
                    .update(payload)
                    .eq("id", settingsId)
                if (error) throw error
            } else {
                const { data, error } = await supabase
                    .from("settings")
                    .insert(payload)
                    .select()
                    .single()
                if (error) throw error
                if (data) setSettingsId(data.id)
            }

            toast.success("Settings berhasil disimpan!", {
                icon: <CheckCircle2 className="h-4 w-4" />,
            })
        } catch (err) {
            console.error(err)
            toast.error("Gagal menyimpan settings", {
                icon: <AlertCircle className="h-4 w-4" />,
            })
        } finally {
            setSaving(false)
        }
    }

    function handleReset() {
        setAdminFee("4.0")
        setServiceFee("4.0")
        setFixedFee("0")
        toast.info("Reset ke nilai default")
    }

    const totalFee =
        (parseFloat(adminFee) || 0) + (parseFloat(serviceFee) || 0)

    if (loading) {
        return (
            <div className="space-y-6 max-w-2xl">
                <div className="h-8 w-32 rounded-lg shimmer-bg" />
                <div className="h-4 w-64 rounded-lg shimmer-bg" />
                <div className="h-[420px] rounded-xl shimmer-bg" />
            </div>
        )
    }

    return (
        <div className="space-y-8 max-w-2xl animate-fade-in">
            {/* Page Header */}
            <div>
                <div className="flex items-center gap-2 mb-1">
                    <Shield className="h-5 w-5 text-primary" />
                    <span className="text-sm font-medium text-primary">Konfigurasi</span>
                </div>
                <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
                    Settings
                </h1>
                <p className="text-muted-foreground mt-1.5 text-base">
                    Konfigurasi biaya Shopee yang berlaku untuk semua kalkulasi
                </p>
            </div>

            {/* Fee Configuration */}
            <Card className="border-0 shadow-lg overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-primary/5 via-primary/3 to-transparent pb-6">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-primary/25">
                            <Percent className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <CardTitle>Biaya Shopee</CardTitle>
                            <CardDescription>
                                Persentase biaya yang dipotong Shopee per transaksi
                            </CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                    <div className="grid gap-5 sm:grid-cols-2">
                        {/* Admin Fee */}
                        <div className="space-y-2.5">
                            <Label
                                htmlFor="admin-fee"
                                className="flex items-center gap-2 text-sm"
                            >
                                <div className="h-2 w-2 rounded-full gradient-primary" />
                                Biaya Admin (%)
                            </Label>
                            <Input
                                id="admin-fee"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={adminFee}
                                onChange={(e) => setAdminFee(e.target.value)}
                                placeholder="4.0"
                                className="h-11 rounded-xl text-base font-mono"
                            />
                            <p className="text-xs text-muted-foreground pl-1">
                                Potongan admin Shopee per transaksi
                            </p>
                        </div>

                        {/* Service Fee */}
                        <div className="space-y-2.5">
                            <Label
                                htmlFor="service-fee"
                                className="flex items-center gap-2 text-sm"
                            >
                                <div className="h-2 w-2 rounded-full gradient-blue" />
                                Biaya Layanan (%)
                            </Label>
                            <Input
                                id="service-fee"
                                type="number"
                                step="0.1"
                                min="0"
                                max="100"
                                value={serviceFee}
                                onChange={(e) => setServiceFee(e.target.value)}
                                placeholder="4.0"
                                className="h-11 rounded-xl text-base font-mono"
                            />
                            <p className="text-xs text-muted-foreground pl-1">
                                Gratis Ongkir Xtra / Cashback
                            </p>
                        </div>
                    </div>

                    {/* Fixed Fee */}
                    <div className="space-y-2.5">
                        <Label
                            htmlFor="fixed-fee"
                            className="flex items-center gap-2 text-sm"
                        >
                            <div className="h-2 w-2 rounded-full gradient-amber" />
                            Biaya Tetap (Rp)
                        </Label>
                        <div className="relative">
                            <Coins className="absolute left-3 top-3.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                id="fixed-fee"
                                type="number"
                                step="100"
                                min="0"
                                value={fixedFee}
                                onChange={(e) => setFixedFee(e.target.value)}
                                placeholder="0"
                                className="h-11 rounded-xl text-base font-mono pl-10"
                            />
                        </div>
                        <p className="text-xs text-muted-foreground pl-1">
                            Biaya tetap per transaksi (jika ada)
                        </p>
                    </div>

                    <Separator />

                    {/* Summary Card */}
                    <div className="rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent p-5 border border-primary/10">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-semibold">
                                Total Potongan Persentase
                            </span>
                            <span className="text-2xl font-bold text-gradient">
                                {totalFee.toFixed(2)}%
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="inline-flex items-center gap-1.5 text-xs bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
                                <div className="h-1.5 w-1.5 rounded-full gradient-primary" />
                                Admin {adminFee}%
                            </span>
                            <span className="text-xs text-muted-foreground">+</span>
                            <span className="inline-flex items-center gap-1.5 text-xs bg-blue-500/10 text-blue-600 rounded-full px-2.5 py-1 font-medium">
                                <div className="h-1.5 w-1.5 rounded-full gradient-blue" />
                                Layanan {serviceFee}%
                            </span>
                            {parseFloat(fixedFee) > 0 && (
                                <>
                                    <span className="text-xs text-muted-foreground">+</span>
                                    <span className="inline-flex items-center gap-1.5 text-xs bg-amber-500/10 text-amber-600 rounded-full px-2.5 py-1 font-medium">
                                        <div className="h-1.5 w-1.5 rounded-full gradient-amber" />
                                        Rp {parseInt(fixedFee).toLocaleString("id-ID")}
                                    </span>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3 pt-2">
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="flex-1 h-11 rounded-xl shadow-lg shadow-primary/25 gap-2 text-base"
                        >
                            {saving ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="h-4 w-4" />
                            )}
                            {saving ? "Menyimpan..." : "Simpan Settings"}
                        </Button>
                        <Button
                            variant="outline"
                            onClick={handleReset}
                            className="h-11 rounded-xl gap-2"
                        >
                            <RotateCcw className="h-4 w-4" />
                            Reset
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
