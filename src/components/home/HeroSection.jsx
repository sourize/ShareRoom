import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Sparkles, Copy, Monitor, Shield } from 'lucide-react'
import { motion } from 'framer-motion'
import Button from '../common/Button'
import { generateRoomCode, formatRoomCode, isValidRoomCode } from '../../utils/roomCode'
import { createRoom } from '../../services/roomService'
import './HeroSection.css'

function HeroSection() {
    const navigate = useNavigate()
    const [roomInput, setRoomInput] = useState('')
    const [generatedCode, setGeneratedCode] = useState(null)
    const [isGenerating, setIsGenerating] = useState(false)
    const [error, setError] = useState('')

    const handleGenerateCode = async () => {
        setIsGenerating(true)
        setError('')
        const code = generateRoomCode()
        await createRoom(code)

        // Show code locally instead of auto-navigating
        setGeneratedCode(code)
        setIsGenerating(false)
    }

    const handleJoinRoom = (e) => {
        e.preventDefault()
        setError('')
        const code = roomInput.trim().toUpperCase()
        if (!code) { setError('Enter a code'); return }
        if (!isValidRoomCode(code)) { setError('Invalid code'); return }
        navigate(`/room/${code}`)
    }

    const handleInputChange = (e) => {
        const formatted = formatRoomCode(e.target.value)
        setRoomInput(formatted)
        setError('')
    }

    const handleCopyCode = async () => {
        if (generatedCode) await navigator.clipboard.writeText(generatedCode)
    }

    const handleGoToRoom = () => {
        if (generatedCode) navigate(`/room/${generatedCode}`)
    }

    return (
        <section className="hero">
            <div className="hero-container-split">

                {/* LEFT: Text & Interactive Box */}
                <div className="hero-left">
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                    >
                        <h1 className="hero-title">
                            Share instantly. <br />
                            <span className="text-grad-gold">No accounts.</span> <br />
                            No limits.
                        </h1>

                        <p className="hero-subtitle">
                            Unlock seamless file sharing in an encrypted environment.
                            Free, private, and powered by real-time technology.
                        </p>

                        <div className="hero-action-box">
                            {!generatedCode ? (
                                <div className="action-box-content">
                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-full justify-between"
                                        onClick={handleGenerateCode}
                                        loading={isGenerating}
                                    >
                                        Generate Room Code <Sparkles size={18} />
                                    </Button>

                                    <div className="divider-row">
                                        <div className="line" />
                                        <span>or</span>
                                        <div className="line" />
                                    </div>

                                    <form onSubmit={handleJoinRoom} className="join-row">
                                        <div className="input-glass-wrapper">
                                            <input
                                                type="text"
                                                placeholder="Enter code..."
                                                value={roomInput}
                                                onChange={handleInputChange}
                                                maxLength={6}
                                            />
                                        </div>
                                        <button type="submit" className="join-icon-btn">
                                            <ArrowRight size={20} />
                                        </button>
                                    </form>
                                </div>
                            ) : (
                                <div className="code-result-box">
                                    <div className="code-result-header">
                                        <span>Room Ready</span>
                                        <button onClick={handleCopyCode} className="text-xs text-gold flex items-center gap-1">
                                            <Copy size={12} /> Copy
                                        </button>
                                    </div>
                                    <div className="code-big">{generatedCode}</div>
                                    <Button variant="primary" size="lg" className="w-full" onClick={handleGoToRoom}>
                                        Enter Room <ArrowRight size={18} />
                                    </Button>
                                </div>
                            )}
                            {error && <p className="hero-error">{error}</p>}
                        </div>
                    </motion.div>
                </div>

                {/* RIGHT: Visuals & Floating Cards */}
                <div className="hero-right">
                    {/* The orb stays in the background but shifted right */}
                    <div className="floating-cards-container">
                        <motion.div
                            className="glass-stat-card card-1"
                            animate={{ y: [0, -15, 0] }}
                            transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                        >
                            <div className="icon-box"><Monitor size={20} /></div>
                            <div>
                                <div className="stat-label">Device Limit</div>
                                <div className="stat-value">Unlimited</div>
                            </div>
                        </motion.div>

                        <motion.div
                            className="glass-stat-card card-2"
                            animate={{ y: [0, -20, 0] }}
                            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                        >
                            <div className="icon-box"><Shield size={20} /></div>
                            <div>
                                <div className="stat-label">Encryption</div>
                                <div className="stat-value">End-to-End</div>
                            </div>
                        </motion.div>
                    </div>
                </div>

            </div>
        </section>
    )
}

export default HeroSection
