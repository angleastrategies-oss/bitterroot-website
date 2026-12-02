/* ==========================================================
   Book or get a quote page.
   - Carpet cleaning: open times come from CrewMount, which checks the
     crew's schedules on both businesses. Booking rules (hours, towns,
     minutes per room) live in CrewMount → Bookings → Booking settings.
   - Every other service: a quote request that lands on CrewMount's
     Requests tab.
   Nothing here needs editing.
   ========================================================== */
(function () {
  const form = document.getElementById("bk-form");
  if (!form) return;
  const $ = (id) => document.getElementById(id);
  const API = CM(`public/${SITE.crewmountAccount}/book/`);
  const PREVIEW = !!window.BVC_PREVIEW;
  const state = { rooms: 2, max: 8, base: 30, perRoom: 30, town: "", from: null, days: [], date: null, start: null, weekend: false, first: null, last: null, next: null, loading: false };

  const pad = (n) => String(n).padStart(2, "0");
  const t12 = (t) => { const [h, m] = t.split(":").map(Number); return `${(h + 11) % 12 + 1}${m ? ":" + pad(m) : ""} ${h < 12 ? "AM" : "PM"}`; };
  const dateObj = (k) => new Date(k + "T12:00:00");
  const dayShort = (k) => dateObj(k).toLocaleDateString("en-US", { weekday: "short" });
  const dayNum = (k) => dateObj(k).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const dayLong = (k) => dateObj(k).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const lengthText = (mins) => { const h = Math.floor(mins / 60), m = mins % 60; return [h ? `${h} hour${h > 1 ? "s" : ""}` : "", m ? `${m} minutes` : ""].filter(Boolean).join(" "); };
  const mins = () => state.base + state.perRoom * state.rooms;
  const addDays = (k, n) => { const d = dateObj(k); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const PHONE = "(406) 304-0542";

  /* ---------- preview: sample times (the live page asks CrewMount) ---------- */
  const HOURS = [["10:00", "17:00"], ["12:00", "17:00"], ["10:00", "17:00"], ["10:00", "17:00"], ["10:00", "17:00"], null, null];
  function sampleSlots(from, days) {
    const out = [];
    for (let i = 0; out.length < days && i < days * 2; i++) {
      const d = addDays(from, i), w = HOURS[(dateObj(d).getDay() + 6) % 7];
      if (!w) continue;
      const toMin = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
      const times = [];
      for (let t = toMin(w[0]); t + mins() <= toMin(w[1]); t += 30) {
        const seed = (Number(d.replace(/-/g, "")) + t) % 7;
        if (seed > 2) times.push(`${pad(Math.floor(t / 60))}:${pad(t % 60)}`);
      }
      out.push({ date: d, times: (Number(d.slice(-2)) % 5 === 0) ? [] : times });
    }
    return { mins: mins(), days: out, next: addDays(from, days + 4) };
  }

  async function get(path) {
    if (PREVIEW) throw new Error("preview");
    const r = await fetch(API + path, { headers: { Accept: "application/json" } });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || "Booking isn't available right now.");
    return data;
  }

  /* ---------- step 1 ---------- */
  function renderRooms() {
    $("bk-rooms").textContent = state.rooms;
    $("bk-max").textContent = state.max;
    form.querySelector('[data-rooms="-1"]').disabled = state.rooms <= 1;
    form.querySelector('[data-rooms="1"]').disabled = state.rooms >= state.max;
    $("sum-rooms").textContent = state.rooms;
    $("sum-len").textContent = lengthText(mins());
  }
  form.querySelectorAll("[data-rooms]").forEach((b) => b.addEventListener("click", () => {
    state.rooms = Math.min(state.max, Math.max(1, state.rooms + Number(b.dataset.rooms)));
    renderRooms(); clearPick(); loadSlots(true);
  }));
  $("bk-town").addEventListener("change", (e) => { state.town = e.target.value; updateWhere(); clearPick(); loadSlots(true); });
  $("bk-address").addEventListener("input", updateWhere);
  function updateWhere() {
    const a = $("bk-address").value.trim();
    $("sum-where").textContent = state.town ? (a ? `${a}, ${state.town}` : state.town) : "Choose your town";
  }

  /* ---------- step 2 ---------- */
  function clearPick() { state.date = state.date && !state.weekend ? state.date : null; state.start = null; updateWhen(); }
  function updateWhen() {
    if (state.weekend) { const d = $("bk-wdate").value; $("sum-when").textContent = d ? `${dayLong(d)}, ${$("bk-wpref").value.toLowerCase()} (by request)` : "Pick a weekend day"; return; }
    $("sum-when").textContent = state.date && state.start ? `${dayLong(state.date)} at ${t12(state.start)}` : "Pick a time";
  }
  async function loadSlots(reset) {
    const box = $("bk-slots");
    if (!state.town) { box.innerHTML = '<p class="hint">Choose your town to see open times.</p>'; return; }
    if (reset) { state.from = null; state.days = []; }
    state.loading = true;
    if (reset) box.innerHTML = '<p class="hint">Finding open times…</p>';
    try {
      let data;
      try { data = await get(`slots?rooms=${state.rooms}&town=${encodeURIComponent(state.town)}${state.from ? `&from=${state.from}` : ""}&days=14`); }
      catch (e) {
        if (!PREVIEW) throw e;
        const from = state.from || addDays(todayKey(), 1);
        data = sampleSlots(from, 10); data.sample = true;
      }
      state.days = reset ? data.days : state.days.concat(data.days);
      state.next = data.next || null; state.sample = !!data.sample;
      if (!state.date || !state.days.some((d) => d.date === state.date && d.times.length)) {
        const firstOpen = state.days.find((d) => d.times.length);
        state.date = firstOpen ? firstOpen.date : null;
      }
      renderSlots();
    } catch (e) {
      box.innerHTML = `<p class="form-status err">We can't load open times right now. Call or text <a href="tel:+14063040542">${PHONE}</a> to book, or <button type="button" class="linkbtn" data-to-quote>ask for a quote</button>.</p>`;
    } finally { state.loading = false; }
    $("bk-weekend-open").hidden = !!state.noWeekend;
  }
  function renderSlots() {
    const box = $("bk-slots");
    const open = state.days.filter((d) => d.times.length);
    if (!state.days.length) { box.innerHTML = `<p class="hint">No open times in the next few weeks. Call or text <a href="tel:+14063040542">${PHONE}</a> and we'll find one.</p>`; return; }
    const dayBtns = state.days.map((d) => {
      const n = d.times.length, on = d.date === state.date;
      return `<button type="button" class="day-btn" data-date="${d.date}" aria-pressed="${on}" ${n ? "" : "disabled"}><span class="dow">${dayShort(d.date)}</span><span class="dnum">${dayNum(d.date)}</span><span class="cnt">${n ? `${n} time${n > 1 ? "s" : ""}` : "Full"}</span></button>`;
    }).join("");
    const day = state.days.find((d) => d.date === state.date);
    const times = day && day.times.length
      ? `<h3 class="times-head">${dayLong(day.date)}</h3><div class="time-list">${day.times.map((t) => `<button type="button" class="time-btn" data-time="${t}" aria-pressed="${t === state.start}">${t12(t)}</button>`).join("")}</div>`
      : `<p class="hint">${open.length ? "Pick a day to see its times." : "Every day shown is full."}</p>`;
    box.innerHTML = `${state.sample ? '<p class="sample-note">Sample times for this preview. The live page shows the crew\'s real openings.</p>' : ""}
      <div class="day-list">${dayBtns}</div>
      ${state.next ? `<button type="button" class="linkbtn more-days" id="bk-more">Show later dates</button>` : ""}
      ${times}`;
    box.querySelectorAll(".day-btn").forEach((b) => b.addEventListener("click", () => { state.date = b.dataset.date; state.start = null; updateWhen(); renderSlots(); }));
    box.querySelectorAll(".time-btn").forEach((b) => b.addEventListener("click", () => { state.start = b.dataset.time; updateWhen(); renderSlots(); $("bk-status").textContent = ""; }));
    const more = $("bk-more");
    if (more) more.addEventListener("click", () => { state.from = state.next; loadSlots(false); });
  }

  // weekend requests
  function setWeekend(on) {
    state.weekend = on;
    $("bk-weekend").hidden = !on; $("bk-slots").hidden = on; $("bk-weekend-open").hidden = on || !!state.noWeekend;
    $("bk-submit").textContent = on ? "Send weekend request" : "Request this time";
    updateWhen();
  }
  $("bk-weekend-btn").addEventListener("click", () => setWeekend(true));
  $("bk-weekend-close").addEventListener("click", () => setWeekend(false));
  $("bk-wdate").addEventListener("change", (e) => {
    const d = e.target.value;
    if (d && ![0, 6].includes(dateObj(d).getDay())) { $("bk-status").textContent = "Pick a Saturday or Sunday for a weekend request."; $("bk-status").className = "form-status err"; e.target.value = ""; }
    else $("bk-status").textContent = "";
    updateWhen();
  });
  $("bk-wpref").addEventListener("change", updateWhen);

  /* ---------- step 3: send ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("bk-status"), btn = $("bk-submit");
    const fail = (msg, el) => { status.innerHTML = msg; status.className = "form-status err"; if (el) el.focus(); };
    const body = {
      rooms: state.rooms, town: state.town, address: $("bk-address").value.trim(),
      name: $("bk-name").value.trim(), phone: $("bk-phone").value.trim(), email: $("bk-email").value.trim(),
      notes: $("bk-notes").value.trim(), sms: $("bk-sms").checked, company: $("bk-company").value
    };
    if (!body.town) return fail("Choose your town.", $("bk-town"));
    if (!body.address) return fail("Enter the street address.", $("bk-address"));
    if (state.weekend) {
      body.date = $("bk-wdate").value; body.timePref = $("bk-wpref").value;
      if (!body.date) return fail("Pick a Saturday or Sunday.", $("bk-wdate"));
    } else {
      if (!state.date || !state.start) return fail("Pick a day and a start time.");
      body.date = state.date; body.start = state.start;
    }
    if (!body.name) return fail("Enter your name.", $("bk-name"));
    if (body.phone.replace(/\D/g, "").length < 10) return fail("Enter a 10-digit phone number.", $("bk-phone"));
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(body.email)) return fail("Enter a valid email address.", $("bk-email"));

    const finish = () => {
      form.hidden = true; $("bk-done").hidden = false;
      $("bk-done-text").textContent = state.weekend
        ? `We got your weekend request for ${dayLong(body.date)} (${body.timePref.toLowerCase()}) for ${state.rooms} room${state.rooms > 1 ? "s" : ""} in ${state.town}.`
        : `We got your request for ${dayLong(body.date)} at ${t12(body.start)} for ${state.rooms} room${state.rooms > 1 ? "s" : ""} in ${state.town}.`;
      $("bk-done-how").textContent = body.sms ? "by email and text" : "by email";
      $("bk-done").scrollIntoView({ behavior: "smooth", block: "start" });
    };
    if (PREVIEW) { finish(); $("bk-done-text").textContent += " (This is a preview, so nothing was sent.)"; return; }

    btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await fetch(API + "request", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (r.status === 409) { fail(data.error || "That time was just taken. Pick another time."); state.start = null; loadSlots(true); return; }
      if (!r.ok) throw new Error(data.error || "Your request didn't send.");
      finish();
    } catch (err) {
      fail(`${err.message} Call or text <a href="tel:+14063040542">${PHONE}</a> and we'll book it for you.`);
    } finally { btn.disabled = false; btn.textContent = state.weekend ? "Send weekend request" : "Request this time"; }
  });

  /* ---------- start ---------- */
  (async () => {
    try {
      const o = await get("options");
      state.max = o.maxRooms; state.base = o.baseMin; state.perRoom = o.perRoomMin;
      const sel = $("bk-town"), cur = sel.value;
      sel.innerHTML = '<option value="">Choose your town</option>' + o.towns.map((t) => `<option${t === cur ? " selected" : ""}>${t}</option>`).join("");
      if (!o.weekends) state.noWeekend = true;
    } catch (e) { /* keep the built-in list */ }
    renderRooms(); updateWhere(); updateWhen();
  })();
})();


/* ---------- Which service: carpet → pick a time, anything else → quote request ---------- */
(function () {
  const pick = document.querySelector(".svc-pick");
  if (!pick) return;
  const $ = (id) => document.getElementById(id);
  const carpet = $("carpet-panel"), quote = $("quote-panel"), hint = $("pick-hint");
  function show(slug, scroll) {
    const radio = pick.querySelector(`input[value="${slug}"]`);
    if (!radio) return;
    radio.checked = true;
    const isCarpet = slug === "carpet-cleaning";
    carpet.hidden = !isCarpet; quote.hidden = isCarpet; hint.hidden = true;
    if (!isCarpet) { const opt = [...$("q-service").options].find((o) => o.dataset.slug === slug); if (opt) $("q-service").value = opt.value; }
    const panel = isCarpet ? carpet : quote;
    panel.classList.remove("panel-in"); void panel.offsetWidth; panel.classList.add("panel-in");
    if (scroll) panel.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }
  pick.addEventListener("change", (e) => { if (e.target.name === "svc") show(e.target.value, true); });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-to-quote]")) { // carpet job too big to book online: same service, as a quote
      e.preventDefault(); carpet.hidden = true; quote.hidden = false; hint.hidden = true; $("q-service").value = "Carpet Cleaning"; quote.scrollIntoView({ block: "start" });
    }
  });
  const wanted = new URLSearchParams(location.search).get("service");
  if (wanted) show(wanted, false);

  /* quote request → CrewMount Requests tab */
  const form = $("quote-form");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $("q-status"), btn = $("q-submit");
    const fail = (msg, el) => { status.innerHTML = msg; status.className = "form-status err"; if (el) el.focus(); };
    const body = {
      service: $("q-service").value, town: $("q-town").value, address: $("q-address").value.trim(), message: $("q-message").value.trim(),
      from: $("q-from").value, to: $("q-to").value, name: $("q-name").value.trim(), phone: $("q-phone").value.trim(),
      email: $("q-email").value.trim(), sms: $("q-sms").checked, website: $("q-website").value
    };
    if (!body.name) return fail("Enter your name.", $("q-name"));
    if (body.phone.replace(/\D/g, "").length < 10) return fail("Enter a 10-digit phone number.", $("q-phone"));
    if (body.email && !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(body.email)) return fail("Check your email address.", $("q-email"));
    if (body.from && body.to && body.to < body.from) return fail("The latest date is before the earliest date.", $("q-to"));
    const done = () => { form.hidden = true; $("q-done").hidden = false; $("q-done").scrollIntoView({ behavior: "smooth", block: "start" }); };
    if (window.BVC_PREVIEW) { done(); $("q-done-text").textContent += " (This is a preview, so nothing was sent.)"; return; }
    btn.disabled = true; btn.textContent = "Sending…";
    try {
      const r = await fetch(CM(`public/${SITE.crewmountAccount}/quote`), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "Your request didn't send.");
      done();
    } catch (err) {
      fail(`${err.message} Call or text <a href="tel:+14063040542">${SITE.phone}</a> and we'll take care of it.`);
    } finally { btn.disabled = false; btn.textContent = "Send quote request"; }
  });
})();
