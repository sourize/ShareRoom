// Writes .env.local for the local stack. Without Auth running, the CLI does not print a public key, so sign one
// with the stack's own local secret. It works on this machine's stack only.
import { createHmac } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync, writeFileSync } from "node:fs"

if (existsSync(".env.local")) throw new Error(".env.local already exists")
const env = execFileSync("docker", ["inspect", "supabase_rest_ShareRoom", "--format", "{{range .Config.Env}}{{println .}}{{end}}"]).toString()
let secret = env.match(/^PGRST_JWT_SECRET=(.*)$/m)[1].trim()
if (secret.startsWith("{")) secret = Buffer.from(JSON.parse(secret).keys.find((k) => k.kty === "oct").k, "base64url")
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url")
const body = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ iss: "supabase-demo", role: "anon", exp: Math.floor(Date.now() / 1000) + 365 * 86400 })}`
writeFileSync(".env.local", `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321\nNEXT_PUBLIC_SUPABASE_ANON_KEY=${body}.${createHmac("sha256", secret).update(body).digest("base64url")}\n`)
