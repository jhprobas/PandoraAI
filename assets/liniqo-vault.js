/* Liniqo Live figure "vault-door-scroll" (licensed to the site owner via the Liniqo MCP; for their products and clients). Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, fit, prism, proj, rings, rrect, circ, poly, seg, hull, rad, open,
  spring, stepS, mk, place, put, register, disposer, solid, facing,
} = HL;

const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const WW = 132, WT = 16, WH = 102, CX = 70, CZ = 53, R = 38, DT = 7, NB = 8, B0 = 31, B1 = 45, BW = 5.5, PULL = 13;
const HU = -(R + 4), HW = DT / 2, MAXA = 105;
let uid = 0;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let amax = value;
  const C = Cam(45, 0.5, 1.6);
  const reach = 2 * R + 4 + 4, hx = CX + HU;
  fit(C, [[0, 0, 0], [WW, WT, 0], [0, WT + reach, 0], [WW, 0, WH], [0, 0, WH], [hx, WT + reach, CZ + R], [WW, WT, 0]], 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 18;
  for (const t of [0, CX, WW]) fl.push(seg(P(t, -X, 0), P(t, WT + reach + X, 0)));
  for (const t of [0, WT, WT + reach]) fl.push(seg(P(-X, t, 0), P(WW + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const arc = mk("path", { class: "nf dash" }, g);

  const [wr, wi] = rings(0, 0, WW, WT, 4, 1.4);
  put(solid(g), prism(P, front, wr, wi, 0, WH));
  const F = (u, v, y) => P(CX + u, y, CZ + v);
  const disc = (r, y, n = 40) => circ(r, n).map((q) => F(q.u, q.v, y));

  const id = "hl-vault-" + ++uid;
  const defs = mk("defs", {}, svg);
  const cp = mk("clipPath", { id }, defs);
  mk("path", { d: poly(disc(R + 1.5, WT)) }, cp);
  const hole = mk("g", { "clip-path": `url(#${id})` }, g);
  mk("path", { d: poly(disc(R + 6, WT)), class: "fo" }, hole);
  mk("path", { d: poly(disc(R + 1.5, -2)) + seg(F(-R - 6, -R * 0.62, -2), F(R + 6, -R * 0.62, -2)), class: "nf lo" }, hole);
  const gold = [];
  [[-29, 0], [-15, 0], [-1, 0], [-22, 1], [-8, 1], [-15, 2]].forEach(([u, row]) => {
    const z0 = CZ - R * 0.62 + row * 6, y0 = -13, s = solid(hole);
    const ring = rrect(CX + u, y0, CX + u + 12, y0 + 9, 1.2, 2), inner = rrect(CX + u + 1, y0 + 1, CX + u + 11, y0 + 8, 0.6, 2);
    put(s, prism(P, front, ring, inner, z0, z0 + 6));
    gold.push(s);
  });

  mk("path", { d: poly(disc(R + 9, WT)) + poly(disc(R + 1.5, WT)), class: "nf lo" }, g);
  const bolt = (k, r0, r1) => {
    const a = rad(22.5 + k * 45), c = Math.cos(a), s = Math.sin(a);
    return rrect(r0, -BW / 2, r1, BW / 2, 1.6, 2).map((q) => [q.u * c - q.v * s, q.u * s + q.v * c]);
  };
  for (let k = 0; k < NB; k++) mk("path", { d: poly(bolt(k, B0, B1).map(([u, v]) => F(u, v, WT))), class: "nf dash" }, g);
  const barrel = circ(3, 16).map((q) => ({ ...q, u: q.u + hx, v: q.v + WT + HW }));
  put(solid(g), prism(P, front, barrel, null, CZ - R * 0.75, CZ + R * 0.75));

  const doorSil = mk("path", { class: "sil" }, g);
  const face = mk("path", { class: "nf lo" }, g);
  const bolts = [...Array(NB)].map(() => mk("path", { class: "" }, g));
  const hub = mk("path", { class: "sil" }, g), wheel = mk("path", { class: "nf hi" }, g);
  const knobs = [0, 1, 2, 3].map(() => mk("circle", { r: 2.2, class: "dot m" }, g));
  const ring = circ(R, 40), small = circ(6, 16);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const th = 300 * ss(0.1, 0.42, q), sw = rad(amax * ss(0.44, 0.86, q)), c = Math.cos(sw), s = Math.sin(sw);
    const D = (u, v, w) => { const du = u - HU, dw = w - HW; return P(CX + HU + du * c - dw * s, WT + HW + du * s + dw * c, CZ + v); };
    const at = (pts, w) => pts.map(([u, v]) => D(u, v, w));
    const cr = (r, w) => ring.map((p) => D(p.u * r / R, p.v * r / R, w));
    doorSil.setAttribute("d", poly(hull(cr(R, 0).concat(cr(R, DT)))));
    const showFront = Math.cos(sw) - Math.sin(sw) > 0;
    if (showFront) {
      face.setAttribute("d", poly(cr(R, DT)) + poly(cr(R - 3, DT)) + poly(cr(9, DT)));
      bolts.forEach((el, k) => {
        const p = clamp((th / 300) * (NB + 1) - k, 0, 1);
        el.setAttribute("d", poly(at(bolt(k, B0 - p * PULL, B1 - p * PULL), DT + 0.4)));
        el.setAttribute("class", p > 0.5 ? "hi" : "");
      });
      hub.setAttribute("d", poly(hull(small.map((p) => D(p.u, p.v, DT)).concat(small.map((p) => D(p.u, p.v, DT + 6))))));
      const yw = DT + 6, sp4 = [], rim = [];
      for (let i = 0; i < 4; i++) {
        const a = rad(-th + i * 90), ca = Math.cos(a), sa = Math.sin(a);
        sp4.push(seg(D(ca * 5, sa * 5, yw), D(ca * 22, sa * 22, yw)));
        place(knobs[i], D(ca * 24, sa * 24, yw));
      }
      for (let i = 0; i <= 32; i++) { const a = (i / 32) * Math.PI * 2; rim.push(D(Math.cos(a) * 18, Math.sin(a) * 18, yw)); }
      wheel.setAttribute("d", sp4.join("") + poly(rim));
    } else {
      const br = [];
      for (let i = 0; i < 4; i++) { const a = rad(45 + i * 90); br.push(seg(D(Math.cos(a) * 8, Math.sin(a) * 8, 0), D(Math.cos(a) * (R - 5), Math.sin(a) * (R - 5), 0))); }
      face.setAttribute("d", poly(cr(R, 0)) + poly(cr(R - 5, 0)) + poly(cr(8, 0)) + br.join(""));
      bolts.forEach((el) => el.setAttribute("d", ""));
      hub.setAttribute("d", ""); wheel.setAttribute("d", "");
    }
    knobs.forEach((k) => { k.style.display = showFront ? "" : "none"; });
    const unlocking = th > 2, opened = sw > rad(3);
    wheel.setAttribute("class", unlocking ? "nf hi" : "nf");
    doorSil.classList.toggle("hi", opened);
    face.setAttribute("class", opened ? "nf" : "nf lo");
    gold.forEach((gs) => gs.sil.classList.toggle("hi", sw > rad(20)));
    const pts = [];
    for (let i = 0; i <= 24; i++) { const a = (sw * i) / 24; pts.push(P(hx + (R * 2 + 4) * Math.cos(a), WT + HW + (R * 2 + 4) * Math.sin(a), 0)); }
    arc.setAttribute("d", opened ? open(pts) : "");
    const txt = !unlocking ? "locked" : !opened ? "unlocking" : sw < rad(amax) - 0.02 ? "opening" : "open";
    if (txt !== said) { said = txt; read.textContent = txt; }
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { amax = clamp(v, 60, MAXA); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "vault-door-scroll",
  means: "A round vault door that unlocks as you scroll, its wheel spinning and bolts drawing back, then swings open on its hinge to show the gold inside.",
  rules: [1, 3, 5, 8],
  scroll: true,
  range: [70, 90, 105],
  mount,
});
})();
