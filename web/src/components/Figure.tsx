import type { Figure as FigureData } from "@/content/work";
import { imageCost, kb } from "@/lib/media";
import SeatHold from "./visuals/SeatHold";

/**
 * A figure that knows what it costs. Screenshots are CSS background images,
 * so the browser only downloads the version the current signal level asks
 * for: full colour on 4G, a 1-bit dither on 3G, nothing on EDGE. The rules
 * are generated at build time with URLs relative to the stylesheet, so the
 * site works from any folder, not just a domain root.
 */
export default function Figure({ figure, caption }: { figure: FigureData; caption?: string }) {
  if (figure.type === "image") {
    const cost = imageCost(figure.name);
    return (
      <figure className="fig fig-image">
        <div className="fig-bar" aria-hidden>
          <span>
            {figure.width}×{figure.height}
          </span>
          <span className="on-4g">webp · {kb(cost.full)}</span>
          <span className="on-3g">1-bit dither · {kb(cost.dither)}</span>
          <span className="on-edge">not loaded · {kb(cost.full)} saved</span>
        </div>
        {/* the image URLs live in generated CSS (scripts/build.mjs), one rule per level */}
        <div
          className={`fig-img shot-${figure.name}`}
          role="img"
          aria-label={figure.alt}
          style={{ aspectRatio: `${figure.width} / ${figure.height}` }}
        />
        <p className="fig-skipped">
          <span>[Image skipped on EDGE · {kb(cost.full)} saved]</span> {figure.alt}
        </p>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }

  return (
    <figure className={`fig fig-code fig-${figure.type}`}>
      <div className="fig-bar" aria-hidden>
        <span>drawn in code</span>
        <span>HTML · under 2 KB · on every level</span>
      </div>
      <div className="fig-body">
        {figure.type === "architecture" && <Architecture />}
        {figure.type === "confusion" && <Confusion />}
        {figure.type === "seats" && <SeatHold />}
      </div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

function Architecture() {
  return (
    <pre
      className="diagram"
      role="img"
      aria-label="Architecture: clients reach an API gateway, which routes to auth, document and notification services. The document service publishes events through RabbitMQ to the notification service. A Celery worker with Redis handles AI processing. PostgreSQL, Redis, Prometheus and Grafana support the system."
    >
      {`client
  │
  ▼
api-gateway :8080        JWT · rate limits · circuit breaker
  ├──▶ auth-service          sign-in · tokens
  ├──▶ document-service      upload · OCR · summaries · search
  │      └─ document.created ─▶ RabbitMQ ─▶ notification-service
  └──▶ notification-service

celery worker ◀─ Redis    embeddings · entities · sentiment
PostgreSQL ×3 · Redis cache · Prometheus + Grafana`}
    </pre>
  );
}

function Confusion() {
  return (
    <table className="confusion">
      <caption className="sr-only">Random forest predictions against the truth, on 656 test samples</caption>
      <thead>
        <tr>
          <td />
          <th scope="col">Model said unsafe</th>
          <th scope="col">Model said safe</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">Actually unsafe · 412</th>
          <td>
            <b>350</b>{" "}
            <span>caught</span>
          </td>
          <td className="is-danger">
            <b>62</b>{" "}
            <span>unsafe water called safe</span>
          </td>
        </tr>
        <tr>
          <th scope="row">Actually safe · 244</th>
          <td>
            <b>152</b>{" "}
            <span>safe water missed</span>
          </td>
          <td>
            <b>92</b>{" "}
            <span>found</span>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
