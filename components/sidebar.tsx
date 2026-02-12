"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    LayoutDashboard,
    Package,
    Calculator,
    Settings,
    Menu,
    X,
    ShoppingBag,
    Sparkles,
    LogOut,
    User,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/components/auth-context"

const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, desc: "Ringkasan & statistik" },
    { href: "/products", label: "Produk", icon: Package, desc: "Kelola produk & harga" },
    { href: "/calculator", label: "Kalkulator", icon: Calculator, desc: "Simulasi cepat" },
    { href: "/settings", label: "Settings", icon: Settings, desc: "Konfigurasi biaya" },
]

export function Sidebar() {
    const pathname = usePathname()
    const [mobileOpen, setMobileOpen] = useState(false)
    const { user, signOut } = useAuth()

    return (
        <>
            {/* ===== MOBILE: Top Header ===== */}
            <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b bg-white/80 backdrop-blur-xl px-4 lg:hidden">
                <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
                        <ShoppingBag className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-bold text-lg">My<span className="text-gradient">Shoppe</span></span>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setMobileOpen(!mobileOpen)} className="rounded-xl h-9 w-9">
                    {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                </Button>
            </header>

            {/* ===== MOBILE: Dropdown Menu ===== */}
            {mobileOpen && (
                <>
                    <div className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
                    <div className="fixed top-14 left-0 right-0 z-40 bg-white/95 backdrop-blur-xl border-b shadow-xl rounded-b-2xl p-3 lg:hidden animate-slide-up">
                        <div className="flex items-center gap-2 px-3 py-2 mb-2 rounded-xl bg-muted/50">
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10"><User className="h-3.5 w-3.5 text-primary" /></div>
                            <p className="text-xs text-muted-foreground truncate flex-1">{user?.email}</p>
                        </div>
                        <button onClick={() => { signOut(); setMobileOpen(false) }} className="flex items-center gap-3 w-full rounded-xl px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-destructive/10"><LogOut className="h-4 w-4" /></div>
                            Keluar
                        </button>
                    </div>
                </>
            )}

            {/* ===== MOBILE: Bottom Tab Bar ===== */}
            <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-xl border-t safe-area-bottom lg:hidden">
                <div className="flex items-center justify-around h-16 px-2">
                    {navItems.map((item) => {
                        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                        return (
                            <Link key={item.href} href={item.href} onClick={() => setMobileOpen(false)}
                                className={cn(
                                    "flex flex-col items-center justify-center gap-0.5 flex-1 py-1.5 rounded-xl transition-all duration-200",
                                    isActive ? "text-primary" : "text-muted-foreground"
                                )}>
                                <div className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-xl transition-all duration-200",
                                    isActive ? "gradient-primary shadow-lg shadow-primary/25 scale-110" : ""
                                )}>
                                    <item.icon className={cn("h-4 w-4", isActive ? "text-white" : "")} />
                                </div>
                                <span className={cn("text-[10px] font-medium", isActive ? "text-primary font-semibold" : "")}>
                                    {item.label}
                                </span>
                            </Link>
                        )
                    })}
                </div>
            </nav>

            {/* ===== DESKTOP: Sidebar ===== */}
            <aside className="hidden lg:flex w-72 flex-col bg-white border-r border-border/60">
                {/* Brand */}
                <div className="flex h-16 items-center px-6 border-b">
                    <div className="flex items-center gap-3">
                        <div className="relative flex h-9 w-9 items-center justify-center rounded-xl gradient-primary shadow-lg shadow-primary/25">
                            <ShoppingBag className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <span className="font-bold text-lg">My<span className="text-primary">Shoppe</span></span>
                            <p className="text-[10px] text-muted-foreground font-medium tracking-wider uppercase">Price Manager</p>
                        </div>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 p-3 mt-2">
                    <p className="px-3 mb-3 text-[11px] font-semibold text-muted-foreground/60 tracking-wider uppercase">Menu Utama</p>
                    {navItems.map((item) => {
                        const isActive = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
                        return (
                            <Link key={item.href} href={item.href}
                                className={cn(
                                    "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-primary text-white shadow-lg shadow-primary/25"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                )}>
                                <div className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-lg transition-all",
                                    isActive ? "bg-white/20" : "bg-muted group-hover:bg-primary/10"
                                )}>
                                    <item.icon className="h-4 w-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="truncate">{item.label}</p>
                                    <p className={cn("text-[11px] truncate", isActive ? "text-white/70" : "text-muted-foreground/60")}>{item.desc}</p>
                                </div>
                            </Link>
                        )
                    })}
                </nav>

                {/* User + Logout Footer */}
                <div className="border-t p-4 space-y-3">
                    <div className="rounded-xl bg-gradient-to-br from-primary/10 to-pink-500/5 p-3.5 border border-primary/10">
                        <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="h-3.5 w-3.5 text-primary" />
                            <p className="text-xs font-semibold">Shopee Price Manager</p>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed">Optimalkan profit toko Anda</p>
                    </div>
                    {user && (
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                <User className="h-4 w-4 text-primary" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-xs font-medium truncate">{user.email}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={signOut} className="h-8 w-8 rounded-lg hover:bg-destructive/10 hover:text-destructive shrink-0" title="Keluar">
                                <LogOut className="h-3.5 w-3.5" />
                            </Button>
                        </div>
                    )}
                </div>
            </aside>
        </>
    )
}
