const appUrl = process.env.NEXT_PUBLIC_QURL_APP_URL;

if (!appUrl || !/^https?:\/\//.test(appUrl)) {
  throw new Error("Set NEXT_PUBLIC_QURL_APP_URL to the absolute qurl application URL before building.");
}

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <div className="fabric" aria-hidden="true" />
      <header className="header hv-site-header">
        <div className="container header-inner hv-site-header__inner">
          <a className="wordmark hv-site-header__brand" href="/" aria-label="qurl home">qurl<span>.</span></a>
          <nav className="hv-site-header__nav" aria-label="Main navigation">
            <a href="#why-qurl">Why qurl</a>
            <a href="#how-it-works">How it works</a>
            <a href="https://github.com/HaivenLabs/qurl">Open source</a>
          </nav>
          <div className="header-actions"><a className="header-signin" href={`${appUrl}/product`}>Open studio</a><a className="button hv-marketing-button button-light header-action" href={`${appUrl}/register`}>Create a QR code</a></div>
          <details className="mobile-menu">
            <summary aria-label="Open navigation"><span className="menu-lines" aria-hidden="true" /></summary>
            <div className="mobile-menu-panel">
              <a href="#why-qurl">Why qurl</a><a href="#how-it-works">How it works</a>
              <a href="https://github.com/HaivenLabs/qurl">Open source</a>
              <a href={`${appUrl}/product`}>Open studio</a>
              <a className="mobile-primary" href={`${appUrl}/register`}>Create a QR code</a>
            </div>
          </details>
        </div>
      </header>
      <main id="main-content">
        <section className="container hero hv-marketing-hero">
          <div className="hero-copy hv-marketing-hero__copy">
            <p className="eyebrow">A Haiven product</p>
            <h1>QR codes without<br />the weird stuff.</h1>
            <p className="lede">Make something worth scanning. qurl gives you creative control and a direct path to your destination.</p>
            <div className="actions hv-marketing-actions">
              <a className="button hv-marketing-button button-light" href={`${appUrl}/register`}>Create a QR code</a>
              <a className="button hv-marketing-button button-outline" href="#why-qurl">Meet qurl</a>
            </div>
            <p className="hero-note">Create an account to keep your QR work together.</p>
          </div>
          <aside className="qr-showcase" aria-label="A working qurl QR code example">
            <div className="qr-showcase-top"><span>QURL / FIELD NOTE 01</span><span className="qr-live"><i aria-hidden="true" /> LIVE CODE</span></div>
            <div className="qr-paper"><img src="/products/qurl/images/qurl-example.svg" width="320" height="320" alt="Scan to visit example.com" /></div>
            <div className="qr-showcase-bottom"><div><span className="qr-label">DIRECT LINK</span><strong>One scan. Straight there.</strong><span>example.com · no detours</span></div><span className="qr-arrow" aria-hidden="true">↗</span></div>
          </aside>
        </section>
        <section className="container introduction" id="why-qurl">
          <div>
            <p className="eyebrow">Your link. Your rules.</p>
            <h2>A little square.<br />A lot of possibility.</h2>
          </div>
          <p>Put a menu on a table, a portfolio in someone’s hand, or a Wi-Fi connection on the wall. qurl makes the connection simple, useful, and yours.</p>
        </section>
        <section className="panel" id="how-it-works">
          <div className="container">
            <p className="eyebrow dark-eyebrow">Made to work beautifully</p>
            <h2>Make it yours.<br />Keep it direct.</h2>
            <div className="features">
              <article><h3>Point where you choose.</h3><p>A direct QR code contains your destination. No surprise redirects, forced short links, or hidden tracking.</p></article>
              <article><h3>Give it character.</h3><p>Explore colors, shapes, markers, frames, and logos to make your code feel like it belongs to you.</p></article>
              <article><h3>Start with a space of your own.</h3><p>Sign in to create, download, and return to your QR projects in one place.</p></article>
            </div>
          </div>
        </section>
        <section className="container closing">
          <p className="eyebrow">Ready when you are</p>
          <h2>Make something<br />worth scanning.</h2>
          <a className="button button-light" href={`${appUrl}/register`}>Create a QR code</a>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <a className="wordmark" href="/">qurl<span>.</span></a>
          <p>An open-source product from Haiven Labs.</p>
          <div><a href="https://github.com/HaivenLabs/qurl">GitHub</a><a href="https://haiven.studio/">Haiven Labs</a></div>
        </div>
      </footer>
    </>
  );
}
