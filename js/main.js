(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;

  /* Hero: scroll flies through the right loop of the infinity sign. */
  const hero = $(".hero"), stage = $(".stage"), word = $("#word"), mask = $(".mask");
  const calm = $(".calm"), road = $(".road"), intro = $(".intro"), arrive = $(".arrive");
  const t1 = $("#t1"), t2 = $("#t2"), plane = $("#plane"), ring = $(".ring"), top = $(".top");
  const LOOP_X = 112, LOOP_W = 200, LOOP_H = 184, GAP = 30;
  let g = {}, size = 1;

  function measure() {
    const vw = stage.clientWidth, vh = stage.clientHeight, letters = vw >= 760;
    let left = -LOOP_W, right = LOOP_W;
    if (letters) {
      const c = document.createElement("canvas").getContext("2d");
      c.font = "400 200px Gotu, Georgia, serif";
      const size = 200 * 176 / c.measureText("U").actualBoundingBoxAscent;
      for (const t of [t1, t2]) { t.setAttribute("font-size", size); t.setAttribute("y", 88); }
      t1.setAttribute("x", -LOOP_W - GAP); t2.setAttribute("x", LOOP_W + GAP);
      left -= GAP + t1.getComputedTextLength(); right += GAP + t2.getComputedTextLength();
    }
    const k0 = Math.min(vw * .86 / (right - left), vh * (letters ? .36 : .3) / LOOP_H);
    const cy = vh * (letters ? .37 : .37), cx = vw / 2 - k0 * (left + right) / 2;
    g = { vw, vh, k0, fx: cx + k0 * LOOP_X, fy: cy,
      k1: Math.max(vw / 104, vh / 116) * 1.04,
      s0: Math.max(LOOP_W * k0 / vw, LOOP_H * k0 / vh) * 1.04 };
    road.style.width = LOOP_W + "px"; road.style.height = LOOP_H + "px";
    draw();
  }

  function draw() {
    if (!g.vw) return;
    const room = hero.offsetHeight - g.vh;
    const p = still.matches ? 0 : clamp(-hero.getBoundingClientRect().top / room);
    const e = clamp(p / .72), z = e * e * (3 - 2 * e);
    const k = g.k0 * Math.pow(g.k1 / g.k0, z);
    const s = Math.min(1, g.s0 * k / g.k0), t = (s - g.s0) / (1 - g.s0);
    const x = mix(g.fx, g.vw / 2, t), y = mix(g.fy, g.vh / 2, t);
    word.setAttribute("transform", `translate(${x - k * LOOP_X} ${y}) scale(${k})`);
    calm.style.transform = `translate(${x - s * g.vw / 2}px,${y - s * g.vh / 2}px) scale(${s})`;
    road.style.transform = `translate(${x - k * (LOOP_X + LOOP_W)}px,${y - k * LOOP_H / 2}px) scale(${k})`;
    mask.style.visibility = z >= 1 ? "hidden" : "";
    road.style.visibility = x - k * LOOP_X < 0 ? "hidden" : "";
    size = Math.min(1, 1.5 * g.k0 / k); top.classList.toggle("over", z > .5);
    const fade = clamp(1 - p / .16);
    intro.style.opacity = fade; intro.style.visibility = fade ? "" : "hidden";
    const a = clamp((p - .62) / .16);
    arrive.style.opacity = a; arrive.style.visibility = a ? "visible" : "hidden";
    arrive.style.transform = `translateY(${(1 - a) * 28}px)`;
  }

  /* Small plane circles the infinity while the hero is on screen. */
  const len = ring.getTotalLength();
  let heroSeen = true, start = 0;
  function fly(now) {
    if (still.matches || !heroSeen) return;
    start ||= now;
    const d = ((now - start) / 16000 % 1) * len, a = ring.getPointAtLength(d), b = ring.getPointAtLength((d + 2) % len);
    plane.setAttribute("transform", `translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI}) scale(${size})`);
    requestAnimationFrame(fly);
  }
  new IntersectionObserver(([e]) => { const was = heroSeen; heroSeen = e.isIntersecting; if (heroSeen && !was) requestAnimationFrame(fly); }).observe(hero);
  requestAnimationFrame(fly);
  if (still.matches) plane.setAttribute("transform", "translate(-112 -90) rotate(180)");

  let last = 0, queued = false;
  addEventListener("scroll", () => {
    if (queued) return; queued = true;
    requestAnimationFrame(() => {
      queued = false; draw();
      const y = scrollY, past = hero.getBoundingClientRect().bottom < 90;
      top.classList.toggle("solid", past);
      top.classList.toggle("away", past && y > last);
      last = y;
    });
  }, { passive: true });
  addEventListener("resize", measure);
  still.addEventListener("change", measure);
  measure();
  document.fonts.load("200px Gotu", "SUKN").then(measure, measure);

  /* Services: photo follows the row in focus. */
  const pics = $$(".s-pic img");
  $$(".s-list a").forEach(a => ["mouseenter", "focus"].forEach(ev => a.addEventListener(ev, () =>
    pics.forEach((p, i) => p.classList.toggle("on", i === +a.dataset.i)))));

  /* Places: region switch and arrows. */
  const strips = $$(".strip"), tabs = $$(".tabs button");
  const show = id => { strips.forEach(s => s.hidden = s.id !== id); tabs.forEach(b => b.setAttribute("aria-pressed", b.dataset.tab === id)); };
  tabs.forEach(b => b.addEventListener("click", () => show(b.dataset.tab)));
  show("india");
  $$(".arrows button").forEach(b => b.addEventListener("click", () => {
    const s = strips.find(x => !x.hidden);
    s.scrollBy({ left: b.dataset.dir * s.clientWidth * .7, behavior: still.matches ? "auto" : "smooth" });
  }));

  /* Planner: builds the WhatsApp message. */
  const form = $("#planner");
  $$("[data-place]").forEach(a => a.addEventListener("click", () => { form.where.value = a.dataset.place; }));
  form.addEventListener("submit", e => {
    e.preventDefault();
    const v = n => form.elements[n].value;
    const text = `Hi Sukoon Escape, please plan a trip for ${v("who")} to ${v("where")} in ${v("when")}, for ${v("why")}.`;
    open("https://wa.me/919830445462?text=" + encodeURIComponent(text), "_blank", "noopener");
  });

  /* One quiet reveal for photos. */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  /* Visa stamps land when any part of the section is in the upper two thirds of the screen. */
  const pressed = new IntersectionObserver(([e]) => { if (e.isIntersecting) { $(".around").classList.add("press"); pressed.disconnect(); } }, { rootMargin: "0px 0px -35% 0px" });
  pressed.observe($(".visas"));
  $$(".sixty li img").forEach(el => { el.classList.add("rise"); io.observe(el); });
})();
