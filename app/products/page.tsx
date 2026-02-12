"use client"

export const dynamic = "force-dynamic"

import { useEffect, useState, useMemo, useCallback } from "react"
import { Plus, Search, Pencil, Trash2, Package, Loader2, X, AlertCircle, ShoppingCart, History, TrendingUp, Eye, Minus, ArrowDown } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"
import { supabase } from "@/lib/supabase"
import { calculateSellingPrice, calculateBreakdown } from "@/lib/calculations"
import { formatRupiah } from "@/lib/format"
import type { Product, Settings, Sale } from "@/lib/types"
import { toast } from "sonner"

const emptyForm = { name: "", sku: "", stock: "0", hpp: "", target_profit: "", profit_type: "rupiah" as "rupiah" | "percentage" }
const emptySaleForm = { quantity: "1", notes: "" }

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [settings, setSettings] = useState<Settings | null>(null)
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState("")
    // Product dialog
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editingId, setEditingId] = useState<string | null>(null)
    const [form, setForm] = useState(emptyForm)
    const [saving, setSaving] = useState(false)
    const [deleteId, setDeleteId] = useState<string | null>(null)
    // Sale dialog
    const [saleDialogOpen, setSaleDialogOpen] = useState(false)
    const [saleProduct, setSaleProduct] = useState<Product | null>(null)
    const [saleForm, setSaleForm] = useState(emptySaleForm)
    const [saleSaving, setSaleSaving] = useState(false)
    // Sales history
    const [salesDialogOpen, setSalesDialogOpen] = useState(false)
    const [salesHistory, setSalesHistory] = useState<Sale[]>([])
    const [salesProduct, setSalesProduct] = useState<Product | null>(null)
    const [salesLoading, setSalesLoading] = useState(false)
    // Detail dialog
    const [detailProduct, setDetailProduct] = useState<Product | null>(null)
    const [detailDialogOpen, setDetailDialogOpen] = useState(false)
    const [detailSales, setDetailSales] = useState<Sale[]>([])
    const [detailSalesLoading, setDetailSalesLoading] = useState(false)

    const loadData = useCallback(async () => {
        try {
            const [{ data: p }, { data: s }] = await Promise.all([
                supabase.from("products").select("*").order("created_at", { ascending: false }),
                supabase.from("settings").select("*").limit(1).single(),
            ])
            setProducts(p || [])
            setSettings(s)
        } catch { /* */ } finally { setLoading(false) }
    }, [])

    useEffect(() => { loadData() }, [loadData])

    const computedSellingPrice = useMemo(() => {
        if (!settings || !form.hpp) return 0
        return calculateSellingPrice(parseFloat(form.hpp) || 0, parseFloat(form.target_profit) || 0, form.profit_type, settings.admin_fee_percent, settings.service_fee_percent, settings.fixed_fee)
    }, [form.hpp, form.target_profit, form.profit_type, settings])

    const filtered = useMemo(() => {
        if (!search.trim()) return products
        const q = search.toLowerCase()
        return products.filter((p) => p.name.toLowerCase().includes(q) || (p.sku && p.sku.toLowerCase().includes(q)))
    }, [products, search])

    // Sale calculation preview
    const salePreview = useMemo(() => {
        if (!saleProduct || !settings) return null
        const qty = parseInt(saleForm.quantity) || 0
        if (qty <= 0) return null
        const bd = calculateBreakdown(saleProduct.selling_price, saleProduct.hpp, settings.admin_fee_percent, settings.service_fee_percent, settings.fixed_fee)
        return {
            qty,
            unitProfit: bd.netProfit,
            totalRevenue: saleProduct.selling_price * qty,
            totalHpp: saleProduct.hpp * qty,
            totalProfit: bd.netProfit * qty,
        }
    }, [saleProduct, saleForm.quantity, settings])

    function openAdd() { setEditingId(null); setForm(emptyForm); setDialogOpen(true) }
    function openEdit(p: Product) {
        setEditingId(p.id); setForm({ name: p.name, sku: p.sku || "", stock: String(p.stock), hpp: String(p.hpp), target_profit: String(p.target_profit), profit_type: p.profit_type }); setDialogOpen(true)
    }
    function openSale(p: Product) { setSaleProduct(p); setSaleForm(emptySaleForm); setSaleDialogOpen(true) }

    async function openSalesHistory(p: Product) {
        setSalesProduct(p); setSalesDialogOpen(true); setSalesLoading(true)
        try {
            const { data } = await supabase.from("sales").select("*").eq("product_id", p.id).order("created_at", { ascending: false }).limit(20)
            setSalesHistory(data || [])
        } catch { setSalesHistory([]) } finally { setSalesLoading(false) }
    }

    async function openDetail(p: Product) {
        setDetailProduct(p); setDetailDialogOpen(true); setDetailSalesLoading(true)
        try {
            const { data } = await supabase.from("sales").select("*").eq("product_id", p.id).order("created_at", { ascending: false }).limit(10)
            setDetailSales(data || [])
        } catch { setDetailSales([]) } finally { setDetailSalesLoading(false) }
    }

    async function handleSave() {
        if (!form.name.trim()) { toast.error("Nama produk wajib diisi"); return }
        if (!form.hpp || parseFloat(form.hpp) <= 0) { toast.error("HPP harus lebih dari 0"); return }
        setSaving(true)
        try {
            const payload = { name: form.name.trim(), sku: form.sku.trim() || null, stock: parseInt(form.stock) || 0, hpp: parseFloat(form.hpp), target_profit: parseFloat(form.target_profit) || 0, profit_type: form.profit_type, selling_price: computedSellingPrice, updated_at: new Date().toISOString() }
            if (editingId) {
                const { error } = await supabase.from("products").update(payload).eq("id", editingId)
                if (error) throw error; toast.success("Produk berhasil diperbarui")
            } else {
                const { error } = await supabase.from("products").insert(payload)
                if (error) throw error; toast.success("Produk berhasil ditambahkan")
            }
            setDialogOpen(false); setEditingId(null); setForm(emptyForm); loadData()
        } catch (err) { console.error(err); toast.error("Gagal menyimpan produk") } finally { setSaving(false) }
    }

    async function handleSale() {
        if (!saleProduct || !salePreview) return
        const qty = salePreview.qty
        if (qty > saleProduct.stock) { toast.error(`Stok tidak cukup! Tersedia: ${saleProduct.stock}`); return }
        setSaleSaving(true)
        try {
            // Insert sale record
            const { error: saleError } = await supabase.from("sales").insert({
                product_id: saleProduct.id,
                quantity: qty,
                selling_price: saleProduct.selling_price,
                hpp: saleProduct.hpp,
                total_revenue: salePreview.totalRevenue,
                total_hpp: salePreview.totalHpp,
                total_profit: salePreview.totalProfit,
                notes: saleForm.notes.trim() || null,
            })
            if (saleError) throw saleError

            // Update stock (total_sold update may fail if column doesn't exist yet)
            const updatePayload: Record<string, unknown> = {
                stock: saleProduct.stock - qty,
                updated_at: new Date().toISOString(),
            }
            // Try with total_sold first
            const { error: updateError } = await supabase.from("products").update({
                ...updatePayload,
                total_sold: (saleProduct.total_sold || 0) + qty,
            }).eq("id", saleProduct.id)
            // If total_sold column doesn't exist, retry without it
            if (updateError) {
                const { error: retryError } = await supabase.from("products").update(updatePayload).eq("id", saleProduct.id)
                if (retryError) throw retryError
            }

            toast.success(`${qty} unit ${saleProduct.name} terjual!`)
            setSaleDialogOpen(false); setSaleProduct(null); setSaleForm(emptySaleForm); loadData()
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : (err && typeof err === "object" && "message" in err) ? String((err as { message: string }).message) : "Unknown error"
            console.error("Sale error:", err)
            toast.error(`Gagal mencatat penjualan: ${msg}`)
        } finally { setSaleSaving(false) }
    }

    async function handleDelete(id: string) {
        try {
            const { error } = await supabase.from("products").delete().eq("id", id)
            if (error) throw error; toast.success("Produk dihapus"); setDeleteId(null); loadData()
        } catch { toast.error("Gagal menghapus produk") }
    }

    if (loading) return (
        <div className="space-y-6">
            <div className="h-8 w-40 rounded-lg shimmer-bg" />
            <div className="h-4 w-64 rounded-lg shimmer-bg" />
            <div className="h-96 rounded-xl shimmer-bg" />
        </div>
    )

    return (
        <div className="space-y-5 sm:space-y-8 animate-fade-in">
            {/* Header */}
            <div className="flex items-end justify-between gap-3">
                <div>
                    <div className="flex items-center gap-1.5 mb-0.5"><Package className="h-4 w-4 text-primary" /><span className="text-xs font-medium text-primary">Manajemen</span></div>
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">Produk</h1>
                    <p className="text-muted-foreground mt-0.5 text-sm">Kelola produk & penjualan</p>
                </div>
                <Button onClick={openAdd} size="sm" className="gap-1.5 rounded-xl shadow-lg shadow-primary/25 h-9 px-3 sm:h-11 sm:px-5 shrink-0 text-xs sm:text-sm">
                    <Plus className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Tambah</span> Produk
                </Button>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau SKU..." className="pl-10 h-11 rounded-xl" />
            </div>

            {/* Empty state */}
            {filtered.length === 0 && (
                <Card className="border-0 shadow-lg overflow-hidden">
                    <CardContent className="p-0">
                        <div className="text-center py-16 text-muted-foreground">
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted"><Package className="h-8 w-8 opacity-40" /></div>
                            <p className="font-medium text-foreground/80">{search ? "Tidak ditemukan" : "Belum ada produk"}</p>
                            <p className="text-sm mt-1">{search ? "Coba kata kunci lain" : "Tambahkan produk pertama Anda"}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ===== MOBILE: Card List ===== */}
            {filtered.length > 0 && (
                <div className="space-y-3 lg:hidden">
                    {filtered.map((p) => {
                        const bd = settings ? calculateBreakdown(p.selling_price, p.hpp, settings.admin_fee_percent, settings.service_fee_percent, settings.fixed_fee) : null
                        return (
                            <Card key={p.id} className="border-0 shadow-md overflow-hidden">
                                <CardContent className="p-0">
                                    {/* Tappable main area */}
                                    <div className="p-3.5 cursor-pointer active:bg-muted/30 transition-colors" onClick={() => openDetail(p)}>
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-sm">{p.name.charAt(0).toUpperCase()}</div>
                                            <div className="flex-1 min-w-0">
                                                <div className="font-semibold text-sm truncate">{p.name}</div>
                                                {p.sku && <div className="text-[11px] text-muted-foreground font-mono">SKU: {p.sku}</div>}
                                                <div className="flex items-center gap-3 mt-2">
                                                    <div>
                                                        <div className="text-[10px] text-muted-foreground uppercase">Harga Jual</div>
                                                        <div className="font-mono text-sm font-bold">{formatRupiah(p.selling_price)}</div>
                                                    </div>
                                                    <div className="h-6 w-px bg-border" />
                                                    <div>
                                                        <div className="text-[10px] text-muted-foreground uppercase">HPP</div>
                                                        <div className="font-mono text-sm text-muted-foreground">{formatRupiah(p.hpp)}</div>
                                                    </div>
                                                    <div className="h-6 w-px bg-border" />
                                                    <div>
                                                        <div className="text-[10px] text-muted-foreground uppercase">Profit</div>
                                                        {bd && <div className={`font-mono text-sm font-semibold ${bd.netProfit >= 0 ? "text-emerald-600" : "text-destructive"}`}>{bd.netProfit >= 0 ? "+" : ""}{formatRupiah(bd.netProfit)}</div>}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    {/* Footer: badges + actions */}
                                    <div className="flex items-center justify-between px-3.5 py-2 bg-muted/30 border-t">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={p.stock > 0 ? "outline" : "destructive"} className="font-mono text-[10px] h-5 px-1.5">Stok: {p.stock}</Badge>
                                            <Badge variant="secondary" className="font-mono text-[10px] h-5 px-1.5 bg-emerald-500/10 text-emerald-600 border-emerald-500/20">Jual: {p.total_sold || 0}</Badge>
                                        </div>
                                        <div className="flex gap-0.5">
                                            <Button variant="ghost" size="icon" onClick={() => openSale(p)} disabled={p.stock <= 0} className="h-7 w-7 rounded-lg hover:bg-emerald-500/10 hover:text-emerald-600" title="Catat Penjualan"><ShoppingCart className="h-3 w-3" /></Button>
                                            <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="h-7 w-7 rounded-lg hover:bg-primary/10 hover:text-primary" title="Edit"><Pencil className="h-3 w-3" /></Button>
                                            {deleteId === p.id ? (
                                                <div className="flex gap-0.5">
                                                    <Button variant="destructive" size="icon" onClick={() => handleDelete(p.id)} className="h-7 w-7 rounded-lg"><Trash2 className="h-3 w-3" /></Button>
                                                    <Button variant="ghost" size="icon" onClick={() => setDeleteId(null)} className="h-7 w-7 rounded-lg"><X className="h-3 w-3" /></Button>
                                                </div>
                                            ) : (
                                                <Button variant="ghost" size="icon" onClick={() => setDeleteId(p.id)} className="h-7 w-7 rounded-lg hover:bg-destructive/10 hover:text-destructive" title="Hapus"><Trash2 className="h-3 w-3" /></Button>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )
                    })}
                </div>
            )}

            {/* ===== DESKTOP: Table ===== */}
            {filtered.length > 0 && (
                <Card className="border-0 shadow-lg overflow-hidden hidden lg:block">
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50 hover:bg-muted/50">
                                        <TableHead className="font-semibold">Produk</TableHead>
                                        <TableHead className="font-semibold text-right">HPP</TableHead>
                                        <TableHead className="font-semibold text-right">Harga Jual</TableHead>
                                        <TableHead className="font-semibold text-right">Profit/Unit</TableHead>
                                        <TableHead className="font-semibold text-center">Stok</TableHead>
                                        <TableHead className="font-semibold text-center">Terjual</TableHead>
                                        <TableHead className="font-semibold text-right">Aksi</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filtered.map((p) => {
                                        const bd = settings ? calculateBreakdown(p.selling_price, p.hpp, settings.admin_fee_percent, settings.service_fee_percent, settings.fixed_fee) : null
                                        return (
                                            <TableRow key={p.id} className="group hover:bg-primary/[0.02]">
                                                <TableCell>
                                                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => openDetail(p)}>
                                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-xs">{p.name.charAt(0).toUpperCase()}</div>
                                                        <div><div className="font-semibold text-sm hover:text-primary transition-colors">{p.name}</div>{p.sku && <div className="text-xs text-muted-foreground font-mono">{p.sku}</div>}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-right font-mono text-sm">{formatRupiah(p.hpp)}</TableCell>
                                                <TableCell className="text-right font-mono text-sm font-semibold">{formatRupiah(p.selling_price)}</TableCell>
                                                <TableCell className="text-right">
                                                    {bd && (
                                                        <div className="flex flex-col items-end gap-0.5">
                                                            <span className={`font-mono text-sm font-semibold ${bd.netProfit >= 0 ? "text-emerald-600" : "text-destructive"}`}>{bd.netProfit >= 0 ? "+" : ""}{formatRupiah(bd.netProfit)}</span>
                                                            <span className="text-[11px] text-muted-foreground font-mono">{bd.profitMargin.toFixed(2)}%</span>
                                                        </div>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant={p.stock > 0 ? "outline" : "destructive"} className="font-mono">{p.stock}</Badge>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="secondary" className="font-mono bg-emerald-500/10 text-emerald-600 border-emerald-500/20">{p.total_sold || 0}</Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <Button variant="ghost" size="icon" onClick={() => openDetail(p)} className="h-8 w-8 rounded-lg hover:bg-violet-500/10 hover:text-violet-600" title="Detail Produk"><Eye className="h-3.5 w-3.5" /></Button>
                                                        <Button variant="ghost" size="icon" onClick={() => openSale(p)} disabled={p.stock <= 0} className="h-8 w-8 rounded-lg hover:bg-emerald-500/10 hover:text-emerald-600" title="Catat Penjualan"><ShoppingCart className="h-3.5 w-3.5" /></Button>
                                                        <Button variant="ghost" size="icon" onClick={() => openSalesHistory(p)} className="h-8 w-8 rounded-lg hover:bg-blue-500/10 hover:text-blue-600" title="Riwayat Penjualan"><History className="h-3.5 w-3.5" /></Button>
                                                        <Button variant="ghost" size="icon" onClick={() => openEdit(p)} className="h-8 w-8 rounded-lg hover:bg-primary/10 hover:text-primary"><Pencil className="h-3.5 w-3.5" /></Button>
                                                        {deleteId === p.id ? (
                                                            <div className="flex gap-1">
                                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(p.id)} className="h-8 w-8 rounded-lg"><Trash2 className="h-3.5 w-3.5" /></Button>
                                                                <Button variant="ghost" size="icon" onClick={() => setDeleteId(null)} className="h-8 w-8 rounded-lg"><X className="h-3.5 w-3.5" /></Button>
                                                            </div>
                                                        ) : (
                                                            <Button variant="ghost" size="icon" onClick={() => setDeleteId(p.id)} className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )
                                    })}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ===== PRODUCT DIALOG ===== */}
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent className="sm:max-w-lg rounded-2xl">
                    <DialogHeader><DialogTitle className="text-xl">{editingId ? "Edit Produk" : "Tambah Produk Baru"}</DialogTitle></DialogHeader>
                    <div className="space-y-4 mt-2">
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2"><Label>Nama Produk *</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nama produk" className="rounded-xl" /></div>
                            <div className="space-y-2"><Label>SKU</Label><Input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="Optional" className="rounded-xl" /></div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2"><Label>HPP / Modal (Rp) *</Label><Input type="number" min="0" value={form.hpp} onChange={(e) => setForm({ ...form, hpp: e.target.value })} placeholder="50000" className="rounded-xl font-mono" /></div>
                            <div className="space-y-2"><Label>Stok</Label><Input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="rounded-xl font-mono" /></div>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-2">
                                <Label>Tipe Profit</Label>
                                <Select value={form.profit_type} onValueChange={(v) => setForm({ ...form, profit_type: v as "rupiah" | "percentage" })}>
                                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="rupiah">💰 Rupiah</SelectItem>
                                        <SelectItem value="percentage">📊 Persentase</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2"><Label>Target Profit {form.profit_type === "rupiah" ? "(Rp)" : "(%)"}</Label><Input type="number" min="0" value={form.target_profit} onChange={(e) => setForm({ ...form, target_profit: e.target.value })} placeholder={form.profit_type === "rupiah" ? "10000" : "20"} className="rounded-xl font-mono" /></div>
                        </div>
                        {computedSellingPrice > 0 && (
                            <div className="rounded-xl gradient-primary p-4 text-center shadow-lg shadow-primary/25">
                                <p className="text-xs text-white/80 uppercase tracking-wider mb-0.5">Harga Jual</p>
                                <p className="text-2xl font-bold text-white">{formatRupiah(computedSellingPrice)}</p>
                            </div>
                        )}
                        {!settings && (
                            <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 flex items-start gap-2">
                                <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                                <p className="text-xs text-amber-700">Atur biaya Shopee di halaman Settings terlebih dahulu</p>
                            </div>
                        )}
                        <Button onClick={handleSave} disabled={saving} className="w-full h-11 rounded-xl shadow-lg shadow-primary/25 gap-2">
                            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                            {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Produk"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ===== SALE DIALOG ===== */}
            <Dialog open={saleDialogOpen} onOpenChange={setSaleDialogOpen}>
                <DialogContent className="sm:max-w-md rounded-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <ShoppingCart className="h-5 w-5 text-emerald-600" /> Catat Penjualan
                        </DialogTitle>
                    </DialogHeader>
                    {saleProduct && (
                        <div className="space-y-4 mt-2">
                            {/* Product info */}
                            <div className="rounded-xl bg-muted/50 p-4">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold">{saleProduct.name.charAt(0).toUpperCase()}</div>
                                    <div>
                                        <p className="font-semibold">{saleProduct.name}</p>
                                        <p className="text-sm text-muted-foreground">Harga jual: {formatRupiah(saleProduct.selling_price)} • Stok: <span className="font-mono font-semibold">{saleProduct.stock}</span></p>
                                    </div>
                                </div>
                            </div>

                            {/* Quantity */}
                            <div className="space-y-2">
                                <Label>Jumlah Terjual *</Label>
                                <Input type="number" min="1" max={saleProduct.stock} value={saleForm.quantity} onChange={(e) => setSaleForm({ ...saleForm, quantity: e.target.value })} className="rounded-xl font-mono text-lg h-12" />
                                {parseInt(saleForm.quantity) > saleProduct.stock && (
                                    <p className="text-xs text-destructive flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Stok tidak cukup (tersedia {saleProduct.stock})</p>
                                )}
                            </div>

                            {/* Notes */}
                            <div className="space-y-2">
                                <Label>Catatan (opsional)</Label>
                                <Input value={saleForm.notes} onChange={(e) => setSaleForm({ ...saleForm, notes: e.target.value })} placeholder="Contoh: Shopee Live, Flash Sale" className="rounded-xl" />
                            </div>

                            {/* Sale Preview */}
                            {salePreview && (
                                <div className="space-y-3 rounded-xl border p-4">
                                    <p className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> Ringkasan Penjualan</p>
                                    <Separator />
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between"><span className="text-muted-foreground">Jumlah</span><span className="font-mono font-medium">{salePreview.qty} unit</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Total Pendapatan</span><span className="font-mono font-medium">{formatRupiah(salePreview.totalRevenue)}</span></div>
                                        <div className="flex justify-between"><span className="text-muted-foreground">Total Modal</span><span className="font-mono">{formatRupiah(salePreview.totalHpp)}</span></div>
                                        <Separator />
                                        <div className="flex justify-between items-center">
                                            <span className="font-semibold">Total Profit</span>
                                            <span className={`font-mono font-bold text-lg ${salePreview.totalProfit >= 0 ? "text-emerald-600" : "text-destructive"}`}>
                                                {salePreview.totalProfit >= 0 ? "+" : ""}{formatRupiah(salePreview.totalProfit)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Sisa Stok</span>
                                            <span className="font-mono">{saleProduct.stock - salePreview.qty}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <Button onClick={handleSale} disabled={saleSaving || !salePreview || parseInt(saleForm.quantity) > saleProduct.stock} className="w-full h-11 rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-600/25">
                                {saleSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" />}
                                {saleSaving ? "Menyimpan..." : "Simpan Penjualan"}
                            </Button>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ===== SALES HISTORY DIALOG ===== */}
            <Dialog open={salesDialogOpen} onOpenChange={setSalesDialogOpen}>
                <DialogContent className="sm:max-w-lg rounded-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <History className="h-5 w-5 text-blue-600" /> Riwayat Penjualan
                        </DialogTitle>
                    </DialogHeader>
                    {salesProduct && (
                        <div className="space-y-4 mt-2">
                            <div className="rounded-xl bg-muted/50 p-3 flex items-center gap-3">
                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-sm">{salesProduct.name.charAt(0).toUpperCase()}</div>
                                <p className="font-semibold">{salesProduct.name}</p>
                                <Badge variant="secondary" className="ml-auto font-mono">Total: {salesProduct.total_sold || 0} terjual</Badge>
                            </div>
                            {salesLoading ? (
                                <div className="text-center py-8"><Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" /></div>
                            ) : salesHistory.length === 0 ? (
                                <div className="text-center py-8 text-muted-foreground">
                                    <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-40" />
                                    <p className="text-sm">Belum ada riwayat penjualan</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {salesHistory.map((sale) => (
                                        <div key={sale.id} className="rounded-xl border p-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="outline" className="font-mono text-xs">{sale.quantity} unit</Badge>
                                                    <span className="text-xs text-muted-foreground">
                                                        {new Date(sale.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}
                                                    </span>
                                                </div>
                                                {sale.notes && <p className="text-xs text-muted-foreground mt-1">{sale.notes}</p>}
                                            </div>
                                            <div className="text-right">
                                                <p className="font-mono text-sm font-semibold text-emerald-600">+{formatRupiah(sale.total_profit)}</p>
                                                <p className="text-xs text-muted-foreground font-mono">{formatRupiah(sale.total_revenue)}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* ===== PRODUCT DETAIL DIALOG ===== */}
            <Dialog open={detailDialogOpen} onOpenChange={setDetailDialogOpen}>
                <DialogContent className="sm:max-w-lg rounded-2xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl flex items-center gap-2">
                            <Eye className="h-5 w-5 text-violet-600" /> Detail Produk
                        </DialogTitle>
                    </DialogHeader>
                    {detailProduct && settings && (() => {
                        const bd = calculateBreakdown(detailProduct.selling_price, detailProduct.hpp, settings.admin_fee_percent, settings.service_fee_percent, settings.fixed_fee)
                        const totalSalesProfit = detailSales.reduce((s, sale) => s + sale.total_profit, 0)
                        const totalSalesRevenue = detailSales.reduce((s, sale) => s + sale.total_revenue, 0)
                        return (
                            <div className="space-y-4 mt-2">
                                {/* Product header */}
                                <div className="rounded-xl bg-muted/50 p-4">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary font-bold text-lg">{detailProduct.name.charAt(0).toUpperCase()}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="font-bold text-lg">{detailProduct.name}</div>
                                            {detailProduct.sku && <div className="text-xs text-muted-foreground font-mono">SKU: {detailProduct.sku}</div>}
                                            <div className="text-xs text-muted-foreground mt-0.5">Dibuat: {new Date(detailProduct.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Selling price hero */}
                                <div className="rounded-xl gradient-primary p-4 text-center shadow-lg shadow-primary/25">
                                    <div className="text-xs text-white/80 uppercase tracking-wider mb-0.5">Harga Jual</div>
                                    <div className="text-2xl font-bold text-white">{formatRupiah(detailProduct.selling_price)}</div>
                                </div>

                                {/* Price breakdown */}
                                <div className="rounded-xl border p-4 space-y-3">
                                    <div className="text-sm font-semibold">Rincian Harga</div>
                                    <Separator />
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">HPP (Modal)</span>
                                            <span className="font-mono font-medium">{formatRupiah(detailProduct.hpp)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-muted-foreground">Target Profit</span>
                                            <span className="font-mono">{detailProduct.profit_type === "rupiah" ? formatRupiah(detailProduct.target_profit) : `${detailProduct.target_profit}%`}</span>
                                        </div>
                                        <Separator />
                                        <div className="flex justify-between items-center text-destructive/80">
                                            <span className="flex items-center gap-1.5"><Minus className="h-3 w-3" /> Admin Fee ({settings.admin_fee_percent}%)</span>
                                            <span className="font-mono">-{formatRupiah(bd.adminFee)}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-destructive/80">
                                            <span className="flex items-center gap-1.5"><Minus className="h-3 w-3" /> Service Fee ({settings.service_fee_percent}%)</span>
                                            <span className="font-mono">-{formatRupiah(bd.serviceFee)}</span>
                                        </div>
                                        {bd.fixedFee > 0 && (
                                            <div className="flex justify-between items-center text-destructive/80">
                                                <span className="flex items-center gap-1.5"><Minus className="h-3 w-3" /> Biaya Tetap</span>
                                                <span className="font-mono">-{formatRupiah(bd.fixedFee)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between items-center text-muted-foreground">
                                            <span className="flex items-center gap-1.5"><ArrowDown className="h-3 w-3" /> Total Potongan</span>
                                            <span className="font-mono">-{formatRupiah(bd.totalDeductions)}</span>
                                        </div>
                                        <Separator />
                                        <div className={`flex justify-between items-center font-semibold rounded-lg p-2 -mx-2 ${bd.netProfit >= 0 ? "bg-emerald-500/10 text-emerald-700" : "bg-destructive/10 text-destructive"}`}>
                                            <span>Profit Bersih / Unit</span>
                                            <span className="font-mono text-lg">{bd.netProfit >= 0 ? "+" : ""}{formatRupiah(bd.netProfit)}</span>
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Profit Margin</span>
                                            <span className="font-mono">{bd.profitMargin.toFixed(2)}%</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Stock & Sales */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl border p-3 text-center">
                                        <div className="text-xs text-muted-foreground mb-1">Stok Tersedia</div>
                                        <div className={`text-2xl font-bold font-mono ${detailProduct.stock > 0 ? "text-foreground" : "text-destructive"}`}>{detailProduct.stock}</div>
                                    </div>
                                    <div className="rounded-xl border p-3 text-center">
                                        <div className="text-xs text-muted-foreground mb-1">Total Terjual</div>
                                        <div className="text-2xl font-bold font-mono text-emerald-600">{detailProduct.total_sold || 0}</div>
                                    </div>
                                </div>

                                {/* Sales summary */}
                                {!detailSalesLoading && detailSales.length > 0 && (
                                    <div className="rounded-xl border p-4 space-y-3">
                                        <div className="text-sm font-semibold flex items-center gap-2"><TrendingUp className="h-4 w-4 text-emerald-600" /> Ringkasan Penjualan</div>
                                        <Separator />
                                        <div className="space-y-2 text-sm">
                                            <div className="flex justify-between"><span className="text-muted-foreground">Jumlah Transaksi</span><span className="font-mono font-medium">{detailSales.length}</span></div>
                                            <div className="flex justify-between"><span className="text-muted-foreground">Total Pendapatan</span><span className="font-mono font-medium">{formatRupiah(totalSalesRevenue)}</span></div>
                                            <div className="flex justify-between font-semibold text-emerald-600"><span>Total Profit</span><span className="font-mono">+{formatRupiah(totalSalesProfit)}</span></div>
                                        </div>
                                    </div>
                                )}
                                {detailSalesLoading && <div className="text-center py-4"><Loader2 className="h-5 w-5 animate-spin mx-auto text-muted-foreground" /></div>}

                                {/* Action buttons */}
                                <div className="flex gap-2">
                                    <Button onClick={() => { setDetailDialogOpen(false); openSale(detailProduct) }} disabled={detailProduct.stock <= 0} className="flex-1 h-10 rounded-xl gap-2 bg-emerald-600 hover:bg-emerald-700 text-sm">
                                        <ShoppingCart className="h-3.5 w-3.5" /> Catat Penjualan
                                    </Button>
                                    <Button variant="outline" onClick={() => { setDetailDialogOpen(false); openEdit(detailProduct) }} className="flex-1 h-10 rounded-xl gap-2 text-sm">
                                        <Pencil className="h-3.5 w-3.5" /> Edit
                                    </Button>
                                </div>
                            </div>
                        )
                    })()}
                </DialogContent>
            </Dialog>
        </div>
    )
}
