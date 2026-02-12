"use client"

export const dynamic = "force-dynamic"

import { useEffect, useState } from "react"
import {
  Package,
  TrendingUp,
  DollarSign,
  BarChart3,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  ShoppingCart,
  Wallet,
} from "lucide-react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { supabase } from "@/lib/supabase"
import { formatRupiah } from "@/lib/format"
import { calculateBreakdown } from "@/lib/calculations"
import type { Product, Settings, Sale } from "@/lib/types"
import Link from "next/link"

export default function DashboardPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [settings, setSettings] = useState<Settings | null>(null)
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [{ data: productsData }, { data: settingsData }, { data: salesData }] =
          await Promise.all([
            supabase
              .from("products")
              .select("*")
              .order("created_at", { ascending: false }),
            supabase.from("settings").select("*").limit(1).single(),
            supabase.from("sales").select("*").order("created_at", { ascending: false }),
          ])
        setProducts(productsData || [])
        setSettings(settingsData)
        setSales(salesData || [])
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const totalProducts = products.length
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0)
  const totalSold = sales.reduce((sum, s) => sum + s.quantity, 0)
  const totalSalesRevenue = sales.reduce((sum, s) => sum + s.total_revenue, 0)
  const totalSalesProfit = sales.reduce((sum, s) => sum + s.total_profit, 0)

  const avgMargin =
    settings && products.length > 0
      ? products.reduce((sum, p) => {
        const bd = calculateBreakdown(
          p.selling_price,
          p.hpp,
          settings.admin_fee_percent,
          settings.service_fee_percent,
          settings.fixed_fee
        )
        return sum + bd.profitMargin
      }, 0) / products.length
      : 0

  const stats = [
    {
      title: "Total Produk",
      value: totalProducts.toString(),
      description: "Produk terdaftar",
      icon: Package,
      gradient: "gradient-blue",
      shadowColor: "shadow-blue-500/20",
    },
    {
      title: "Total Stok",
      value: totalStock.toLocaleString("id-ID"),
      description: "Unit tersedia",
      icon: BarChart3,
      gradient: "gradient-success",
      shadowColor: "shadow-emerald-500/20",
    },
    {
      title: "Total Terjual",
      value: totalSold.toLocaleString("id-ID"),
      description: `${sales.length} transaksi`,
      icon: ShoppingCart,
      gradient: "gradient-primary",
      shadowColor: "shadow-primary/20",
    },
    {
      title: "Total Pendapatan",
      value: formatRupiah(totalSalesRevenue),
      description: "Dari semua penjualan",
      icon: Wallet,
      gradient: "gradient-violet",
      shadowColor: "shadow-violet-500/20",
    },
    {
      title: "Total Profit",
      value: formatRupiah(totalSalesProfit),
      description: "Keuntungan bersih",
      icon: DollarSign,
      gradient: "gradient-success",
      shadowColor: "shadow-emerald-500/20",
    },
    {
      title: "Rata-rata Margin",
      value: `${avgMargin.toFixed(2)}%`,
      description: "Profit margin rata-rata",
      icon: TrendingUp,
      gradient: "gradient-blue",
      shadowColor: "shadow-blue-500/20",
    },
  ]

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 rounded-lg shimmer-bg" />
        <div className="h-4 w-72 rounded-lg shimmer-bg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-xl shimmer-bg" />
          ))}
        </div>
        <div className="h-64 rounded-xl shimmer-bg" />
      </div>
    )
  }

  return (
    <div className="space-y-5 sm:space-y-8 animate-fade-in">
      {/* Page Header */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 mb-0.5">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-xs font-medium text-primary">Overview</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Dashboard
          </h1>
          <p className="text-muted-foreground mt-0.5 text-sm sm:text-base">
            Ringkasan performa toko Anda
          </p>
        </div>
        <Link href="/products" className="shrink-0">
          <Button size="sm" className="gap-1.5 rounded-xl shadow-lg shadow-primary/25 h-9 px-3 sm:h-11 sm:px-5 text-xs sm:text-sm">
            <Package className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Kelola</span> Produk
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {stats.map((stat, i) => (
          <Card
            key={stat.title}
            className={`card-hover relative overflow-hidden border-0 shadow-lg ${stat.shadowColor} animate-slide-up stagger-${i + 1}`}
          >
            <CardContent className="p-3 sm:p-5">
              <div className="flex items-start justify-between">
                <div className="space-y-1.5 sm:space-y-3 min-w-0 flex-1">
                  <p className="text-[11px] sm:text-sm font-medium text-muted-foreground truncate">
                    {stat.title}
                  </p>
                  <p className="text-lg sm:text-2xl font-bold tracking-tight truncate">
                    {stat.value}
                  </p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground truncate">
                    {stat.description}
                  </p>
                </div>
                <div
                  className={`flex h-8 w-8 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-lg sm:rounded-xl ${stat.gradient} shadow-lg ${stat.shadowColor}`}
                >
                  <stat.icon className="h-3.5 w-3.5 sm:h-5 sm:w-5 text-white" />
                </div>
              </div>
            </CardContent>
            <div className={`h-0.5 sm:h-1 w-full ${stat.gradient}`} />
          </Card>
        ))}
      </div>

      {/* Recent Products */}
      <Card className="border-0 shadow-lg animate-slide-up stagger-4">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-lg">Produk Terbaru</CardTitle>
              <CardDescription>
                5 produk terakhir yang ditambahkan
              </CardDescription>
            </div>
            {products.length > 0 && (
              <Link href="/products">
                <Button variant="outline" size="sm" className="gap-1.5 rounded-lg">
                  Lihat Semua
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {products.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <Package className="h-8 w-8 opacity-40" />
              </div>
              <p className="font-medium text-foreground/80">Belum ada produk</p>
              <p className="text-sm mt-1 mb-4">
                Tambahkan produk pertama Anda untuk mulai menghitung profit
              </p>
              <Link href="/products">
                <Button className="gap-2 rounded-xl">
                  <Package className="h-4 w-4" />
                  Tambah Produk
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {products.slice(0, 5).map((product, i) => {
                const bd = settings
                  ? calculateBreakdown(
                    product.selling_price,
                    product.hpp,
                    settings.admin_fee_percent,
                    settings.service_fee_percent,
                    settings.fixed_fee
                  )
                  : null
                return (
                  <div
                    key={product.id}
                    className={`group flex items-center justify-between rounded-xl border p-4 transition-all duration-200 hover:bg-muted/50 hover:border-primary/20 animate-slide-up stagger-${Math.min(i + 1, 4)}`}
                  >
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary font-bold text-sm">
                        {product.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold truncate">
                          {product.name}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-xs text-muted-foreground">
                            HPP: {formatRupiah(product.hpp)}
                          </span>
                          <span className="text-xs text-muted-foreground">→</span>
                          <span className="text-xs font-medium">
                            Jual: {formatRupiah(product.selling_price)}
                          </span>
                        </div>
                      </div>
                    </div>
                    {bd && (
                      <div className="flex items-center gap-2 ml-3">
                        <Badge
                          variant={bd.netProfit >= 0 ? "default" : "destructive"}
                          className={`font-mono text-xs ${bd.netProfit >= 0
                            ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/10"
                            : ""
                            }`}
                        >
                          {bd.netProfit >= 0 ? "+" : ""}
                          {formatRupiah(bd.netProfit)}
                        </Badge>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
