/* Liniqo Live figure "city-lights-scroll" (licensed to the site owner via the Liniqo MCP; for their products and clients). Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, poly, open, seg, lerp, fillet,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const B = [[-36, -28, -6, 2, 92, 2], [0, -42, 34, -10, 64, 2], [-22, 12, 22, 38, 34, 3]];
const SUN = [-56, -40], MOON = [50, -50];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let share = value;
  const C = Cam(45, 0.5, 1.84);
  fit(C, [[-40, -46, 0], [46, 40, 0], [46, -46, 0], [-40, 40, 0], [-34, -26, 104], [SUN[0], SUN[1], 114], [MOON[0], MOON[1], 94], [MOON[0], MOON[1], 50]], 199, 158);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);

  const fl = [], X = 10;
  for (const t of [-46, 40]) fl.push(seg(P(-40 - X, t, 0), P(46 + X, t, 0)));
  for (const t of [-40, 46]) fl.push(seg(P(t, -46 - X, 0), P(t, 40 + X, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);

  const sc = P(SUN[0], SUN[1], 0);
  const sun = mk("ellipse", { rx: 10 * C.S, ry: 10 * C.S, class: "hi" }, g);
  const moon = mk("g", {}, g), mb = mk("ellipse", { rx: 8 * C.S, ry: 8 * C.S, class: "sil" }, moon), mc = mk("path", { class: "nf lo" }, moon);

  const wins = [];
  const blds = B.map(([x0, y0, x1, y1, h, n], bi) => {
    const el = mk("g", {}, g), s = solid(el);
    box(s, x0, y0, x1, y1, 0, h, 2.5, 1);
    mk("path", { d: seg(P(x1, y0 + 3, h - 4), P(x1, y1 - 3, h - 4)) + seg(P(x0 + 3, y1, h - 4), P(x1 - 3, y1, h - 4)), class: "nf lo" }, el);
    const frames = mk("path", { class: "nf lo" }, el);
    const rows = Math.floor((h - 12) / 17);
    for (let r = 0; r < rows; r++) {
      const z = 7 + r * 17;
      for (const face of [0, 1]) {
        const L = face ? x1 - x0 : y1 - y0, m = face ? n : Math.max(2, Math.round(n * (y1 - y0) / (x1 - x0))), step = L / m;
        for (let c = 0; c < m; c++) {
          const a = (face ? x0 : y0) + step * (c + 0.5), w = Math.min(4.2, step * 0.3);
          const pt = face ? (u, v) => P(a + u, y1, z + v) : (u, v) => P(x1, a + u, z + v);
          wins.push({ bi, d: poly(fillet([pt(-w, 0), pt(w, 0), pt(w, 10), pt(-w, 10)], [1.4, 1.4, 1.4, 1.4], 2)), dot: mk("circle", { r: 2.8, class: "dot m" }, el) });
          place(wins[wins.length - 1].dot, pt(0, 5));
        }
      }
    }
    frames.setAttribute("d", wins.filter((w) => w.bi === bi).map((w) => w.d).join(""));
    return { el, s };
  });
  wins.forEach((w, i) => { w.rank = ((i * 2654435761) % 1000003) / 1000003; });
  const order = wins.slice().sort((a, b) => a.rank - b.rank);
  order.forEach((w, k) => { w.k = k; });

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, lastN = -1;

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const set = ss(0.04, 0.3, q), sz = lerp(104, 40, set);
    place(sun, P(SUN[0], SUN[1], sz));
    sun.style.display = set < 1 ? "" : "none";
    const rise = ss(0.5, 0.88, q), mz = lerp(44, 84, rise), m = P(MOON[0], MOON[1], mz);
    place(mb, m);
    mc.setAttribute("d", open([[m[0] - 2 * C.S, m[1] - 5.4 * C.S], [m[0] + 1.4 * C.S, m[1] - 2 * C.S], [m[0] + 2 * C.S, m[1] + 1.6 * C.S], [m[0] - 0.6 * C.S, m[1] + 5.4 * C.S]]));
    moon.style.display = rise > 0 ? "" : "none";
    const total = Math.round(order.length * share), on = Math.round(total * ss(0.2, 0.86, q));
    if (on !== lastN) {
      lastN = on;
      wins.forEach((w) => {
        w.dot.style.display = w.k < on ? "" : "none";
        w.dot.setAttribute("class", w.k === on - 1 && on < total ? "dot" : "dot m");
      });
    }
    const night = on >= total && rise >= 1;
    sun.setAttribute("class", set < 0.02 ? "hi" : "sil");
    mb.setAttribute("class", night ? "hi" : "sil");
    read.textContent = night ? "night" : on > 0 ? on + " lit" : set > 0 ? "sunset" : "dusk";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { share = clamp(v, 0.4, 1); drawn = NaN; lastN = -1; L.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "city-lights-scroll",
  means: "A small city block at dusk: as you scroll the sun sinks, windows light one by one and the moon rises over the lit block.",
  rules: [1, 3, 5, 8],
  scroll: true,
  range: [0.6, 0.8, 1],
  mount,
});
})();
