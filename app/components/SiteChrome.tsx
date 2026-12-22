export type SiteSection = {
  href: string;
  label: string;
};

const FEEDBACK_URL = "https://github.com/ethereum/finality-watch/issues/new/choose";

export function ExternalArrow() {
  return <span aria-hidden="true">↗</span>;
}

function BrandMark() {
  return (
    <span className="brand-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

export function WipBanner() {
  return (
    <aside className="wip-banner" aria-label="Work in progress notice">
      <div>
        <strong>Work in progress</strong>
        <span>
          This research preview is under active development. {" "}
          <a
            aria-label="Share feedback on GitHub (opens in a new tab)"
            href={FEEDBACK_URL}
            rel="noreferrer"
            target="_blank"
          >
            Share feedback <ExternalArrow />
          </a>
        </span>
      </div>
    </aside>
  );
}

export function SiteHeader({ sections }: { sections: readonly SiteSection[] }) {
  return (
    <header className="site-header" id="top">
      <a className="brand" href="#top" aria-label="finality.watch home">
        <BrandMark />
        finality<span>.watch</span>
      </a>
      <nav aria-label="Primary navigation">
        {sections.map((section) => (
          <a href={section.href} key={section.href}>
            {section.label}
          </a>
        ))}
      </nav>
    </header>
  );
}

export function SiteFooter({ tagline }: { tagline: string }) {
  return (
    <footer>
      <a className="brand footer-brand" href="#top">
        <BrandMark />
        finality<span>.watch</span>
      </a>
      <p>{tagline}</p>
      <div className="footer-links">
        <a
          aria-label="Share feedback on GitHub (opens in a new tab)"
          href={FEEDBACK_URL}
          rel="noreferrer"
          target="_blank"
        >
          Share feedback <ExternalArrow />
        </a>
        <a
          aria-label="View finality.watch source on GitHub (opens in a new tab)"
          href="https://github.com/ethereum/finality-watch"
          rel="noreferrer"
          target="_blank"
        >
          View source <ExternalArrow />
        </a>
        <a href="#top">Back to top ↑</a>
      </div>
    </footer>
  );
}
