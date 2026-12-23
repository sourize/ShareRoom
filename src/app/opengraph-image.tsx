import { ImageResponse } from "next/og"

export const alt = "ShareRoom. Share code and files. Then they disappear."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const pane = (width: number, height: number, background: string, borderRadius: number) => <div style={{ width, height, background, borderRadius }} />

export default function Image() {
    return new ImageResponse(
        <div style={{ width: "100%", height: "100%", display: "flex", background: "#fdfaf7", color: "#17162a", padding: 76, position: "relative" }}>
            <div style={{ position: "absolute", left: 600, top: -50, width: 640, height: 760, display: "flex", flexWrap: "wrap", gap: 24, transform: "skewY(-12deg) skewX(8deg)" }}>
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ display: "flex" }}>{pane(300, 232, "#ffecc4", 26)}</div>)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 22, fontSize: 48 }}>
                    <div style={{ width: 76, height: 76, borderRadius: 22, background: "#4a37f0", display: "flex", flexWrap: "wrap", gap: 6, padding: 18 }}>
                        {[0, 1, 2, 3].map((i) => <div key={i} style={{ display: "flex" }}>{pane(17, 17, "#ffe3a8", 5)}</div>)}
                    </div>
                    ShareRoom
                </div>
                <div style={{ display: "flex", flexDirection: "column", fontSize: 98, lineHeight: 1.05, letterSpacing: -4 }}>
                    <span>Share code and files.</span><span>Then they disappear.</span>
                </div>
            </div>
        </div>, size)
}
