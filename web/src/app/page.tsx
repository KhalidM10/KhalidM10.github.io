import SmoothScroll from "@/components/providers/SmoothScroll";
import Preloader from "@/components/Preloader";
import Nav from "@/components/Nav";
import Cursor from "@/components/Cursor";
import Reveals from "@/components/motion/Reveals";
import Interactions from "@/components/motion/Interactions";
import Hero from "@/components/sections/Hero";
import Intro from "@/components/sections/Intro";
import About from "@/components/sections/About";
import Marquee from "@/components/sections/Marquee";
import Capabilities from "@/components/sections/Capabilities";
import Work from "@/components/sections/Work";
import Projects from "@/components/sections/Projects";
import Process from "@/components/sections/Process";
import Experience from "@/components/sections/Experience";
import Closer from "@/components/sections/Closer";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <SmoothScroll>
      <Preloader />
      <Nav />
      <main id="main">
        <Hero />
        <Intro />
        <About />
        <Marquee />
        <Capabilities />
        <Work />
        <Projects />
        <Process />
        <Experience />
        <Closer />
        <Contact />
      </main>
      <Cursor />
      <Interactions />
      <div className="grain" aria-hidden />
      {/* last, so pinned sections register their spacing first */}
      <Reveals />
    </SmoothScroll>
  );
}
