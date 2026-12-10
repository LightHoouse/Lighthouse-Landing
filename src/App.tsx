import { GuideLayer } from "./guide/GuideLayer";
import { Hero } from "./sections/Hero";
import { Nav } from "./sections/Nav";
import { Problem } from "./sections/Problem";
import { Solution } from "./sections/Solution";

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Solution />
      </main>
      <GuideLayer enabled />
    </>
  );
}
