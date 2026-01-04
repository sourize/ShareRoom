export function Footer() {
    return (
        <footer className="w-full border-t border-neutral-100 bg-white/50 py-6">
            <div className="container max-w-5xl mx-auto flex flex-col items-center justify-between gap-4 px-4 text-center md:flex-row md:text-left">
                <p className="text-sm text-neutral-500">
                    Built for developers. All rooms auto-delete after 5 minutes.
                </p>
                <p className="text-sm text-neutral-400">
                    &copy; {new Date().getFullYear()} Share Room. Ephemeral by design.
                </p>
            </div>
        </footer>
    )
}
