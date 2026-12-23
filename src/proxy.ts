import { NextResponse, type NextRequest } from "next/server"

// The page holds the room key, so only scripts we served may run, and it may only talk to our own database.
export function proxy(request: NextRequest) {
    const nonce = btoa(crypto.randomUUID())
    const api = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const csp = [
        "default-src 'self'",
        `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' blob: data:",
        `connect-src 'self' ${api} ${api.replace(/^http/, "ws")}`,
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'self'",
        "frame-ancestors 'none'",
    ].join("; ")

    const headers = new Headers(request.headers)
    headers.set("Content-Security-Policy", csp) // Next reads the nonce from here
    const response = NextResponse.next({ request: { headers } })
    response.headers.set("Content-Security-Policy", csp)
    response.headers.set("Referrer-Policy", "no-referrer")
    response.headers.set("X-Content-Type-Options", "nosniff")
    response.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    return response
}

export const config = { matcher: "/((?!_next/static|_next/image|icon.svg).*)" }
