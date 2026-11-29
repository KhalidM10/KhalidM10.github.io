import { kb } from "@/lib/media";

/**
 * A live instrument panel. Every number is real: file sizes are read at build
 * time, and "Downloaded" is filled in by src/client/readout.ts with what this
 * browser has actually fetched.
 */
export default function Readout({ images, fontBytes }: { images: { full: number; dither: number }[]; fontBytes: number }) {
  const full = images.reduce((s, i) => s + i.full, 0);
  const dither = images.reduce((s, i) => s + i.dither, 0);
  const n = images.length;

  return (
    <dl className="readout" data-readout="">
      <div>
        <dt>Signal</dt>
        <dd>
          <b className="on-4g">4G</b>
          <b className="on-3g">3G</b>
          <b className="on-edge">EDGE</b>
          <b className="on-ussd">No data</b>
          <span data-readout-arrived="">your browser doesn&rsquo;t report its speed</span>
        </dd>
      </div>
      <div>
        <dt>Downloaded</dt>
        <dd>
          <b data-readout-loaded="">…</b>
          <span>so far, measured by your browser</span>
        </dd>
      </div>
      <div>
        <dt>Images</dt>
        <dd>
          <b className="on-4g">{`${n} · ${kb(full)}`}</b>
          <span className="on-4g">full colour</span>
          <b className="on-3g">{`${n} · ${kb(dither)}`}</b>
          <span className="on-3g">{`1-bit dither, ${kb(full - dither)} saved`}</span>
          <b className="on-edge">0</b>
          <span className="on-edge">{`skipped, ${kb(full)} saved`}</span>
        </dd>
      </div>
      <div>
        <dt>Fonts</dt>
        <dd>
          <b className="on-4g on-3g">{`3 · ${kb(fontBytes)}`}</b>
          <span className="on-4g on-3g">Anybody, Atkinson Hyperlegible</span>
          <b className="on-edge">0</b>
          <span className="on-edge">{`your system's own, ${kb(fontBytes)} saved`}</span>
        </dd>
      </div>
    </dl>
  );
}
