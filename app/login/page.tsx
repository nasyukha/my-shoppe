"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-context"
import { ShoppingBag, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function LoginPage() {
    const { signIn, signUp } = useAuth()
    const [mode, setMode] = useState<"login" | "register">("login")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!email.trim() || !password.trim()) { toast.error("Email dan password wajib diisi"); return }
        if (password.length < 6) { toast.error("Password minimal 6 karakter"); return }
        setLoading(true)
        try {
            if (mode === "login") {
                const { error } = await signIn(email, password)
                if (error) { toast.error(error); return }
                toast.success("Berhasil masuk!")
            } else {
                const { error } = await signUp(email, password)
                if (error) { toast.error(error); return }
                toast.success("Akun berhasil dibuat! Silakan cek email untuk verifikasi.")
                setMode("login")
            }
        } catch { toast.error("Terjadi kesalahan") } finally { setLoading(false) }
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-50 via-white to-pink-50 relative overflow-hidden">
            {/* Decorative elements */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-primary/10 to-transparent rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-pink-500/10 to-transparent rounded-full translate-x-1/2 translate-y-1/2 blur-3xl" />
            <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-gradient-to-bl from-violet-500/5 to-transparent rounded-full blur-3xl" />

            <div className="w-full max-w-md relative animate-fade-in">
                {/* Brand */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl gradient-primary shadow-xl shadow-primary/30 mb-4">
                        <ShoppingBag className="h-8 w-8 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold">
                        My<span className="text-primary">Shoppe</span>
                    </h1>
                    <p className="text-muted-foreground mt-1">Shopee Price & Profit Manager</p>
                </div>

                {/* Card */}
                <div className="bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl shadow-black/5 border border-white/60 p-6 sm:p-8">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold">{mode === "login" ? "Masuk" : "Daftar Akun"}</h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            {mode === "login" ? "Masuk ke akun Anda untuk mengelola produk" : "Buat akun baru untuk memulai"}
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                                <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" className="pl-10 h-11 rounded-xl" autoComplete="email" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-muted-foreground" />
                                <Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" className="pl-10 pr-10 h-11 rounded-xl" autoComplete={mode === "login" ? "current-password" : "new-password"} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground transition-colors">
                                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                </button>
                            </div>
                        </div>

                        <Button type="submit" disabled={loading} className="w-full h-11 rounded-xl shadow-lg shadow-primary/25 gap-2 text-base">
                            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                            {loading ? "Memproses..." : mode === "login" ? "Masuk" : "Daftar"}
                        </Button>
                    </form>

                    <div className="mt-6 text-center">
                        <p className="text-sm text-muted-foreground">
                            {mode === "login" ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
                            <button onClick={() => setMode(mode === "login" ? "register" : "login")} className="text-primary font-semibold hover:underline">
                                {mode === "login" ? "Daftar" : "Masuk"}
                            </button>
                        </p>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-6 text-center">
                    <div className="inline-flex items-center gap-1.5 text-xs text-muted-foreground/60">
                        <Sparkles className="h-3 w-3" />
                        <span>Powered by Supabase</span>
                    </div>
                </div>
            </div>
        </div>
    )
}
