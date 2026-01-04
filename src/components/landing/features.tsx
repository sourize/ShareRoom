import { MessageSquare, FileCode, Clock } from "lucide-react"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

const features = [
    {
        title: "Chat & Messages",
        description: "Real-time communication with zero latency. Just pure text.",
        icon: MessageSquare,
    },
    {
        title: "Code & Files",
        description: "Share syntax-highlighted snippets and transfer files instantly.",
        icon: FileCode,
    },
    {
        title: "Auto-Cleared Rooms",
        description: "Privacy first. Data is wiped from the server every 5 minutes.",
        icon: Clock,
    },
]

export function Features() {
    return (
        <section className="container mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((feature) => (
                    <Card key={feature.title} className="border-neutral-100 bg-white/50 backdrop-blur-sm transition-colors hover:border-neutral-200">
                        <CardHeader>
                            <feature.icon className="h-8 w-8 text-indigo-600 mb-2" />
                            <CardTitle className="text-xl">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-neutral-500 leading-relaxed">
                                {feature.description}
                            </p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </section>
    )
}
