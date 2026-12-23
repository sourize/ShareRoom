import type { Metadata } from "next"

const title = "You are invited to a room"
const description = "Private, no account needed. Everything is deleted when the time is up."

export const metadata: Metadata = { title: "Room · ShareRoom", robots: { index: false }, openGraph: { title, description }, twitter: { title, description } }

export default function RoomLayout({ children }: LayoutProps<"/room">) {
    return children
}
