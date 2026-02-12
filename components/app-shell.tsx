"use client"

import { AuthProvider, useAuth } from "@/components/auth-context"
import { Sidebar } from "@/components/sidebar"
import LoginPage from "@/app/login/page"
import { Loader2, ShoppingBag } from "lucide-react"

function AuthGate({ children }: { children: React.ReactNode }) {
    const { user, loading } = useAuth()

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-white to-pink-50">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-primary shadow-xl shadow-primary/30 mb-4 animate-pulse">
                    <ShoppingBag className="h-8 w-8 text-white" />
                </div>
                <Loader2 className="h-5 w-5 animate-spin text-primary mb-2" />
                <p className="text-sm text-muted-foreground">Memuat...</p>
            </div>
        )
    }

    if (!user) {
        return <LoginPage />
    }

    return (
        <div className="flex flex-col min-h-screen lg:flex-row">
            <Sidebar />
            <main className="flex-1 overflow-auto min-w-0">
                <div className="mx-auto px-3 py-4 pb-24 sm:px-4 sm:py-6 lg:px-8 lg:py-8 lg:pb-8 max-w-7xl">
                    {children}
                </div>
            </main>
        </div>
    )
}

export function AppShell({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <AuthGate>{children}</AuthGate>
        </AuthProvider>
    )
}
