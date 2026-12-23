import type { ReactNode } from "react"

const icon = (children: ReactNode) => function Icon({ size = 20 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            {children}
        </svg>
    )
}

export const CodeIcon = icon(<path d="m8 7-5 5 5 5m8-10 5 5-5 5" />)
export const ClipIcon = icon(<path d="m20 11.5-8.2 8.2a5 5 0 0 1-7.1-7.1l8.5-8.5a3.3 3.3 0 0 1 4.7 4.7l-8.4 8.4a1.7 1.7 0 0 1-2.4-2.4L14.8 7" />)
export const SendIcon = icon(<path d="M12 20V4m-7 7 7-7 7 7" />)
export const CopyIcon = icon(<><rect x="9" y="9" width="12" height="12" rx="3" /><path d="M5 15a2 2 0 0 1-2-2V6a3 3 0 0 1 3-3h7a2 2 0 0 1 2 2" /></>)
export const CheckIcon = icon(<path d="m5 12.5 4.5 4.5L19 7.5" />)
export const FileIcon = icon(<path d="M14 3H8a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h8a3 3 0 0 0 3-3V8zm0 0v5h5" />)
export const DownloadIcon = icon(<path d="M12 4v11m-5-5 5 5 5-5M5 20h14" />)
export const InviteIcon = icon(<><circle cx="9" cy="8" r="4" /><path d="M2 21a7 7 0 0 1 14 0m3-12v6m3-3h-6" /></>)
export const CloseIcon = icon(<path d="m6 6 12 12M18 6 6 18" />)

export const Logo = ({ size = 34 }: { size?: number }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
        <rect width="32" height="32" rx="9" fill="#4a37f0" />
        <g fill="#ffe3a8"><rect x="8" y="7.5" width="7" height="7.5" rx="2" /><rect x="17" y="7.5" width="7" height="7.5" rx="2" /><rect x="8" y="17" width="7" height="7.5" rx="2" /><rect x="17" y="17" width="7" height="7.5" rx="2" /></g>
    </svg>
)
