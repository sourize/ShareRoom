import type { NextConfig } from "next"

// Fail the build, so a deploy without its settings never replaces a working one.
for (const name of ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"])
    if (!process.env[name]) throw new Error(`${name} is not set. See .env.example.`)

const nextConfig: NextConfig = { poweredByHeader: false }

export default nextConfig
