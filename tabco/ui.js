(() => {
  const root = document.documentElement, base = new URL(".", document.currentScript.src);
  const url = p => new URL(p, base).href;
  const el = (tag, cls, props = {}) => Object.assign(document.createElement(tag), { className: cls }, props);
  const icon = d => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="${d}"/></svg>`;
  const home = location.pathname === base.pathname || location.pathname === base.pathname + "index.html";
  const header = el("header", "ui-header"), row = el("div", "ui-row");
  const drawer = el("dialog", "ui-drawer"), list = el("nav", "");
  const brand = el("a", "ui-brand", { href: url("index.html"), innerHTML: `<img src="${url("assets/logo-small.jpg")}" alt="TABCO" width="40" height="40">` });
  const quote = el("a", "ui-quote", { href: url("inquiry/") });
  const theme = el("button", "ui-switch", { type: "button", innerHTML: "<span>☀️</span><span>🌙</span><i></i>" });
  const back = el("button", "ui-btn ui-icon", { type: "button", hidden: home });
  const menu = el("button", "ui-btn ui-icon", { type: "button", innerHTML: icon("M4 7h16M4 12h16M4 17h16") });
  const close = el("button", "ui-btn ui-icon", { type: "button", innerHTML: icon("M6 6l12 12M18 6 6 18") });
  theme.setAttribute("role", "switch");
  const tr = (node, fa, en) => { node.dataset.fa = fa; node.dataset.en = en; return node; };
  [["index.html","صفحه اصلی","Home"],["inquiry/","استعلام قیمت","Request a quote"],["analysis.html","فاز ۱","Phase 1"],["phase2.html","فاز ۲","Phase 2"],["phase3.html","فاز ۳","Phase 3"]]
    .filter(([p]) => !(home && p === "index.html"))
    .forEach(([p, fa, en]) => {
      const a = tr(el("a", "", { href: url(p) }), fa, en);
      if (location.pathname === new URL(a.href).pathname) a.setAttribute("aria-current", "page");
      list.append(a);
    });
  const sections = document.querySelectorAll('header.topbar nav a[href^="#"]');
  if (sections.length) { const sub = el("div", "ui-sections"); sub.append(...sections); list.append(sub); }
  drawer.append(close, list);
  menu.onclick = () => drawer.showModal();
  close.onclick = () => drawer.close();
  drawer.onclick = e => { if (e.target === drawer || e.target.closest("a")) drawer.close(); };
  quote.hidden = location.pathname.includes("/inquiry");
  back.onclick = () => {
    if (document.referrer.startsWith(base.href) && history.length > 1) history.back();
    else location.href = url("index.html");
  };
  row.append(menu, brand, back, el("span", "ui-space"), quote);
  const lang = document.getElementById("langToggle");
  if (lang) row.append(lang);
  row.append(theme);
  header.append(row);
  document.body.prepend(header);
  document.body.append(drawer);

  // English text for the parts of the home page that have no data-i18n key
  const EN = {"استعلام قیمت":"Get a quote", "۵": "5", "۱": "1", "۴–۱۰": "4–10", "اطلاعات محصول را ساده و مرحله‌به‌مرحله ببینید؛ برای شروع خرید نیازی به دانش فنی پیچیده نیست.": "Simple product information. No technical expertise needed to start.", "این محصول ماده اولیه‌ای است که تولیدکنندگان برای ساخت گریتینگ صنعتی استفاده می‌کنند.": "Raw material that manufacturers use to make industrial grating.", "به چه دردی می‌خورد؟": "What is it for?", "برای کارگاه‌ها و شرکت‌هایی که گریتینگ تولید می‌کنند یا در پروژه‌های صنعتی به آن نیاز دارند.": "For workshops and companies that make grating or need it in industrial projects.", "اندازه موردنیازتان را انتخاب کنید. اگر مطمئن نیستید، می‌توانید درخواست راهنمایی ثبت کنید.": "Choose your size. If unsure, ask us for advice.", "لازم نیست اصطلاحات فنی را بدانید. کافی است اندازه و مقدار تقریبی موردنیازتان را بگویید.": "Just tell us the size and approximate quantity.", "یکی از اندازه‌های بالا یا گزینه «نیاز به راهنمایی» را انتخاب کنید.": "Choose a size above or ask for advice.", "اگر مقدار دقیق را نمی‌دانید، حدود آن را وارد کنید.": "An estimate is fine.", "کارشناس فروش پس از بررسی، قیمت و زمان تحویل را اعلام می‌کند.": "Sales will confirm price and delivery time.", "کاتالوگ محصولات":"Product catalog","مشاهده کاتالوگ محصولات":"View product catalog","مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.":"Your browser cannot play this video.","تن":"tonne","راهنمای انتخاب و سفارش":"Selection and ordering guide","۱ · محصول":"1 · Product","چارپهلوی تابیده مخصوص گریتینگ":"Twisted square bar for grating","۲ · انتخاب اندازه":"2 · Choose a size","چه اندازه‌هایی داریم؟":"Available sizes","میلی‌متر":"mm","۴ × ۴":"4 × 4","۵ × ۵":"5 × 5","۶ × ۶":"6 × 6","۸ × ۸":"8 × 8","۱۰ × ۱۰":"10 × 10","وزن اعلام‌شده سایز ۵×۵":"Stated weight, 5×5","وزن اعلام‌شده سایز ۶×۶":"Stated weight, 6×6","۱۹۲ گرم / مترمربع":"192 g/m²","۲۵۶ گرم / مترمربع":"256 g/m²","وزن سایر اندازه‌ها و امکان تولید، هنگام بررسی درخواست اعلام می‌شود.":"Other weights and availability are confirmed when we review your request.","۳ · برآورد و سفارش":"3 · Quote and order","چطور قیمت بگیرم؟":"How do I get a price?","اندازه را مشخص کنید":"Pick a size","مقدار موردنیاز را بنویسید":"Enter the quantity","قیمت و شرایط را دریافت کنید":"Receive price and terms","ظرفیت تولید اعلام‌شده":"Stated production capacity","۱ تن در ۴ ساعت":"1 tonne in 4 hours","دریافت قیمت و ثبت درخواست":"Get a price","قیمت نهایی به اندازه، مقدار سفارش و شرایط روز بستگی دارد؛ مبلغ تأییدنشده به‌صورت خودکار نمایش داده نمی‌شود.":"The final price depends on size, quantity and current conditions. Unconfirmed prices are not shown.","اندازه موردنیازتان را انتخاب کنید:":"Choose the size you need:"};
  const originals = new Map();
  if (home) {
    const walker = document.createTreeWalker(document.body, 4);
    for (let n; (n = walker.nextNode());) if (EN[n.textContent.trim()]) originals.set(n, n.textContent);
  }
  const label = () => {
    const en = root.lang === "en", dark = root.dataset.theme === "dark";
    drawer.querySelectorAll("[data-fa]").forEach(a => a.textContent = en ? a.dataset.en : a.dataset.fa);
    drawer.dir = header.dir = en ? "ltr" : "rtl";
    quote.textContent = en ? "Get a quote" : "استعلام قیمت";
    theme.setAttribute("aria-checked", dark);
    theme.setAttribute("aria-label", en ? "Dark theme" : "تم تیره");
    menu.setAttribute("aria-label", en ? "Menu" : "منو");
    close.setAttribute("aria-label", en ? "Close" : "بستن");
    back.setAttribute("aria-label", en ? "Back" : "بازگشت");
    back.innerHTML = icon(en ? "M19 12H5m6-6-6 6 6 6" : "M5 12h14m-6-6 6 6-6 6");
    originals.forEach((text, n) => n.textContent = en ? EN[text.trim()] : text);
  };
  const apply = t => { root.dataset.theme = t; try { localStorage.setItem("tabco_theme", t); } catch {} };
  theme.onclick = () => apply(root.dataset.theme === "dark" ? "light" : "dark");
  let saved; try { saved = localStorage.getItem("tabco_theme"); } catch {}
  apply(saved || "light");
  new MutationObserver(label).observe(root, { attributeFilter: ["lang", "data-theme"] });
  label();
  const size = new URLSearchParams(location.search).get("size");
  const select = document.querySelector('select[name="product_size"]');
  if (size && select) select.value = `${size}x${size} mm`;
})();
window.addEventListener("pageshow", e => { if (e.persisted) location.reload(); });

(() => {
  const main = document.querySelector("main");
  if (!main) return;
  main.id ||= "content";
  const skip = Object.assign(document.createElement("a"), { className: "ui-skip", href: "#" + main.id, textContent: "پرش به محتوا" });
  document.body.prepend(skip);
  const items = [...main.querySelectorAll("section[id]")].map(s => [s, s.querySelector("h2")]).filter(x => x[1]);
  if (!/analysis|phase/.test(location.pathname) || items.length < 3) return;
  const toc = Object.assign(document.createElement("nav"), { className: "ui-toc" });
  toc.setAttribute("aria-label", "فهرست صفحه");
  const links = new Map(items.map(([section, title]) => {
    const a = Object.assign(document.createElement("a"), { href: "#" + section.id, textContent: title.textContent.replace(/^[\s\d۰-۹.]+/, "") });
    toc.append(a); return [section, a];
  }));
  const top = Object.assign(document.createElement("button"), { className: "ui-top", type: "button", textContent: "↑" });
  top.setAttribute("aria-label", "بازگشت به بالا");
  top.onclick = () => scrollTo({ top: 0, behavior: "smooth" });
  main.prepend(toc); document.body.append(top);
  const spy = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => a.removeAttribute("aria-current"));
    const a = links.get(e.target); a.setAttribute("aria-current", "true");
    toc.scrollTo({ left: a.offsetLeft - toc.clientWidth / 2, behavior: "smooth" });
  }), { rootMargin: "-35% 0px -60% 0px" });
  items.forEach(([s]) => spy.observe(s));
})();
