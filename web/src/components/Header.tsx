import { nav, site } from "@/content/site";
import SignalBars from "./signal/SignalBars";

export default function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="/">
        {site.name}
      </a>
      <nav className="site-nav" aria-label="Main">
        <ul>
          {nav.map((n) => (
            <li key={n.href}>
              <a href={n.href}>{n.label}</a>
            </li>
          ))}
        </ul>
      </nav>
      <SignalBars size="sm" />
    </header>
  );
}
