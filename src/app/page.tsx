import { Logo } from "@/components/icons"
import { Sky } from "@/components/sky"
import { StartCards } from "@/components/start-cards"

const link = "rounded-xl px-3 py-2 hover:bg-tint hover:text-brand"

export default function Home() {
    return (
        <div className="flex min-h-svh flex-col">
            <Sky />
            <header className="page pt-[max(0.75rem,env(safe-area-inset-top))]">
                <div className="card bar justify-between">
                    <span className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight" translate="no"><Logo size={36} />ShareRoom</span>
                    <nav className="flex font-medium text-soft">
                        <a className={`${link} max-sm:hidden`} href="https://sourish.vercel.app">Portfolio</a>
                        <a className={link} href="https://github.com/sourize/ShareRoom">GitHub</a>
                    </nav>
                </div>
            </header>

            <main className="page flex grow flex-col items-center justify-center py-5 text-center sm:py-8">
                <h1 className="text-[clamp(1.9rem,4.4vw,2.65rem)] leading-[1.12] font-extrabold tracking-[-0.025em] text-balance">
                    Share code and files. Then they disappear.
                </h1>
                <p className="mt-2.5 mb-5 max-w-xl leading-snug text-pretty text-soft sm:mb-8 sm:text-lg">
                    A private room, no account needed.<br className="max-sm:hidden" /> Only people with the link can read what is inside.
                </p>
                <StartCards />
            </main>

            <footer className="pb-[max(1rem,env(safe-area-inset-bottom))] text-center">
                Made by <a className="font-semibold underline-offset-4 hover:underline" href="https://sourish.vercel.app">Sourish Chatterjee</a>
            </footer>
        </div>
    )
}
