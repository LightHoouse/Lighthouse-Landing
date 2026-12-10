import { GuideLayer } from "./guide/GuideLayer";
import { Hero } from "./sections/Hero";
import { Nav } from "./sections/Nav";
import { Problem } from "./sections/Problem";
import { Solution } from "./sections/Solution";
import { Features } from "./sections/Features";
import { HowItWorks } from "./sections/HowItWorks";
import { Audience } from "./sections/Audience";

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <Features />
        <HowItWorks />
        <Audience />
      </main>
      <GuideLayer enabled />
    </>
  );
}
