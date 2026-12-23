import { ImageResponse } from "next/og"

export const alt = "ShareRoom. Borrow a room until the light goes."
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function Image() {
    return new ImageResponse(
        <div style={{ width: "100%", height: "100%", display: "flex", background: "#fb8ba4", color: "#0c0208", padding: 72, position: "relative" }}>
            <div style={{ position: "absolute", left: 560, top: -40, width: 620, height: 720, display: "flex", flexWrap: "wrap", gap: 16, transform: "skewY(-14deg) skewX(8deg)" }}>
                {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} style={{ width: 300, height: 226, background: "#ffe9a6" }} />)}
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 860 }}>
                <div style={{ fontSize: 34 }}>ShareRoom</div>
                <div style={{ fontSize: 112, lineHeight: 0.98, letterSpacing: -5 }}>Borrow a room until the light goes.</div>
            </div>
        </div>, size)
}
