(() => {
  const id = "G-2GCC51TB88";
  const key = "analytics-consent-v1";
  const host = document.getElementById("cookie-settings");
  if (!host || host.shadowRoot) return;

  const root = host.attachShadow({ mode: "open" });
  root.innerHTML = `
    <style>
      :host { display:block; width:min(1120px,88%); margin:0 auto 24px; }
      button { font:600 15px Arial; min-height:44px; cursor:pointer; color:#fafafa;
        background:none; border:0; padding:0; text-decoration:underline; text-underline-offset:4px; }
      aside { position:fixed; z-index:9999; bottom:0; left:0; right:0;
        background:#101010; border-top:1px solid #444; max-height:75vh; overflow:auto; }
      section { width:min(1120px,88%); margin:auto; padding:20px 0 calc(20px + env(safe-area-inset-bottom));
        display:flex; align-items:center; gap:20px; justify-content:space-between; }
      p { margin:0; max-width:680px; color:#ccc; font:16px/1.5 Arial; }
      strong { display:block; font:bold 20px Arial; letter-spacing:-.035em; margin-bottom:5px; color:white; }
      div { display:flex; gap:12px; }
      div button { border:1px solid #888; border-radius:40px; padding:0 22px; text-decoration:none; }
      div button:last-child { background:#fafafa; color:#090909; }
      a { display:inline-block; color:#ddd; font:15px/44px Arial; margin-right:20px; text-underline-offset:4px; }
    p a { margin:0; line-height:inherit; }
    button:hover { opacity:.8; }
      button:focus-visible { outline:2px solid white; outline-offset:4px; }
      @media(max-width:850px) { section { flex-direction:column; align-items:stretch; gap:14px; }
        div button { flex:1; padding:0 8px; } }
    </style>
    <a href="/privacidade.html"></a>
    <button></button>
    <aside hidden aria-labelledby="title"><section>
      <p><strong id="title"></strong><span></span> <a href="/privacidade.html"></a></p>
      <div><button></button><button></button></div>
    </section></aside>`;
  const [settings, deny, allow] = root.querySelectorAll("button");
  const panel = root.querySelector("aside");
  const labels = {
    pt: ["Preferências de cookies", "Cookies de análise", "Posso usar o Google Analytics para saber quais páginas do portfólio e do blog recebem visitas? Você pode mudar sua escolha no fim da página.", "Recusar", "Permitir"],
    en: ["Cookie preferences", "Analytics cookies", "May I use Google Analytics to see which portfolio and blog pages people visit? You can change your choice at the bottom of the page.", "Decline", "Allow"],
    es: ["Preferencias de cookies", "Cookies de análisis", "¿Puedo usar Google Analytics para saber qué páginas del portafolio y del blog reciben visitas? Puedes cambiar tu elección al final de la página.", "Rechazar", "Permitir"]
  };
  function translate() {
    const lang = document.documentElement.lang.slice(0, 2);
    const copy = labels[lang] || labels.pt;
    root.querySelectorAll("a").forEach(link => {
      link.textContent = {en:"Privacy policy (PT)", es:"Privacidad (PT)"}[lang] || "Política de privacidade";
    });
    [settings, root.querySelector("strong"), root.querySelector("span"), deny, allow]
      .forEach((element, i) => element.textContent = copy[i]);
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement, { attributeFilter: ["lang"] });

  function startEvents(gtag) {
    const article = location.pathname.startsWith("/blog/") && document.querySelector("main article .body");
    const area = article ? "article" : location.pathname.startsWith("/blog/") ? "blog" : "portfolio";
    function track(name, params = {}) {
      if (active) gtag("event", name, { site_area: area, ...params });
    }

    document.addEventListener("click", event => {
      const link = event.target.closest("a[href]");
      if (!link) return;
      const url = new URL(link.href);
      const home = url.origin === location.origin && url.pathname === "/";
      const project = link.closest("[data-project]");
      if (project) {
        track("project_click", {
          project_name: project.dataset.project,
          destination: link.matches(".project-repo") ? "repository" : "demo"
        });
        return;
      }
      if (home && area !== "portfolio") track("blog_to_portfolio", { destination: url.hash === "#contact" ? "contact" : "home" });
      if (home && url.hash === "#contact") track("contact_click", { method: "section" });
      if (url.protocol === "mailto:") track("contact_click", { method: "email" });
      if (link.matches(".resume")) track("resume_click");
      if (area === "portfolio" && url.pathname === "/blog/") track("portfolio_to_blog");
      if (link.matches(".entry")) track("article_click", { article_slug: url.pathname.split("/")[2] });
      if (url.hostname === "www.linkedin.com" && url.pathname.startsWith("/in/nathanzd")) {
        track("contact_click", { method: "linkedin" });
      }
    });
    document.querySelector("#contact form")?.addEventListener("submit", () => track("contact_submit_attempt"));

    if (!article) return;
    const params = { article_slug: location.pathname.split("/")[2] };
    track("article_view", params);
    let visibleMs = 0;
    let since = document.hidden ? null : performance.now();
    let reached = false;
    let timer;
    function check() {
      clearTimeout(timer);
      if (since === null) return;
      const bounds = article.getBoundingClientRect();
      reached ||= bounds.top + bounds.height * .75 <= innerHeight;
      const remaining = 30000 - visibleMs - (performance.now() - since);
      if (remaining > 0) timer = setTimeout(check, remaining);
      else if (reached) {
        track("article_read", params);
        window.removeEventListener("scroll", check);
        document.removeEventListener("visibilitychange", visibility);
      }
    }
    function visibility() {
      if (since !== null) visibleMs += performance.now() - since;
      since = document.hidden ? null : performance.now();
      check();
    }
    window.addEventListener("scroll", check, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    check();
  }

  let active = false;
  function apply(choice) {
    panel.hidden = host.hasAttribute("data-private") || choice === "yes" || choice === "no";
    if (choice !== "yes") {
      window["ga-disable-" + id] = true;
      for (const cookie of document.cookie.split(";")) {
        const name = cookie.trim().split("=")[0];
        if (!/^_ga(?:_|$)/.test(name)) continue;
        const expired = name + "=; Max-Age=0; Path=/";
        document.cookie = expired;
        document.cookie = expired + "; Domain=nathanzd.com";
      }
      if (active) { active = false; location.reload(); }
      return;
    }
    if (active || host.hasAttribute("data-private")) return;
    active = true;
    window["ga-disable-" + id] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    gtag("js", new Date());
    gtag("config", id, { allow_google_signals: false, allow_ad_personalization_signals: false });
    startEvents(gtag);
    const tag = document.createElement("script");
    tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
    document.head.append(tag);
  }

  function save(choice) {
    try { localStorage.setItem(key, choice); } catch { /* Current page only */ }
    apply(choice);
  }
  settings.onclick = () => {
    panel.hidden = false;
    deny.focus();
  };
  deny.onclick = () => save("no");
  allow.onclick = () => save("yes");
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) apply(event.newValue);
  });
  new ResizeObserver(() => {
    host.style.paddingBottom = panel.offsetHeight + "px";
  }).observe(panel);

  function restore() {
    let saved;
    try { saved = localStorage.getItem(key); } catch { /* Ask on each page */ }
    apply(saved);
  }
  window.addEventListener("pageshow", event => {
    if (event.persisted) restore();
  });
  restore();
})();
