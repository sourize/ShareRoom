import Header from '../components/common/Header'
import HeroSection from '../components/home/HeroSection'
import AbstractAnimation from '../components/home/AbstractAnimation'
import './HomePage.css'

function HomePage() {
    return (
        <div className="home-page">
            <Header />

            <main className="home-main">
                <div className="home-container">
                    <HeroSection />

                    <div className="home-animation">
                        <AbstractAnimation />
                    </div>
                </div>
            </main>

            {/* Decorative elements */}
            <div className="home-decoration">
                <div className="decoration-circle decoration-circle-1"></div>
                <div className="decoration-circle decoration-circle-2"></div>
                <div className="decoration-circle decoration-circle-3"></div>
            </div>
        </div>
    )
}

export default HomePage
