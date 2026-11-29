import { visibleProjects } from "@/content/work";
import Figure from "./Figure";

export default function Work() {
  return (
    <section id="work" className="work" aria-labelledby="work-title">
      <div className="section-head">
        <h2 id="work-title">Work</h2>
        <p>
          {visibleProjects.length} projects. Each one had a real condition to survive, and that condition shaped the
          build.
        </p>
      </div>
      <ol className="projects">
        {visibleProjects.map((p) => {
          const live = p.meta.find((m) => m.k === "Link" && m.href);
          return (
            <li key={p.slug} className="project">
              <div className="project-text">
                <p className="project-kind">
                  <span className={`status status-${p.status === "Live" ? "live" : "other"}`}>{p.status}</span>{" "}
                  {p.kind}
                </p>
                <h3 className="project-title">
                  <a href={`/work/${p.slug}/`}>{p.title}</a>
                </h3>
                <p className="project-line">{p.line}</p>
                <div className="survives">
                  <p className="survives-label">Has to survive</p>
                  <p className="survives-condition">{p.survives.condition}</p>
                  <p className="survives-how">{p.survives.how}</p>
                </div>
                <p className="project-stack">{p.stack.join(" · ")}</p>
                <p className="project-links">
                  <a href={`/work/${p.slug}/`}>
                    Read the case study<span className="sr-only">: {p.title}</span>
                  </a>
                  {live?.href && (
                    <a href={live.href} target="_blank" rel="noopener">
                      {live.href.includes("github.com") ? "Source on GitHub" : "Visit the live site"}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  )}
                </p>
              </div>
              <Figure figure={p.cover} caption={p.coverCaption} />
            </li>
          );
        })}
      </ol>
    </section>
  );
}
