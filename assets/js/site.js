/* Aire One — site behaviour. No dependencies. */
{
  /* ---------- CONFIG ----------
     FORM_ENDPOINT: set to your form handler (e.g. a Formspree URL, or the WordPress/Gravity Forms
     REST endpoint) to POST submissions as JSON. Left empty, forms fall back to opening an email
     to the selected branch, so nothing is ever silently lost. */
  const FORM_ENDPOINT = "";
  const LOCATIONS = [{"id": "toronto", "name": "Aire One Heating & Cooling Inc.", "address": "2800 John St., Unit 9", "city": "Markham", "email": "metrotoronto@aireone.com", "areas": ["Toronto", "Markham", "Richmond Hill", "Vaughan", "Scarborough", "North York", "Thornhill", "York"], "lat": 43.829, "lng": -79.356}, {"id": "central", "name": "Aire One Central", "address": "1234 Dupont Street, Unit 2", "city": "Toronto", "email": "central@aireone.com", "areas": ["Toronto West", "High Park", "Weston", "York", "Toronto"], "lat": 43.671, "lng": -79.441}, {"id": "north", "name": "Aire One North", "address": "340 Eagle St. West, Unit 16", "city": "Newmarket", "email": "north@aireone.com", "areas": ["Newmarket", "Aurora", "Keswick", "Stouffville", "King City"], "lat": 44.05, "lng": -79.48}, {"id": "west", "name": "Aire One West", "address": "1065 Upper James St.", "city": "Hamilton", "email": "hamilton@aireone.com", "areas": ["Hamilton", "Burlington", "Oakville", "St. Catharines", "Niagara", "Niagara Falls", "Brantford", "Halton"], "lat": 43.215, "lng": -79.89}, {"id": "kw", "name": "Aire One KW", "address": "1069 Victoria St. N.", "city": "Kitchener", "email": "kw@aireone.com", "areas": ["Kitchener", "Waterloo", "Cambridge", "Guelph"], "lat": 43.47, "lng": -80.46}, {"id": "east", "name": "Aire One East", "address": "1910 Dundas St. E., Suite 117", "city": "Whitby", "email": "durham@aireone.com", "areas": ["Durham", "Whitby", "Oshawa", "Ajax", "Pickering", "Bowmanville"], "lat": 43.88, "lng": -78.91}, {"id": "simcoe", "name": "Aire One Simcoe", "address": "176 Burton Ave.", "city": "Barrie", "email": "simcoe@aireone.com", "areas": ["Simcoe", "Barrie", "Alliston", "Orillia", "Cookstown", "Innisfil"], "lat": 44.375, "lng": -79.68}, {"id": "peel", "name": "Aire One Peel", "address": "1625 Courtneypark Drive E.", "city": "Mississauga", "email": "peel@aireone.com", "areas": ["Mississauga", "Etobicoke", "Brampton", "Malton", "Milton", "Georgetown", "Peel"], "lat": 43.66, "lng": -79.67}, {"id": "london", "name": "Aire One London", "address": "878 Wellington Rd.", "city": "London", "email": "london@aireone.com", "areas": ["London", "St. Thomas", "Woodstock"], "lat": 42.94, "lng": -81.225}];

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* header shadow */
  const hdr = $(".site-header");
  const onScroll = () => hdr && hdr.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();

  /* mega menus: hover (mouse only) on desktop, click/tap toggles, full keyboard support */
  const items = $$(".nav-item.has-mega");
  const setOpen = (item, open) => {
    const btn = $(".nav-link", item), panel = $(".mega", item);
    item.classList.toggle("open", open); btn.setAttribute("aria-expanded", String(open));
    if (open && panel) {                       // keep the panel inside the viewport
      panel.style.setProperty("--dx", "0px");
      const r = panel.getBoundingClientRect(), pad = 16;
      let dx = 0;
      if (r.right > innerWidth - pad) dx = innerWidth - pad - r.right;
      if (r.left + dx < pad) dx = pad - r.left;
      panel.style.setProperty("--dx", Math.round(dx) + "px");
    }
  };
  const closeAll = except => items.forEach(i => { if (i !== except && i.classList.contains("open")) setOpen(i, false); });
  items.forEach(item => {
    const btn = $(".nav-link", item), links = () => $$(".mega a", item);
    let t, hoverOpenedAt = 0;
    item.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; clearTimeout(t); closeAll(item); if (!item.classList.contains("open")) { setOpen(item, true); hoverOpenedAt = Date.now(); } });
    item.addEventListener("pointerleave", e => { if (e.pointerType !== "mouse") return; t = setTimeout(() => setOpen(item, false), 180); });
    btn.addEventListener("click", e => {
      e.preventDefault();
      const open = item.classList.contains("open");
      if (open && Date.now() - hoverOpenedAt < 600) { hoverOpenedAt = 0; return; }   // a click right after hover-open keeps it open
      closeAll(item); setOpen(item, !open); hoverOpenedAt = 0;
    });
    btn.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); e.stopPropagation(); closeAll(item); setOpen(item, true); links()[0]?.focus(); }
    });
    item.addEventListener("keydown", e => {
      const l = links(), i = l.indexOf(document.activeElement);
      if (i < 0) return;
      if (e.key === "ArrowDown") { e.preventDefault(); l[(i + 1) % l.length].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); i === 0 ? btn.focus() : l[i - 1].focus(); }
      if (e.key === "Escape") { e.preventDefault(); setOpen(item, false); btn.focus(); }
    });
    item.addEventListener("focusout", e => { if (!item.contains(e.relatedTarget)) setOpen(item, false); });
  });
  window.addEventListener("resize", () => closeAll());
  document.addEventListener("keydown", e => { if (e.key === "Escape") { closeAll(); closeDrawer(); } });
  document.addEventListener("click", e => { if (!e.target.closest(".nav-item")) closeAll(); });

  /* drawer */
  const drawer = $(".drawer"), burger = $(".burger");
  function openDrawer() { if (!drawer) return; drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); burger.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden"; setTimeout(() => $(".drawer-close", drawer)?.focus(), 50); }
  function closeDrawer() { if (!drawer || !drawer.classList.contains("open")) return; drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); burger.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; burger.focus(); }
  burger?.addEventListener("click", openDrawer);
  $$(".drawer-close, .drawer-bg").forEach(el => el.addEventListener("click", closeDrawer));

  /* back to top */
  const top = $(".totop");
  if (top) { const t2 = () => top.classList.toggle("show", window.scrollY > 900); window.addEventListener("scroll", t2, { passive: true }); t2();
    top.addEventListener("click", e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); $("#main")?.focus?.(); }); }
  /* keep keyboard focus inside the open drawer */
  drawer?.addEventListener("keydown", e => {
    if (e.key !== "Tab" || !drawer.classList.contains("open")) return;
    const f = $$("a,button,summary", drawer).filter(el => el.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  });

  /* reveal on scroll */
  const revealIO = "IntersectionObserver" in window ? new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".reveal").forEach(el => revealIO ? revealIO.observe(el) : el.classList.add("in"));

  /* footer year */
  $$("[data-year]").forEach(el => el.textContent = new Date().getFullYear());

  /* ---------- location finder ---------- */
  const norm = s => String(s).toLowerCase().replace(/[^a-z]/g, "");
  function matchLocations(q) {
    const n = norm(q);
    if (n.length < 2) return [];
    return LOCATIONS.filter(l => l.areas.some(a => norm(a).startsWith(n) || norm(a).includes(n)) || norm(l.city).includes(n) || norm(l.name).includes(n));
  }
  function distance(a, b) {
    const R = 6371, r = x => x * Math.PI / 180;
    const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  $$("[data-finder]").forEach(finder => {
    const input = $("input", finder), msg = $(".finder-msg", finder);
    const cards = $$(".loc", finder), pins = $$(".pin", finder);
    const show = (ids, text) => {
      cards.forEach(c => { const hit = ids.includes(c.dataset.id); c.classList.toggle("hit", hit); c.classList.toggle("dim", ids.length > 0 && !hit); });
      pins.forEach(p => p.classList.toggle("hit", ids.includes(p.dataset.id)));
      if (msg) { msg.textContent = text || ""; msg.classList.toggle("show", !!text); }
      if (ids.length) { const first = cards.find(c => c.dataset.id === ids[0]); first?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    };
    input?.addEventListener("input", () => {
      const q = input.value.trim();
      if (!q) return show([], "");
      const m = matchLocations(q);
      show(m.map(l => l.id), m.length ? `${m.length === 1 ? m[0].name + " serves" : "These branches serve"} “${q}”. Call the branch or book online.` : `We couldn't match “${q}”. Call 310-4328 and we'll route you to the closest team.`);
    });
    $$("[data-city]", finder).forEach(b => b.addEventListener("click", () => { input.value = b.dataset.city; input.dispatchEvent(new Event("input")); }));
    pins.forEach(p => {
      const act = () => { const l = LOCATIONS.find(x => x.id === p.dataset.id); input.value = ""; show([p.dataset.id], l ? `${l.name} · ${l.address}` : ""); };
      p.addEventListener("click", act);
      p.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } });
    });
    $("[data-geo]", finder)?.addEventListener("click", () => {
      if (!navigator.geolocation) return show([], "Location isn't available in this browser. Type your city instead.");
      show([], "Finding the closest branch…");
      try {
        navigator.geolocation.getCurrentPosition(pos => {
          const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          const best = LOCATIONS.map(l => ({ l, d: distance(me, l) })).sort((a, b) => a.d - b.d)[0];
          show([best.l.id], `Closest branch: ${best.l.name} (about ${Math.round(best.d)} km away).`);
        }, () => show([], "We couldn't get your location. Type your city instead."), { timeout: 8000 });
      } catch { show([], "We couldn't get your location. Type your city instead."); }
    });
  });

  /* ---------- forms ---------- */
  const params = new URLSearchParams(location.search);
  const hashSel = location.hash.replace("#", "");
  const selected = params.get("selected") || (["service", "maintenance", "sales", "estimate", "repair", "filters", "general"].includes(hashSel) ? hashSel : "");
  const INQUIRY_MAP = { service: "Service", repair: "Service", maintenance: "Maintenance", sales: "Sales", estimate: "Sales", filters: "Order Replacement Filters/Parts", general: "General Inquiries", book: "Book Annual Maintenance" };

  $$("form[data-form]").forEach(form => {
    // preselect inquiry from ?selected= (keeps the old site's links working)
    if (selected) {
      const radio = $(`input[name="need"][value="${selected}"]`, form);
      if (radio) radio.checked = true;
      const inq = $('select[name="inquiry"]', form);
      if (inq && INQUIRY_MAP[selected]) inq.value = INQUIRY_MAP[selected];
    }
    { const r0 = $('input[name="need"]:checked', form), inq0 = $('select[name="inquiry"]', form); if (r0 && inq0 && !inq0.value && INQUIRY_MAP[r0.value]) inq0.value = INQUIRY_MAP[r0.value]; }
    $$('input[name="need"]', form).forEach(r => r.addEventListener("change", () => {
      const inq = $('select[name="inquiry"]', form);
      if (inq && INQUIRY_MAP[r.value]) inq.value = INQUIRY_MAP[r.value];
    }));
    // branch preselect via data attribute (location pages)
    const pre = form.dataset.branch; if (pre) { const s = $('select[name="location"]', form); if (s) s.value = pre; }
    // city -> branch helper
    const city = $('input[name="city"]', form), loc = $('select[name="location"]', form);
    city?.addEventListener("change", () => { if (loc && !loc.value) { const m = matchLocations(city.value); if (m.length) loc.value = m[0].id; } });

    // booking price summary
    const tune = $('select[name="tuneup"]', form), sum = $("[data-summary]", form);
    const PRICES = { both: { label: "Furnace AND air conditioner precision tune-up", reg: 330, disc: 70 }, ac: { label: "Air conditioner precision tune-up", reg: 175, disc: 30 }, furnace: { label: "Furnace precision tune-up", reg: 175, disc: 30 } };
    const money = n => "$" + n.toFixed(2);
    const renderSum = () => {
      if (!tune || !sum) return;
      const p = PRICES[tune.value];
      if (!p) { sum.innerHTML = '<p class="muted small" style="margin:0">Choose your equipment to see your price.</p>'; return; }
      const sub = p.reg - p.disc, hst = Math.round(sub * 13) / 100;
      sum.innerHTML = `<table class="tbl"><tbody>
        <tr><td>${esc(p.label)}</td><td class="num">${money(p.reg)}</td></tr>
        <tr><td>Special discount</td><td class="num" style="color:var(--red-600)">−${money(p.disc)}</td></tr>
        <tr><td>Subtotal</td><td class="num">${money(sub)}</td></tr>
        <tr><td>HST (13%)</td><td class="num">${money(hst)}</td></tr>
        <tr class="total"><td>Total</td><td class="num">${money(sub + hst)}</td></tr></tbody></table>`;
    };
    tune?.addEventListener("change", renderSum); renderSum();

    // validation
    const validate = (scope = form) => {
      let ok = true;
      $$("[required]", scope).forEach(el => {
        const f = el.closest(".field"); let valid = el.value.trim() !== "";
        if (valid && el.type === "email") valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value.trim());
        if (valid && el.type === "tel") valid = el.value.replace(/\D/g, "").length >= 7;
        f?.classList.toggle("invalid", !valid);
        if (!valid && ok) { el.focus(); ok = false; }
      });
      return ok;
    };
    $$("input,select,textarea", form).forEach(el => el.addEventListener("input", () => el.closest(".field")?.classList.remove("invalid")));

    // multi-step wizard
    const panels = $$(".wiz-panel", form); let step = 0;
    const stepsUI = $$(".wiz-steps li", form), back = $("[data-back]", form), next = $("[data-next]", form);
    const LABELS = { need: "Request", city: "City", inquiry: "Inquiry", location: "Location", name: "Name", phone: "Phone", email: "Email", message: "Message" };
    const NEED_TEXT = Object.fromEntries($$('input[name="need"]', form).map(r => [r.value, $(`label[for="${r.id}"]`, form)?.textContent.trim()]));
    const showStep = i => {
      step = i;
      panels.forEach((p, k) => p.hidden = k !== i);
      stepsUI.forEach((li, k) => { li.classList.toggle("on", k === i); li.classList.toggle("done", k < i); });
      if (back) back.hidden = i === 0;
      if (next) next.innerHTML = (i === panels.length - 1 ? "Send request" : "Continue") + ' <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';
      if (i === panels.length - 1) {
        const d = Object.fromEntries(new FormData(form).entries());
        const branch = LOCATIONS.find(l => l.id === d.location);
        const rows = Object.entries(LABELS).filter(([k]) => d[k]).map(([k, lab]) => {
          let v = d[k]; if (k === "need") v = NEED_TEXT[v] || v; if (k === "location" && branch) v = branch.name;
          return `<div><b>${esc(lab)}</b><span>${esc(v)}</span></div>`; }).join("");
        $("[data-review]", form).innerHTML = rows + '<div><b></b><button type="button" data-edit>Edit details</button></div>';
        $("[data-edit]", form).addEventListener("click", () => showStep(0));
      }
      if (i > 0) $(".wiz-steps", form)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
      const first = $("input:not([type=radio]),select,textarea", panels[i]); if (i > 0 && first) first.focus({ preventScroll: true });
    };
    back?.addEventListener("click", () => showStep(Math.max(0, step - 1)));

    form.addEventListener("submit", async e => {
      e.preventDefault();
      if (panels.length && step < panels.length - 1) { if (validate(panels[step])) showStep(step + 1); return; }
      if (!validate()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      data.form = form.dataset.form; data.page = location.pathname;
      const branch = LOCATIONS.find(l => l.id === data.location);
      const to = branch ? branch.email : (form.dataset.email || "metrotoronto@aireone.com");
      const btn = $('button[type="submit"]', form); if (btn) { btn.disabled = true; btn.dataset.label = btn.innerHTML; btn.textContent = "Sending…"; }
      let sent = false;
      const endpoint = form.dataset.endpoint || FORM_ENDPOINT;
      if (endpoint) {
        try { const r = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) }); sent = r.ok; } catch { sent = false; }
      }
      if (!sent) {
        const lines = Object.entries(data).filter(([k, v]) => v && !["form", "page"].includes(k)).map(([k, v]) => `${k}: ${v}`).join("\n");
        const subject = `${form.dataset.subject || "Website request"}${data.name ? " – " + data.name : ""}`;
        const href = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines)}`;
        try { window.location.href = href; } catch {}
      }
      const out = $("[data-success-detail]", form);
      if (out) out.innerHTML = sent
        ? `Thanks${data.name ? ", " + esc(data.name.split(" ")[0]) : ""}. ${branch ? esc(branch.name) : "Our team"} will contact you shortly.`
        : `Your email app should now open with your request addressed to <b>${esc(to)}</b>. Just press send. If it didn't open, call <a href="tel:3104328">310-4328</a> and we'll take it by phone.`;
      form.classList.add("sent");
      if (btn) { btn.disabled = false; btn.innerHTML = btn.dataset.label; }
      form.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("[data-reset]", form)?.addEventListener("click", () => { form.reset(); form.classList.remove("sent"); renderSum(); if (panels.length) showStep(0); });
  });
}
