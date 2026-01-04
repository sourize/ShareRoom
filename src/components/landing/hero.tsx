import { Button } from "@/components/ui/button"
import { ArrowRight, Terminal } from "lucide-react"

interface HeroProps {
    onGenerateRoom: () => void
    onEnterCode: () => void
}

export function Hero({ onGenerateRoom, onEnterCode }: HeroProps) {
    return (
        <section className="relative flex flex-col items-center justify-center px-4 pt-24 pb-16 text-center sm:pt-32 sm:px-6 lg:pt-40 lg:px-8">
            <div className="mx-auto max-w-3xl space-y-8">
                <h1 className="font-serif text-5xl font-medium tracking-tight text-neutral-900 sm:text-6xl md:text-7xl">
                    Instant, ephemeral sharing. <br className="hidden sm:block" />
                    <span className="text-neutral-500">No accounts. No clutter.</span>
                </h1>
                <p className="mx-auto max-w-xl text-lg text-neutral-600 leading-relaxed">
                    Create a room. Share messages, code snippets, and files.
                    Everything automatically disappears after 5 minutes.
                </p>

                <div className="flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
                    <Button
                        size="lg"
                        onClick={onGenerateRoom}
                        className="h-12 px-8 text-base font-medium shadow-md transition-transform hover:scale-105"
                    >
                        Generate Room Code
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                    <Button
                        variant="secondary"
                        size="lg"
                        onClick={onEnterCode}
                        className="h-12 px-8 text-base font-medium transition-transform hover:scale-105"
                    >
                        Enter Existing Code
                        <Terminal className="ml-2 h-4 w-4 text-neutral-500" />
                    </Button>
                </div>
            </div>
        </section>
    )
}
