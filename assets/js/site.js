/* ==========================================================
   SITE SETTINGS
   ========================================================== */
const SITE = {
  // CrewMount, where booking times, quote requests and contact messages go.
  // Leave these as they are unless CrewMount moves.
  crewmountUrl: "https://crewmount.com",
  crewmountAccount: "main", // this business's account in CrewMount (Bookings → Booking settings shows it)
  phone: "(406) 304-0542",
};
const CM = (path) => `${SITE.crewmountUrl.replace(/\/$/, "")}/api/${path}`;

/* ---------- Mobile menu ---------- */
(function () {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  });
})();

/* ---------- Motion: header shadow, sections that rise in, gentle hero drift ---------- */
(function () {
  const header = document.querySelector(".site-header");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const onScroll = () => {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
    if (!still) {
      const y = Math.min(window.scrollY, 600);
      document.documentElement.style.setProperty("--drift", `${y * 0.06}px`);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const items = document.querySelectorAll(".reveal");
  if (still || !("IntersectionObserver" in window)) { items.forEach((el) => el.classList.add("in")); return; }
  // stagger siblings in the same list so cards arrive one after another
  items.forEach((el) => {
    const sibs = el.parentElement ? [...el.parentElement.children].filter((c) => c.classList.contains("reveal")) : [];
    const i = sibs.indexOf(el);
    if (i > 0) el.style.transitionDelay = `${Math.min(i, 6) * 70}ms`;
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((el) => {
    // anything already on screen shows right away
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.95) el.classList.add("in"); else io.observe(el);
  });
})();

/* ---------- Contact form → CrewMount ---------- */
document.querySelectorAll("form[data-contact-form]").forEach((form) => {
  const status = form.querySelector(".form-status");
  const button = form.querySelector('button[type="submit"]');
  const label = button.textContent;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) return; // spam trap
    if (!data.name || !data.name.trim()) { status.textContent = "Enter your name."; status.className = "form-status err"; return; }
    if ((data.phone || "").replace(/\D/g, "").length < 10) { status.textContent = "Enter a 10-digit phone number."; status.className = "form-status err"; return; }
    if (window.BVC_PREVIEW) { status.textContent = "This is a preview, so nothing was sent. On the live site this sends your message to Bitterroot Valley Cleaning."; status.className = "form-status ok"; return; }
    button.disabled = true; button.textContent = "Sending…";
    try {
      const res = await fetch(CM(`public/${SITE.crewmountAccount}/contact`), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const out = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(out.error || "Your message didn't send.");
      form.reset();
      status.textContent = "Thank you for contacting us. We'll get back to you as soon as possible.";
      status.className = "form-status ok";
    } catch (err) {
      status.innerHTML = `${err.message} Call or text <a href="tel:+14063040542">${SITE.phone}</a>.`;
      status.className = "form-status err";
    } finally { button.disabled = false; button.textContent = label; }
  });
});

/* ---------- Footer year ---------- */
document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

/* ---------- Google reviews, live through CrewMount ----------
   CrewMount looks them up from Google each time (up to 5, Google picks which). If reviews are switched off
   in CrewMount, or the monthly limit is reached, the section keeps its plain text and Google links. */
(() => {
  const list = document.querySelector("[data-greviews]");
  if (!list) return;
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safe = (u) => (/^https:\/\//.test(u || "") ? u : "");
  const stars = (n) => `<span class="gr-stars" aria-label="${n} out of 5 stars">${"★".repeat(Math.round(n))}<span class="gr-off">${"★".repeat(5 - Math.round(n))}</span></span>`;
  const G = '<svg class="gr-g" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
  function show(d) {
    if (!d || d.off || !d.reviews || !d.reviews.length) {
      const m = safe(d && d.mapsUrl); if (m) document.querySelectorAll("[data-greviews-all]").forEach((a) => (a.href = m));
      return;
    }
    const sum = document.querySelector("[data-greviews-summary]");
    if (sum && d.rating) sum.innerHTML = `${G}<strong>${Number(d.rating).toFixed(1)}</strong> ${stars(d.rating)} <span>from ${Number(d.count).toLocaleString()} Google reviews</span>`;
    list.innerHTML = d.reviews.map((r) => {
      const who = safe(r.authorUrl) ? `<a href="${esc(r.authorUrl)}" rel="noopener">${esc(r.author)}</a>` : esc(r.author);
      const pic = safe(r.photo) ? `<img src="${esc(r.photo)}" alt="" width="40" height="40" loading="lazy" referrerpolicy="no-referrer">` : `<span class="gr-avatar" aria-hidden="true">${esc((r.author || "?")[0])}</span>`;
      const long = (r.text || "").length > 260;
      return `<li class="gr-card reveal in"><div class="gr-head">${pic}<div><strong>${who}</strong><small>${esc(r.when)}</small></div>${G}</div>${stars(r.rating)}<p>${esc(long ? r.text.slice(0, 250).replace(/\s+\S*$/, "") + "…" : r.text)}</p>${long && safe(r.url) ? `<a class="gr-more" href="${esc(r.url)}" rel="noopener">Read more on Google</a>` : ""}</li>`;
    }).join("") + `<li class="gr-by">Reviews from Google</li>`;
    list.hidden = false;
    if (safe(d.mapsUrl)) document.querySelectorAll("[data-greviews-all]").forEach((a) => (a.href = d.mapsUrl));
    if (safe(d.writeUrl)) document.querySelectorAll("[data-greviews-write]").forEach((a) => (a.href = d.writeUrl));
  }
  async function load() {
    if (window.BVC_PREVIEW) { // the shareable preview isn't connected to CrewMount: show the layout with placeholder cards
      show({ rating: 5, count: 0, reviews: [1, 2, 3].map(() => ({ author: "Google reviewer", when: "Preview", rating: 5, text: "Your newest Google reviews show here once the site is live and Google reviews are switched on in CrewMount." })) });
      const sum = document.querySelector("[data-greviews-summary]"); if (sum) sum.innerHTML = `${G}<span>Preview layout. Your live Google rating and reviews appear here on the real site.</span>`;
      return;
    }
    try {
      const res = await fetch(CM(`public/${SITE.crewmountAccount}/reviews`));
      if (res.ok) show(await res.json());
    } catch { /* keep the plain links */ }
  }
  // look up only when someone scrolls near the section (each lookup counts toward Google's bill)
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: "400px 0px" });
    io.observe(list.closest("section") || list);
  } else load();
})();

/* ---------- Cleaning motion: photos get wiped clean, then sparkle ---------- */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const photos = [...document.querySelectorAll(".photo")].filter((p) => !p.closest(".hero, .hero-photo"));
  if (!photos.length) return;
  const sparkle = (photo) => {
    const spots = [[78, 18], [20, 30], [62, 70], [88, 58], [35, 82]].sort(() => Math.random() - 0.5).slice(0, 3);
    spots.forEach(([x, y], i) => {
      const s = document.createElement("span");
      s.className = "sparkle-pop" + (i === 1 ? " gold" : "");
      s.setAttribute("aria-hidden", "true");
      const size = 18 + Math.round(Math.random() * 16);
      Object.assign(s.style, { left: `calc(${x}% - ${size / 2}px)`, top: `calc(${y}% - ${size / 2}px)`, width: `${size}px`, height: `${size}px`, animationDelay: `${i * 120}ms` });
      photo.appendChild(s);
      setTimeout(() => s.remove(), 1700 + i * 120);
    });
  };
  const wipe = (photo) => {
    if (photo.classList.contains("wiped")) return;
    photo.classList.add("wiped");
    setTimeout(() => sparkle(photo), 820);
    setTimeout(() => photo.classList.remove("wipe-ready", "wiped"), 1100); // back to a plain photo
  };
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      // cards in the same grid wipe one after another
      const li = e.target.closest("li"), sibs = li && li.parentElement ? [...li.parentElement.children] : [];
      const i = li ? Math.max(0, sibs.indexOf(li)) % 4 : 0;
      setTimeout(() => wipe(e.target), 150 + i * 160);
    });
  }, { threshold: 0.45 });
  photos.forEach((p) => { p.classList.add("wipe-ready"); io.observe(p); });
})();

/* ---------- Home page video: loads only when it's about to be seen, plays muted on a loop ---------- */
(() => {
  const vids = document.querySelectorAll("video[data-lazy-video]");
  if (!vids.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const load = (v) => { v.querySelectorAll("source[data-src]").forEach((s) => { s.src = s.dataset.src; s.removeAttribute("data-src"); }); v.load(); };
  vids.forEach((v) => {
    if (still) { v.controls = true; v.preload = "metadata"; load(v); return; } // no autoplay: show the still with a play button
    if (!("IntersectionObserver" in window)) { load(v); v.play().catch(() => {}); return; }
    let loaded = false;
    new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { if (!loaded) { load(v); loaded = true; } v.play().catch(() => { v.controls = true; }); }
      else if (loaded) v.pause();
    }), { rootMargin: "200px 0px", threshold: 0.2 }).observe(v);
  });
})();
