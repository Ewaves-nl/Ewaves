/** Last-resort page when the server could not render at all: plain HTML in the EWaves look, no scripts needed. */
export function renderErrorPage(): string {
  return `<!doctype html>
<html lang="nl">
  <head>
    <meta charset="utf-8" />
    <title>Deze pagina laadde niet | EWaves</title>
    <meta name="robots" content="noindex" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font: 16px/1.6 system-ui, -apple-system, "Segoe UI", sans-serif; background: #0f0f0f; color: #f4f4f4; display: grid; place-items: center; min-height: 100vh; margin: 0; padding: 1.5rem; }
      .card { max-width: 34rem; width: 100%; text-align: center; padding: 2.5rem 1.75rem; background: #181818; border: 1px solid #2c2c2c; border-radius: 4px; }
      .brand { font-weight: 900; font-style: italic; letter-spacing: 0.06em; font-size: 1.4rem; margin: 0 0 1.5rem; }
      .brand span, .eyebrow { color: #ff6400; }
      .eyebrow { font-size: 0.75rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; margin: 0 0 0.5rem; }
      h1 { font-size: 1.6rem; line-height: 1.2; margin: 0 0 0.75rem; text-transform: uppercase; font-style: italic; }
      p { color: #a8a8a8; margin: 0 0 1.75rem; }
      .actions { display: flex; gap: 0.6rem; justify-content: center; flex-wrap: wrap; }
      a, button { padding: 0.8rem 1.2rem; border-radius: 3px; font: inherit; font-size: 0.8rem; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; cursor: pointer; text-decoration: none; border: 1px solid #3a3a3a; background: transparent; color: #f4f4f4; }
      .primary { background: #ff6400; border-color: #ff6400; color: #111; }
      a:hover, button:hover { border-color: #ff6400; }
      @media (max-width: 480px) { .actions { flex-direction: column; } }
    </style>
  </head>
  <body>
    <div class="card">
      <p class="brand">E<span>WAVES</span></p>
      <p class="eyebrow">Melding</p>
      <h1>Deze pagina laadde niet.</h1>
      <p>Er ging aan onze kant iets mis. Probeer het opnieuw, of ga verder via een van de links hieronder.</p>
      <div class="actions">
        <button class="primary" onclick="location.reload()">Opnieuw proberen</button>
        <a href="/">Naar de homepage</a>
        <a href="/e-crossers">E-crossers</a>
        <a href="/contact">Contact</a>
      </div>
    </div>
  </body>
</html>`;
}
