"use strict";
/* Three small things; the page works without them.
   1. the demo video plays while it is on screen (never by itself if the visitor's system asks for less motion)
   2. the creature's eye follows the mouse, and is wide open and red while you point at Download
   3. the strip at the bottom: this page as Voidrec's own timeline strip */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ------------------------------------------------ 1. the demo */
{
  const v = $("#demo"), b = $("#demoBtn"), s = $("#soundBtn");
  let byHand = calm.matches;                                   // stopped by the visitor (or their system): never start it again by itself
  const show = () => { b.textContent = v.paused ? "Play" : "Pause"; };
  const play = () => v.play().catch(show);
  v.controls = false; b.hidden = s.hidden = false; show();               // (without scripts the video has the browser's own controls)
  const toggle = () => { byHand = !v.paused; v.paused ? play() : v.pause(); };
  b.onclick = v.onclick = toggle;
  s.onclick = () => { v.muted = !v.muted; s.textContent = v.muted ? "Sound on" : "Sound off"; if (!v.muted && v.paused) toggle(); };   // (it starts without sound: browsers want that)
  v.addEventListener("play", show); v.addEventListener("pause", show);
  new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) v.pause(); else if (!byHand) play();
  }, {threshold: .35}).observe(v);
}

/* ------------------------------------------------ 2. the creature */
{
  const c = $(".creature"), look = c.querySelector(".look");
  const awake = on => c.classList.toggle("awake", on);
  for (const a of $$("[data-get]")) {
    for (const [ev, on] of [["pointerenter", true], ["pointerleave", false], ["focus", true], ["blur", false]]) a.addEventListener(ev, () => awake(on));
    a.addEventListener("click", () => { $(".started").hidden = false; });
  }
  if (!calm.matches) {
    let frame = 0;
    addEventListener("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = c.getBoundingClientRect(); if (r.bottom < 0) return;
        const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height * .6), d = Math.hypot(dx, dy) || 1, far = Math.min(1, d / 260);
        look.style.transform = `translate(${dx / d * far * 16}px, ${dy / d * far * (dy > 0 ? 12 : 7)}px)`;
      });
    });
    let shut = 0;
    const blink = () => { c.classList.add("blink"); clearTimeout(shut); shut = setTimeout(() => c.classList.remove("blink"), 110); };
    c.addEventListener("click", blink);
    (function again() { setTimeout(() => { blink(); again(); }, 3500 + Math.random() * 5000); })();
  }
}

/* ------------------------------------------------ 3. the strip
   Left to right is top to bottom. A tick is something on the page, in the colour of its event type; the gold box is the
   part on screen. Click a tick to go there, click or drag anywhere else to move along. */
if (matchMedia("(hover: hover) and (min-width: 701px)").matches) {
  const strip = $("#strip"), box = strip.querySelector(".in"), ticks = strip.querySelector(".ticks"), win = strip.querySelector(".win");
  const line = strip.querySelector(".line"), tip = strip.querySelector(".tip"), marks = $$("[data-mark]"), html = document.documentElement;
  const links = [];
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const whole = () => html.scrollHeight;
  // things side by side on the page are side by side here too, a little apart
  const place = el => { const r = el.getBoundingClientRect(); return clamp((r.top + scrollY + r.height / 2 + r.left * .12) / whole(), .004, .996); };

  marks.forEach((el, i) => {
    const a = document.createElement("a"); a.href = "#"; a.style.setProperty("--c", `var(--${el.dataset.mark})`); a.setAttribute("aria-label", el.dataset.label);
    a.addEventListener("click", e => { e.preventDefault(); quiet(); go(i); });
    a.addEventListener("focus", () => tell(place(el), el.dataset.label)); a.addEventListener("blur", quiet);
    ticks.append(a); links.push(a);
  });
  function go(i) {
    const el = marks[i];
    if (el.tagName === "DETAILS") el.open = true;
    el.scrollIntoView({block: "center", behavior: calm.matches ? "auto" : "smooth"});
    el.classList.remove("found"); void el.offsetWidth; el.classList.add("found");
    el.addEventListener("animationend", () => el.classList.remove("found"), {once: true});
  }
  function draw() {
    const h = whole(), a = scrollY / h, b = (scrollY + innerHeight) / h;
    win.style.left = `calc(${a * 100}% - 1px)`; win.style.width = `calc(${(b - a) * 100}% + 2px)`;
    marks.forEach((el, i) => { const x = place(el); links[i].style.left = x * 100 + "%"; links[i].classList.toggle("on", x > a && x < b); });
  }
  function tell(x, text) {
    line.hidden = false; line.style.left = x * 100 + "%";
    tip.hidden = !text; tip.textContent = text;
    if (text) { const half = tip.offsetWidth / 2, w = box.clientWidth; tip.style.left = clamp(x * w, half, w - half) + "px"; }
  }
  function quiet() { line.hidden = true; tip.hidden = true; }

  // the nearest heading above that spot, for places without a tick
  const heads = $$("main h2, footer p").map(el => ({el, text: el.tagName === "P" ? "The small print" : el.textContent}));
  function what(x) {
    const near = links.findIndex(a => Math.abs(parseFloat(a.style.left) / 100 - x) * box.clientWidth <= 6);
    if (near >= 0) return marks[near].dataset.label;
    const y = x * whole(); let t = "Top";
    for (const h of heads) if (h.el.getBoundingClientRect().top + scrollY - 24 <= y) t = h.text;
    return t;
  }
  const at = e => { const r = box.getBoundingClientRect(); return clamp((e.clientX - r.left) / r.width, 0, 1); };
  let grab = null;                                              // where in the gold box it was taken hold of
  box.addEventListener("pointerdown", e => {
    if (e.button || e.target.closest("a")) return;
    const x = at(e), a = scrollY / whole(), w = innerHeight / whole();
    grab = x >= a && x <= a + w ? x - a : w / 2;
    box.setPointerCapture(e.pointerId); move(e); e.preventDefault();
  });
  function move(e) { if (grab != null) scrollTo({top: (at(e) - grab) * whole(), behavior: "instant"}); }
  box.addEventListener("pointermove", e => { move(e); const x = at(e); tell(x, what(x)); });
  for (const ev of ["pointerup", "pointercancel"]) box.addEventListener(ev, () => { grab = null; });
  box.addEventListener("pointerleave", () => { if (grab == null) quiet(); });

  strip.hidden = false; document.body.classList.add("stripped");
  addEventListener("scroll", draw, {passive: true}); addEventListener("resize", draw);
  new ResizeObserver(draw).observe(document.body);              // a question opened, a picture loaded
  draw();
}
