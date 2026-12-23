import { lightVars } from "@/lib/light"

export const Wall = () => (
    <div className="wall" aria-hidden>
        <div className="beam">{Array.from({ length: 6 }, (_, i) => <i key={i} />)}</div>
    </div>
)

export function setLight(t: number) {
    const vars = lightVars(t)
    for (const name in vars) document.documentElement.style.setProperty(name, vars[name])
}
