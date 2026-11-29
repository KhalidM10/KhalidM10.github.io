import { site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="site-footer">
      <p>
        © {new Date().getFullYear()} {site.fullName}
      </p>
      <p className="footer-route" aria-label="Kenya to Turkey">
        +254 → +90
      </p>
      <p>
        No tracking. Works on EDGE.{" "}
        <a href="https://github.com/KhalidM10/khalidm10.github.io" rel="noopener">
          Source on GitHub
        </a>
      </p>
    </footer>
  );
}
