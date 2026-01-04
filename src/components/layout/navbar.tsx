import Link from "next/link"
import { Github, Globe } from "lucide-react"
import { cn } from "@/lib/utils"

export function Navbar() {
    return (
        <nav className="sticky top-0 z-50 w-full bg-transparent">
            {/* Note: Background grid from body shines through. No blur on purpose for clarity. */}
            <div className="container max-w-5xl mx-auto flex h-16 items-center justify-between px-6">
                <div className="flex items-center">
                    {/* Product Name: Serif, heavy, tight tracking */}
                    <Link href="/" className="font-serif text-[18px] font-medium tracking-tight text-slate-900">
                        ShareRoom
                    </Link>
                </div>

                <div className="flex items-center gap-6">
                    <Link
                        href="https://sourish.me"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
                    >
                        <Globe className="h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                        <span>Portfolio</span>
                    </Link>
                    <Link
                        href="https://github.com/Start-Core/share-room"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-2 text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors"
                        aria-label="View source on GitHub"
                    >
                        <Github className="h-4 w-4 opacity-70 group-hover:opacity-100 transition-opacity" />
                        <span>GitHub</span>
                    </Link>
                </div>
            </div>
        </nav>
    )
}
