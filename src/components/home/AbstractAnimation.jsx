import { motion } from 'framer-motion'
import './AbstractAnimation.css'

function AbstractAnimation() {
    return (
        <div className="abstract-container">
            {/* Main Liquid Orb */}
            <div className="liquid-orb-container">
                <div className="liquid-orb"></div>
                <div className="liquid-orb-inner"></div>
                <div className="liquid-glow"></div>
            </div>

            {/* Floating particles around it */}
            {[...Array(5)].map((_, i) => (
                <motion.div
                    key={i}
                    className="star-particle"
                    initial={{
                        opacity: 0,
                        scale: 0,
                        x: Math.random() * 400 - 200,
                        y: Math.random() * 400 - 200
                    }}
                    animate={{
                        opacity: [0, 1, 0],
                        scale: [0, 1.5, 0],
                        y: [0, -50]
                    }}
                    transition={{
                        duration: 3 + Math.random() * 2,
                        repeat: Infinity,
                        delay: Math.random() * 2,
                        ease: "easeInOut"
                    }}
                    style={{
                        left: '50%',
                        top: '50%'
                    }}
                />
            ))}
        </div>
    )
}

export default AbstractAnimation
