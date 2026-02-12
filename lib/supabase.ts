import { createClient, SupabaseClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ""
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""

let _supabase: SupabaseClient | null = null

export function getSupabase(): SupabaseClient | null {
    if (!supabaseUrl || !supabaseAnonKey) return null
    if (!_supabase) {
        _supabase = createClient(supabaseUrl, supabaseAnonKey)
    }
    return _supabase
}

/**
 * Convenience export — returns a real client or a no-op proxy
 * that returns empty results so pages can render without Supabase config.
 */
export const supabase: SupabaseClient = (() => {
    if (supabaseUrl && supabaseAnonKey) {
        return createClient(supabaseUrl, supabaseAnonKey)
    }

    // Return a no-op proxy for build-time / unconfigured environments
    const emptyResponse = { data: null, error: null }
    const queryBuilder: Record<string, unknown> = {}
    const methods = [
        "select", "insert", "update", "upsert", "delete",
        "eq", "neq", "gt", "gte", "lt", "lte", "like",
        "order", "limit", "single", "maybeSingle", "range",
    ]
    methods.forEach((m) => {
        queryBuilder[m] = () => queryBuilder
    })
    queryBuilder.then = (resolve: (v: unknown) => void) => resolve(emptyResponse)

    return {
        from: () => queryBuilder,
    } as unknown as SupabaseClient
})()
