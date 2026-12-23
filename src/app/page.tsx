import { Logo } from "@/components/icons"
import { StartCard } from "@/components/start-card"
import { Wall } from "@/components/wall"

export default function Home() {
    return (
        <div className="flex min-h-svh flex-col">
            <Wall />
            <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 pt-[max(1.1rem,env(safe-area-inset-top))] sm:px-8">
                <span className="flex items-center gap-2.5 text-[1.65rem] font-extrabold tracking-tight" translate="no"><Logo size={38} />ShareRoom</span>
                <nav className="flex gap-1 font-medium text-soft">
                    <a className="hidden rounded-xl px-3 py-2 hover:bg-tint hover:text-brand sm:block" href="https://sourish.vercel.app">Portfolio</a>
                    <a className="rounded-xl px-3 py-2 hover:bg-tint hover:text-brand" href="https://github.com/sourize/ShareRoom">GitHub</a>
                </nav>
            </header>

            <main className="flex grow flex-col items-center justify-center px-5 py-8 text-center">
                <h1 className="text-[clamp(2.3rem,5.6vw,3.9rem)] leading-[1.04] font-extrabold tracking-[-0.03em] text-balance">
                    Share code and files.<br />Then they disappear.
                </h1>
                <p className="mt-4 mb-7 max-w-lg text-lg leading-snug text-pretty text-soft">
                    Open a private room and send the link. No account needed. Only people with the link can read what is inside.
                </p>
                <StartCard />
            </main>

            <footer className="px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] text-center text-soft">
                Made by <a className="font-medium text-ink underline-offset-4 hover:underline" href="https://sourish.vercel.app">Sourish Chatterjee</a>
            </footer>
        </div>
    )
}
