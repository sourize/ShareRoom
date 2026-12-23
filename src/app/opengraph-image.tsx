import { ImageResponse } from "next/og"

export const alt = "ShareRoom. Share code and files. Then they disappear."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const pane = (width: number, height: number, background: string, borderRadius: number) => <div style={{ width, height, background, borderRadius }} />

export default function Image() {
    return new ImageResponse(
        <div style={{ width: "100%", height: "100%", display: "flex", background: "linear-gradient(#d9ebfd, #fff6e6 75%)", color: "#17162a", padding: 76, position: "relative" }}>
            <div style={{ position: "absolute", left: 880, top: 90, width: 210, height: 210, borderRadius: 999, background: "#ffe9a8" }} />
            <div style={{ position: "absolute", left: -200, top: 500, width: 1100, height: 500, borderRadius: "50%", background: "#d8eadb" }} />
            <div style={{ position: "absolute", left: 420, top: 535, width: 1200, height: 500, borderRadius: "50%", background: "#c5dfca" }} />
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", paddingBottom: 60 }}>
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
