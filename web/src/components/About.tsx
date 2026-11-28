import { experience, site, stack } from "@/content/site";
import { resumeBytes, kb } from "@/lib/media";

export default function About() {
  const resume = resumeBytes();
  return (
    <section id="about" className="about" aria-labelledby="about-title">
      <div className="section-head">
        <h2 id="about-title">About</h2>
      </div>
      <div className="about-grid">
        <div className="about-visual">
          {site.photo ? (
            <figure className="photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.photo.src} alt={site.photo.alt} width={site.photo.width} height={site.photo.height} loading="lazy" />
            </figure>
          ) : (
            <SimCard />
          )}
        </div>
        <div className="about-text">
          <p className="about-lede">
            I grew up in {site.from} and moved to {site.basedIn} to study Software Development at Istanbul Aydın
            University.
          </p>
          <p>
            Most of what I build is for people in Kenya: a Nairobi business, a health platform priced in shillings,
            intercity bus booking. So I design for slow networks, small screens and WhatsApp, and this site works without
            any of them.
          </p>
          <dl className="facts">
            <div>
              <dt>Based in</dt>
              <dd>{site.basedIn}, Türkiye</dd>
            </div>
            <div>
              <dt>From</dt>
              <dd>{site.from}, Kenya</dd>
            </div>
            <div>
              <dt>Speaks</dt>
              <dd>{site.languages.join(", ")}</dd>
            </div>
            <div>
              <dt>Works with</dt>
              <dd>{stack.join(", ")}</dd>
            </div>
          </dl>
          <h3 className="about-sub">Experience</h3>
          <ol className="timeline">
            {experience.map((e) => (
              <li key={e.title}>
                <p className="timeline-time">{e.time}</p>
                <p className="timeline-title">{e.title}</p>
                <p className="timeline-text">{e.text}</p>
              </li>
            ))}
          </ol>
          <p>
            <a className="button" href={site.resume.href} download={site.resume.filename}>
              Download my CV <span className="button-note">PDF · {kb(resume)}</span>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

/** Shown until a real photo is added in content/site.ts. */
function SimCard() {
  return (
    <div className="sim" role="img" aria-label={`A SIM card printed with ${site.name}, ${site.from} to ${site.basedIn}`}>
      <div className="sim-chip" aria-hidden>
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <p className="sim-name" aria-hidden>
        {site.name}
      </p>
      <p className="sim-route" aria-hidden>
        +254 {site.from} → +90 {site.basedIn}
      </p>
      <p className="sim-langs" aria-hidden>
        EN · SW · SO · AR
      </p>
    </div>
  );
}
