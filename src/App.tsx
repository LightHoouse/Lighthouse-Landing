import { GuideProvider, useGuide } from "./guide/GuideContext";
import { GuideLayer } from "./guide/GuideLayer";
import { Audience } from "./sections/Audience";
import { Cta } from "./sections/Cta";
import { Faq } from "./sections/Faq";
import { Features } from "./sections/Features";
import { Footer } from "./sections/Footer";
import { Hero } from "./sections/Hero";
import { HowItWorks } from "./sections/HowItWorks";
import { Island } from "./sections/Island";
import { Nav } from "./sections/Nav";
import { Problem } from "./sections/Problem";
import { Solution } from "./sections/Solution";

function Page() {
  const { enabled } = useGuide();
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <Features />
        <Island />
        <HowItWorks />
        <Audience />
        <Faq />
        <Cta />
      </main>
      <Footer />
      <GuideLayer enabled={enabled} />
    </>
  );
}

export default function App() {
  return (
    <GuideProvider>
      <Page />
    </GuideProvider>
  );
}
