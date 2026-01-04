"use client"

import { useEffect, useState } from "react"

interface ProgressRingProps {
    radius?: number
    stroke?: number
    progress: number // 0 to 100
}

export function ProgressRing({ radius = 10, stroke = 2, progress }: ProgressRingProps) {
    const normalizedRadius = radius - stroke * 2
    const circumference = normalizedRadius * 2 * Math.PI
    const strokeDashoffset = circumference - (progress / 100) * circumference

    return (
        <div className="relative flex items-center justify-center">
            <svg
                height={radius * 2}
                width={radius * 2}
                className="rotate-[-90deg]"
            >
                <circle
                    stroke="currentColor"
                    fill="transparent"
                    strokeWidth={stroke}
                    strokeDasharray={circumference + ' ' + circumference}
                    style={{ strokeDashoffset }}
                    r={normalizedRadius}
                    cx={radius}
                    cy={radius}
                    className="text-indigo-600 transition-all duration-300 ease-in-out"
                />
            </svg>
        </div>
    )
}
