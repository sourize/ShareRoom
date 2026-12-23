"use client"

import Link from "next/link"
import { InviteIcon, Logo } from "@/components/icons"
import type { Person } from "@/hooks/useRoom"
import { clock } from "@/lib/room"
import { Avatar } from "./people"

type Props = { code: string; people: Person[]; meId: string; left: number; share: number; ready: boolean; onPeople: () => void; onInvite: () => void }

export function TopBar({ code, people, meId, left, share, ready, onPeople, onInvite }: Props) {
    const late = left <= 60_000
    const sorted = [...people].sort((a, b) => Number(b.id === meId) - Number(a.id === meId))
    const names = ["You", ...sorted.filter((p) => p.id !== meId).map((p) => p.name)]
    return (
        <header className="relative z-10 border-b border-line bg-white/90 pt-[env(safe-area-inset-top)]">
            <div className="mx-auto flex h-16 max-w-5xl items-center gap-2 px-3 sm:gap-4 sm:px-6">
                <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold tracking-tight" aria-label="ShareRoom, leave this room" translate="no">
                    <Logo size={32} /><span className="hidden sm:inline">ShareRoom</span>
                </Link>
                <span className="hidden rounded-lg bg-[#f1f0f8] px-2.5 py-1.5 font-mono text-sm select-all lg:inline" translate="no">{code}</span>
                {ready && <>
                    <div role="timer" aria-label="Time left" className={`flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 font-semibold tabular-nums ${late ? "bg-[#fff0e8] text-late" : ""}`}>
                        <svg width="26" height="26" viewBox="0 0 26 26" fill="none" strokeWidth="4" aria-hidden className="-rotate-90">
                            <circle cx="13" cy="13" r="10" stroke="#e4e3ef" />
                            <circle cx="13" cy="13" r="10" stroke={late ? "#b4380b" : "#f5a623"} pathLength="100" strokeDasharray={`${share * 100} 100`} />
                        </svg>
                        {clock(left)}<span className="hidden font-normal sm:inline">left</span>
                    </div>
                    <button className="ml-auto flex min-h-11 min-w-0 items-center gap-2.5 rounded-full py-1 pr-3 pl-1 hover:bg-tint" onClick={onPeople}>
                        <span className="flex -space-x-2">
                            {sorted.slice(0, 4).map((p) => <Avatar key={p.id} id={p.id} name={p.name} small />)}
                        </span>
                        <span className="font-semibold whitespace-nowrap">{names.length}<span className="max-sm:sr-only"> here</span></span>
                        <span className="max-w-52 truncate text-soft max-md:sr-only">{names.join(", ")}</span>
                    </button>
                    <button className="btn btn-main" onClick={onInvite}><InviteIcon />Invite</button>
                </>}
            </div>
        </header>
    )
}
