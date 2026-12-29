(() => {
  const root = document.documentElement, base = new URL(".", document.currentScript.src);
  const KEY = "tabco_theme";
  const url = p => new URL(p, base).href;
  const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), { className: cls }, props);
  const header = el("header", "ui-header"), row = el("div", "ui-row"), nav = el("nav", "ui-nav");
  const back = el("button", "ui-btn ui-icon", { type: "button" });
  const brand = el("a", "ui-brand", { href: url("index.html"), innerHTML: `<img src="${url("assets/logo.jpeg")}" alt="TABCO">` });
  const theme = el("button", "ui-switch", { type: "button", innerHTML: "<span>☀️</span><span>🌙</span><i></i>" });
  theme.setAttribute("role", "switch");
  const home = location.pathname === base.pathname || location.pathname === base.pathname + "index.html";
  back.hidden = home;
  back.onclick = () => {
    if (document.referrer.startsWith(base.href) && history.length > 1) history.back();
    else location.href = url("index.html");
  };
  const pages = [["index.html","صفحه اصلی","Home"],["inquiry/","استعلام","Inquiry"],["analysis.html","فاز ۱","Phase 1"],["phase2.html","فاز ۲","Phase 2"],["phase3.html","فاز ۳","Phase 3"]];
  const links = pages.map(([p, fa, en]) => {
    const a = el("a", "", { href: url(p) });
    const path = new URL(a.href).pathname;
    if (location.pathname === path || (p === "index.html" && home)) a.setAttribute("aria-current", "page");
    a.dataset.fa = fa; a.dataset.en = en;
    nav.append(a); return a;
  });
  const label = () => {
    const en = root.lang === "en", dark = root.dataset.theme === "dark";
    links.forEach(a => a.textContent = en ? a.dataset.en : a.dataset.fa);
    back.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="${en ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6"}"/></svg>`;
    back.title = en ? "Back" : "بازگشت"; back.setAttribute("aria-label", back.title);
    theme.setAttribute("aria-checked", dark); theme.setAttribute("aria-label", en ? "Dark theme" : "تم تیره");
  };
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const apply = t => { root.dataset.theme = t; try { localStorage.setItem(KEY, t); } catch {} label(); };
  theme.onclick = () => apply(root.dataset.theme === "dark" ? "light" : "dark");
  row.append(brand, nav, theme);
  const lang = document.getElementById("langToggle");
  if (lang) row.append(lang);
  row.append(back);
  header.append(row);
  const sections = document.querySelectorAll('header.topbar nav a[href^="#"]');
  if (sections.length) { const sub = el("nav", "ui-sub"); sub.append(...sections); row.insertBefore(sub, theme); }
  document.body.prepend(header);
  apply(read() || "light");
  new MutationObserver(label).observe(root, { attributeFilter: ["lang", "data-theme"] });
})();
