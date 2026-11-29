
export default function NotFound() {
  return (
    <main id="main" className="lost">
      <p className="lost-bars" aria-hidden>
        <i />
        <i />
        <i />
        <i />
      </p>
      <h1>No service here.</h1>
      <p>This page doesn&rsquo;t exist, or it moved. The rest of the site is one tap away.</p>
      <p>
        <a className="button" href="/">
          Back to the home page
        </a>
      </p>
    </main>
  );
}
