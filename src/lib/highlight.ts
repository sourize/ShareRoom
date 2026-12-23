// Colours the parts every language shares: comments, strings, numbers and common keywords.
// shortcut: it does not know which language it is reading. Swap in a real highlighter if that starts to matter.

const TOKEN = new RegExp([
    /(?<comment>\/\*[\s\S]*?(?:\*\/|$)|(?:\/\/|--\s|#(?![0-9a-fA-F]{3,8}\b|include|define|if|endif)).*)/,
    /(?<string>"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)/,
    /(?<number>\b\d[\w.]*\b)/,
    /(?<keyword>\b(?:abstract|and|as|async|await|break|case|catch|class|const|continue|def|default|del|delete|do|elif|else|enum|except|export|extends|false|final|finally|fn|for|from|func|function|if|impl|implements|import|in|interface|is|lambda|let|match|mut|new|nil|none|not|null|or|package|pass|private|protected|public|raise|return|select|self|static|struct|super|switch|this|throw|true|try|type|typeof|undefined|use|var|void|where|while|with|yield|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|DELETE|CREATE|TABLE|JOIN|ON|AND|OR|NOT|NULL|ORDER|GROUP|BY|LIMIT|VALUES|SET|None|True|False)\b)/,
].map((r) => r.source).join("|"), "g")

export type Token = { kind?: "comment" | "string" | "number" | "keyword"; text: string }

export function highlight(code: string): Token[] {
    const out: Token[] = []
    let end = 0
    for (const m of code.matchAll(TOKEN)) {
        if (m.index > end) out.push({ text: code.slice(end, m.index) })
        out.push({ kind: Object.keys(m.groups!).find((k) => m.groups![k] !== undefined) as Token["kind"], text: m[0] })
        end = m.index + m[0].length
    }
    if (end < code.length) out.push({ text: code.slice(end) })
    return out
}

/** Whether pasted text is probably code: several lines, and enough of them end or start the way code does. */
export function looksLikeCode(text: string) {
    const lines = text.split("\n").filter((l) => l.trim())
    const codey = lines.filter((l) => /[;{}()[\]>,:]\s*$|^\s*(?:\/\/|#|<|@|import |from |def |const |let |var |return\b|function )|^(?: {2,}|\t)\S/.test(l))
    return lines.length > 1 && codey.length / lines.length > 0.5
}
