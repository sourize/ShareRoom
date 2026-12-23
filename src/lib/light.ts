// The room's light at any moment. t runs from 0 (just opened) to 1 (gone).
// The sun sets at SUNSET; what is left after that is dusk.

export const SUNSET = 0.72

type Rgb = [number, number, number]
const hex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Rgb
const css = (c: Rgb) => `rgb(${c.map(Math.round).join(" ")})`
const mix = (a: Rgb, b: Rgb, k: number) => a.map((v, i) => v + (b[i] - v) * k) as Rgb

const WALL: [number, Rgb][] = [
    [0, hex("#ff9fb6")], [0.4, hex("#f97a97")], [0.6, hex("#e9618a")], [SUNSET, hex("#c8497c")], [0.82, hex("#8b2f76")], [0.92, hex("#46246b")], [1, hex("#150d2e")],
]
const BEAM: [number, Rgb][] = [[0, hex("#fff3bf")], [0.4, hex("#ffdf8a")], [0.6, hex("#ffb072")], [SUNSET, hex("#f2715f")]]
const DARK = hex("#0c0208")
const PALE = hex("#ffffff")

function at(stops: [number, Rgb][], t: number): Rgb {
    const next = stops.findIndex(([s]) => s >= t)
    if (next === -1) return stops[stops.length - 1][1]
    if (next === 0) return stops[0][1]
    const [[from, a], [to, b]] = [stops[next - 1], stops[next]]
    return mix(a, b, (t - from) / (to - from))
}

export function contrast(a: Rgb, b: Rgb) {
    const lum = (c: Rgb) => {
        const [r, g, bl] = c.map((v) => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl
    }
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x)
    return (hi + 0.05) / (lo + 0.05)
}

export function lightAt(time: number) {
    const t = Math.min(1, Math.max(0, time))
    const sun = Math.min(1, t / SUNSET)
    const wall = at(WALL, t)
    const ink = contrast(DARK, wall) >= contrast(PALE, wall) ? DARK : PALE
    return {
        wall,
        ink,
        onInk: ink === DARK ? PALE : DARK,
        paper: mix(PALE, wall, 0.06 + 0.2 * t),
        // The patch thins to nothing as the sun reaches the horizon.
        beam: mix(at(BEAM, t), wall, sun ** 6),
        sun,
    }
}

/** The same light as CSS variables. */
export function lightVars(t: number): Record<string, string> {
    const { wall, ink, onInk, paper, beam, sun } = lightAt(t)
    return {
        "--wall": css(wall), "--ink": css(ink), "--on-ink": css(onInk), "--paper": css(paper), "--beam": css(beam),
        "--sun": sun.toFixed(4),
        "--weight": String(Math.round(800 - 500 * Math.min(1, t))),
    }
}
