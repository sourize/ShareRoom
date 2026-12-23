// The sky over a room. t runs from 0 (just opened) to 1 (closed): morning, golden hour, dusk.

type Rgb = [number, number, number]
const hex = (s: string): Rgb => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) as Rgb

const TIMES = [0, 0.5, 0.8, 1]
const SKY = {
    high: ["#d6eaff", "#e2edfb", "#f6dcea", "#c6c6f0"].map(hex),
    low: ["#fffaf0", "#fff1d9", "#ffdfc6", "#ecd6ea"].map(hex),
    sun: ["#fff0b8", "#ffe092", "#ffc49a", "#f2bfc9"].map(hex),
    far: ["#d5ebe6", "#dcead3", "#f7cdb9", "#c8bfe8"].map(hex),
    near: ["#bfe0d6", "#cbdfba", "#efbba9", "#c1bbe8"].map(hex),
}

/** Every colour of the sky at one moment. */
export function lightAt(time: number) {
    const t = Math.min(1, Math.max(0, time))
    const next = Math.max(1, TIMES.findIndex((s) => s >= t))
    const part = (t - TIMES[next - 1]) / (TIMES[next] - TIMES[next - 1])
    return Object.fromEntries(Object.entries(SKY).map(([name, c]) => [name, c[next - 1].map((v, i) => v + (c[next][i] - v) * part) as Rgb])) as Record<keyof typeof SKY, Rgb>
}

/** The same sky as CSS variables, with how far the sun has gone down. */
export function lightVars(t: number): Record<string, string> {
    const colours = Object.entries(lightAt(t)).map(([name, c]) => [`--${name}`, `rgb(${c.map(Math.round).join(" ")})`])
    return { ...Object.fromEntries(colours), "--gone": Math.min(1, Math.max(0, t)).toFixed(4) }
}
