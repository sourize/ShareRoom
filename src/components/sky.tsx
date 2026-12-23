import { lightVars } from "@/lib/light"

/** A quiet sky behind every page. The sun goes down behind the hills as the room's time runs out. */
export const Sky = () => (
    <div className="sky" aria-hidden>
        <div className="sun" />
        <svg className="hills" viewBox="0 0 1440 320" preserveAspectRatio="none">
            <path fill="var(--far)" d="M0 150C180 60 380 40 620 120S1080 210 1440 70V320H0Z" />
            <path fill="var(--near)" d="M0 250C260 170 470 260 760 240S1220 130 1440 200V320H0Z" />
        </svg>
    </div>
)

export function setLight(t: number) {
    const vars = lightVars(t)
    for (const name in vars) document.documentElement.style.setProperty(name, vars[name])
}
