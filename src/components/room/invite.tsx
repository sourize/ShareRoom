"use client"

import { useMemo, useState } from "react"
import { renderSVG } from "uqr"
import { CheckIcon, CopyIcon } from "@/components/icons"

export function Invite({ code }: { code: string }) {
    const link = `${location.origin}/room#${code}`
    const [copied, setCopied] = useState<"yes" | "no">()
    const qr = useMemo(() => `data:image/svg+xml,${encodeURIComponent(renderSVG(link, { border: 0, blackColor: "#17162a" }))}`, [link])

    const copy = async () => {
        setCopied(await navigator.clipboard.writeText(link).then(() => "yes" as const, () => "no" as const))
        setTimeout(() => setCopied(undefined), 2500)
    }

    return (
        <div className="grid justify-items-center gap-4 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- a data URL, nothing to optimise */}
            <img src={qr} alt="QR code for this room's link" width={168} height={168} className="size-42 rounded-lg" />
            <p className="text-soft">Scan it, or type this code<br /><b className="font-mono text-lg whitespace-nowrap text-ink select-all" translate="no">{code}</b></p>
            <button className="btn btn-main w-full" onClick={copy}>{copied === "yes" ? <CheckIcon /> : <CopyIcon />}{copied === "yes" ? "Link copied" : "Copy the link"}</button>
            {copied === "no" && <p role="alert" className="text-late">Your browser blocked copying. Use the code instead.</p>}
        </div>
    )
}
