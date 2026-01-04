"use client"

import * as React from "react"
import { Navbar } from "@/components/layout/navbar"
import { Hero } from "@/components/landing/hero"
import { Features } from "@/components/landing/features"
import { Footer } from "@/components/layout/footer"
import { RoomEntryModal } from "@/components/landing/room-entry-modal"

export default function Home() {
  const [modalMode, setModalMode] = React.useState<"create" | "join">("create")
  const [isModalOpen, setIsModalOpen] = React.useState(false)

  const handleOpenCreate = () => {
    setModalMode("create")
    setIsModalOpen(true)
  }

  const handleOpenJoin = () => {
    setModalMode("join")
    setIsModalOpen(true)
  }

  return (
    <main className="min-h-screen flex flex-col font-sans text-neutral-900">
      <Navbar />
      <Hero onGenerateRoom={handleOpenCreate} onEnterCode={handleOpenJoin} />
      <div className="flex-grow" /> {/* Spacer */}
      <Footer />

      <RoomEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
      />
    </main>
  )
}
