import { ModalProvider } from './components/modals.jsx'
import Navbar from './sections/Navbar.jsx'
import Hero from './sections/Hero.jsx'
import PhotoFan from './sections/PhotoFan.jsx'
import FeatureBento from './sections/FeatureBento.jsx'
import FeatureRows from './sections/FeatureRows.jsx'
import CardRail from './sections/CardRail.jsx'
import IndustryCards from './sections/IndustryCards.jsx'
import FinalCta from './sections/FinalCta.jsx'
import Footer from './sections/Footer.jsx'

export default function App() {
  return (
    <ModalProvider>
      <a href="#main" className="type-button sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-primary focus:p-4 focus:text-on-primary">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <PhotoFan />
        <FeatureBento />
        <FeatureRows />
        <CardRail />
        <IndustryCards />
        <FinalCta />
      </main>
      <Footer />
    </ModalProvider>
  )
}
