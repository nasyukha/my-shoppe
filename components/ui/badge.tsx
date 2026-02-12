import * as React from "react"

import { cn } from "@/lib/utils"

function Badge({
    className,
    variant = "default",
    ...props
}: React.ComponentProps<"div"> & {
    variant?: "default" | "secondary" | "destructive" | "outline"
}) {
    const variantClasses = {
        default: "border-transparent bg-primary text-primary-foreground shadow-sm",
        secondary: "border-transparent bg-secondary text-secondary-foreground",
        destructive: "border-transparent bg-destructive text-white shadow-sm",
        outline: "text-foreground",
    }

    return (
        <div
            data-slot="badge"
            className={cn(
                "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
                variantClasses[variant],
                className
            )}
            {...props}
        />
    )
}

export { Badge }
