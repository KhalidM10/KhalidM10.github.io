import { site } from "@/content/site";
import { visibleProjects } from "@/content/work";
import { imageCost, richFontBytes } from "@/lib/media";
import SignalBars from "./signal/SignalBars";
import Readout from "./signal/Readout";

export default function Hero() {
  // every screenshot on the home page, so the readout can show what each level costs
  const images = visibleProjects.flatMap((p) => (p.cover.type === "image" ? [imageCost(p.cover.name)] : []));

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-mark">
        {/* inline h1 + <br>, so the bars sit right after "Rabe" whatever its width */}
        <h1 id="hero-title" className="hero-name">
          <span>Khalid</span>{" "}
          <br />
          <span>Rabe</span>
        </h1>
        <SignalBars size="lg" label={false} />
      </div>
      <div className="hero-copy">
        <p className="hero-line">
          {site.role} in {site.basedIn}, from {site.from}. {site.line}
        </p>
        <p className="hero-hint">
          This site holds up too. Weaken your signal with the bars and watch it adapt, from full colour down to a USSD
          menu that needs no data at all.
        </p>
      </div>
      <Readout images={images} fontBytes={richFontBytes()} />
    </section>
  );
}
