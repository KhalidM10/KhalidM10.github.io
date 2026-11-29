import { visibleProjects, type Block, type Project } from "@/content/work";
import { rich } from "@/lib/rich";
import Figure from "@/components/Figure";

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case "p":
      return <p>{rich(block.text)}</p>;
    case "list":
      return (
        <ul className="case-list">
          {block.items.map((item, i) => (
            <li key={i}>{rich(item)}</li>
          ))}
        </ul>
      );
    case "pre":
      return (
        <figure className="fig fig-code">
          <div className="fig-bar" aria-hidden>
            <span>{block.label}</span>
            <span>text · on every level</span>
          </div>
          <pre className="diagram">{block.text}</pre>
        </figure>
      );
    case "table":
      return (
        <table className="data">
          <caption>{block.label}</caption>
          <thead>
            <tr>
              {block.head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((r) => (
              <tr key={r.cells[0]} className={r.best ? "is-best" : undefined}>
                {r.cells.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      );
    case "figure":
      return <Figure figure={block.figure} caption={block.caption} />;
  }
}

export default function CaseStudy({ project: p }: { project: Project }) {
  const i = visibleProjects.findIndex((x) => x.slug === p.slug);
  const next = visibleProjects[(i + 1) % visibleProjects.length];

  return (
    <main id="main" className="case">
      <p className="case-back">
        <a href="/#work">← All work</a>
      </p>
      <header className="case-head">
        <p className="project-kind">
          <span className={`status status-${p.status === "Live" ? "live" : "other"}`}>{p.status}</span> {p.kind}
        </p>
        <h1 className="case-title">{p.title}</h1>
        <p className="case-line">{p.line}</p>
      </header>

      <dl className="case-meta">
        {p.meta.map((m) => (
          <div key={m.k}>
            <dt>{m.k}</dt>
            <dd>
              {m.href ? (
                <a href={m.href} target="_blank" rel="noopener">
                  {m.v}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                m.v
              )}
            </dd>
          </div>
        ))}
      </dl>

      <div className="case-cover">
        <Figure figure={p.cover} caption={p.coverCaption} />
      </div>

      <aside className="survives survives-case" aria-label="The condition this project had to survive">
        <p className="survives-label">Has to survive</p>
        <p className="survives-condition">{p.survives.condition}</p>
        <p className="survives-how">{p.survives.how}</p>
      </aside>

      <div className="case-body">
        {p.sections.map((s) => (
          <section key={s.heading} className="case-section">
            <h2>{s.heading}</h2>
            <div className="case-blocks">
              {s.blocks.map((b, j) => (
                <BlockView key={j} block={b} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <nav className="case-next" aria-label="Next project">
        <p>Next project</p>
        <a href={`/work/${next.slug}/`}>
          {next.title} <span aria-hidden>→</span>
        </a>
      </nav>
    </main>
  );
}
