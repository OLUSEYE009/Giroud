import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Story from "./components/Story";
import Proof from "./components/Proof";
import {
  Integrations,
  Stats,
  Pricing,
  FAQ,
  CTA,
  Footer,
} from "./components/Rest";

export default function App() {
  return (
    <div className="grain relative min-h-screen bg-void text-paper antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:rounded-full focus:bg-paper focus:px-4 focus:py-2 focus:text-[13px] focus:text-void"
      >
        Skip to content
      </a>
      <div className="frame relative z-[2] min-h-screen">
        <Nav />
        <main id="main">
          <Hero />
          <Story />
          <Integrations />
          <Proof />
          <Stats />
          <Pricing />
          <FAQ />
          <CTA />
        </main>
        <Footer />
      </div>
    </div>
  );
}
