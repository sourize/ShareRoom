import { highlight } from "@/lib/highlight"

export const CodeText = ({ code }: { code: string }) => (
    <pre className="overflow-x-auto overscroll-x-contain p-4 font-mono text-[13px] leading-relaxed" tabIndex={0} aria-label="Code">
        <code>{highlight(code).map((t, i) => t.kind ? <span key={i} className={`tok-${t.kind}`}>{t.text}</span> : t.text)}</code>
    </pre>
)
