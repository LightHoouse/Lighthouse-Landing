import { GuideLayer } from "./guide/GuideLayer";
import { Hero } from "./sections/Hero";
import { Nav } from "./sections/Nav";

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
      </main>
      <GuideLayer enabled />
    </>
  );
}
