"use client"

import type { ReactNode, Ref } from "react"
import { CloseIcon } from "@/components/icons"

/** A centred panel, or a sheet from the bottom on a phone. Escape and a tap outside both close it. */
export function Dialog({ ref, title, children }: { ref: Ref<HTMLDialogElement>; title: string; children: ReactNode }) {
    return (
        <dialog ref={ref} aria-label={title} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
            className="mx-0 mt-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-[28px] bg-white text-ink sm:m-auto sm:max-w-sm sm:rounded-[28px]">
            {/* Fills the dialog, so only the backdrop is a direct hit on the dialog itself. */}
            <div className="p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button className="btn-icon -mr-2" aria-label="Close" onClick={(e) => e.currentTarget.closest("dialog")!.close()}><CloseIcon /></button>
                </div>
                {children}
            </div>
        </dialog>
    )
}
