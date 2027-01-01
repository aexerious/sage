import { useState } from "react";
import { MotionProvider } from "@/lib/motion";
import { ConceptDialog } from "@/components/site/ConceptDialog";
import { Bento } from "@/components/bento/Bento";
import { BuiltFor } from "@/components/site/BuiltFor";
import { CapabilityMarquee } from "@/components/site/CapabilityMarquee";
import { About } from "@/components/site/About";
import { ClosingCta } from "@/components/site/ClosingCta";
import { Footer } from "@/components/site/Footer";
import { Research } from "@/components/site/Research";
import { Showcase } from "@/components/showcase/Showcase";
import { Hero } from "@/components/site/Hero";
import { Nav } from "@/components/site/Nav";

export default function App() {
  const [signIn, setSignIn] = useState(false);
  return (
    <MotionProvider>
      <div id="top" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed! focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-white focus:px-4! focus:py-2.5! focus:text-void">Skip to content</a>
      <Nav onSignIn={() => setSignIn(true)} />
      <main id="main" tabIndex={-1} className="frame outline-none">
        <Hero />
        <CapabilityMarquee />
        <BuiltFor />
        <Bento />
        <Showcase />
        <Research />
        <About />
        <ClosingCta />
      </main>
      <Footer />
      <ConceptDialog open={signIn} onClose={() => setSignIn(false)} />
    </MotionProvider>
  );
}
