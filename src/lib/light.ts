// The room's light at any moment. t runs from 0 (just opened) to 1 (closed): clear morning, warm evening, dusk.

type Rgb = [number, number, number]
const hex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Rgb
const css = (c: Rgb) => `rgb(${c.map(Math.round).join(" ")})`

const WALL: [number, Rgb][] = [[0, hex("#fafaff")], [0.5, hex("#fff7ec")], [0.8, hex("#ffe6d9")], [1, hex("#d6d1f3")]]
const BEAM: [number, Rgb][] = [[0, hex("#fff6dc")], [0.5, hex("#ffecc4")], [0.8, hex("#ffd8bf")], [1, hex("#d6d1f3")]]

function at(stops: [number, Rgb][], t: number): Rgb {
    const next = Math.max(1, stops.findIndex(([s]) => s >= t))
    const [[from, a], [to, b]] = [stops[next - 1], stops[next]]
    return a.map((v, i) => v + ((b[i] - v) * (t - from)) / (to - from)) as Rgb
}

export function lightAt(time: number) {
    const t = Math.min(1, Math.max(0, time))
    return { wall: at(WALL, t), beam: at(BEAM, t), sun: t }
}

/** The same light as CSS variables. */
export function lightVars(t: number): Record<string, string> {
    const { wall, beam, sun } = lightAt(t)
    return { "--wall": css(wall), "--beam": css(beam), "--sun": sun.toFixed(4) }
}
