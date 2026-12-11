/* Liniqo Live scroll figures for How it works, The Pandora Model (licensed to the site owner via the Liniqo MCP; for their products and clients): Assess exploded-stack, Advise support-resolve (advisor at a desk), Plan bridge-build, Project pie-assemble, Act hiring-pipeline (documents through each step to a signed sheet), File backup-restore. Needs liniqo-kernel.js. */
(function(){
const { Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, open, seg, spring, stepS, mk, place, put, register, disposer, solid } = HL;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const W = 124, D = 92, MAXGAP = 18;
const PLATES = [
  { rects: [[0, 0, W, D]], r: 7, t: 5 },
  { rects: [[34, 16, 114, 84]], r: 4, t: 3, win: [0.42, 0.78] },
  { rects: [[40, 24, 88, 74]], r: 3, t: 3, win: [0.3, 0.64] },
  { rects: [[94, 26, 110, 36], [94, 42, 110, 52], [94, 58, 110, 68]], r: 4, t: 3, win: [0.18, 0.5] },
];
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let gap = clamp(value, 12, MAXGAP);
  const C = Cam(45, 0.5, 1.52);
  const hmax = PLATES.reduce((s, p) => s + p.t, 0) + 3 * MAXGAP;
  fit(C, [[-12, -12, -4], [W + 12, D + 12, -4], [W + 12, -12, -4], [-12, D + 12, -4], [0, 0, hmax], [W, D, 6], [-34, D / 2, -4], [W + 34, D / 2, -4], [W / 2, -34, -4], [W / 2, D + 34, -4]], 200, 140);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 22;
  for (const t of [-12, W / 2, W + 12]) fl.push(seg(P(t, -12 - X, -4), P(t, D + 12 + X, -4)));
  for (const t of [-12, D / 2, D + 12]) fl.push(seg(P(-12 - X, t, -4), P(W + 12 + X, t, -4)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const plates = PLATES.map((pl, k) => {
    const grp = mk("g", {}, g);
    const guides = mk("path", { class: "nf dash" }, grp);
    const foot = mk("path", { class: "nf dash" }, grp);
    const slabs = pl.rects.map(() => solid(grp));
    const det = mk("path", { class: "nf lo" }, grp);
    const acc = mk("path", { class: "nf lo" }, grp);
    const dots = [3, 1, 0, 0][k] ? [...Array([3, 1, 0, 0][k])].map(() => mk("circle", { r: 1.5, class: "dot off" }, grp)) : [];
    return { ...pl, k, grp, guides, foot, slabs, det, acc, dots, lit: null };
  });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let z = 0, nOpen = 0, below = null;
    for (const pl of plates) {
      const e = pl.win ? ss(pl.win[0], pl.win[1], q) : 0;
      const z0 = z + gap * e, z1 = z0 + pl.t;
      pl.slabs.forEach((s, i) => { const [x0, y0, x1, y1] = pl.rects[i], [ring, inner] = rings(x0, y0, x1, y1, pl.r, 1.2); put(s, prism(P, front, ring, inner, z0, z1)); });
      if (below && e > 0.02) {
        const gs = [], fs = [];
        for (const [x0, y0, x1, y1] of pl.rects) {
          for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) gs.push(seg(P(x, y, z0), P(x, y, below)));
          fs.push(poly(ringAt(P, rrect(x0, y0, x1, y1, pl.r, 3), below)));
        }
        pl.guides.setAttribute("d", gs.join("")); pl.foot.setAttribute("d", fs.join(""));
      } else { pl.guides.setAttribute("d", ""); pl.foot.setAttribute("d", ""); }
      const T = (x, y) => P(x, y, z1);
      let d = "", a = "";
      if (pl.k === 0) { d = seg(T(4, 11), T(W - 4, 11)) + seg(T(26, 11), T(26, D - 4)) + [22, 30, 38, 46].map((y) => seg(T(8, y), T(20, y))).join(""); [0, 1, 2].forEach((i) => place(pl.dots[i], T(7 + i * 5, 5.5))); }
      else if (pl.k === 1) { d = seg(T(40, 21), T(70, 21)) + seg(T(92, 78), T(108, 78)) + seg(T(40, 79), T(64, 79)); place(pl.dots[0], T(108, 21)); }
      else if (pl.k === 2) { const bars = [0.4, 0.7, 0.55, 0.9]; d = seg(T(44, 70), T(84, 70)); a = bars.map((h, i) => { const x = 47 + i * 9; return poly([T(x, 70), T(x + 5, 70), T(x + 5, 70 - 38 * h), T(x, 70 - 38 * h)]); }).join(""); }
      else { a = pl.rects.map(([x0, y0, x1, y1]) => seg(T(x0 + 4, (y0 + y1) / 2), T(x1 - 4, (y0 + y1) / 2))).join(""); }
      pl.det.setAttribute("d", d); pl.acc.setAttribute("d", a);
      const on = pl.win ? e > 0.5 : q > 0.6;
      if (on !== pl.lit) { pl.lit = on; pl.slabs.forEach((s) => s.sil.classList.toggle("hi", on)); pl.acc.setAttribute("class", on ? "nf hi" : "nf lo"); pl.dots.forEach((dt, i) => dt.setAttribute("class", on ? (i === 0 ? "dot" : "dot m") : "dot off")); }
      if (pl.win && e > 0.5) nOpen++;
      below = z1; z = z1;
    }
    const txt = nOpen === 0 ? "stacked" : nOpen === 3 ? "exploded" : "layers " + (nOpen + 1);
    if (txt !== said) { said = txt; read.textContent = txt; }
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { gap = clamp(v, 12, MAXGAP); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "exploded-stack-scroll", means: "An app screen built from stacked plates that lift apart into an exploded view as you scroll, each plate lighting as it separates.", rules: [1, 3, 5, 8], scroll: true, range: [12, 18, 18], mount });
})();
(function(){
const { Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp, fillet, spring, stepS, mk, place, put, register, disposer, solid } = HL;
const X0 = -72, X1 = 68, Y0 = -62, Y1 = 36, ZP = -5, DZ = 18, MAXT = 5, TT = 2.6;
const QX = -48, QY = 18, RX = 48, RY = 16, SX = 0, SY = -22;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let nt = value;
  const C = Cam(45, 0.5, 2.17);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [-18, -40, 42], [22, -54, 42], [20, -52, 45], [-24, -38, DZ + 27], [SX, SY, DZ + 26]], 200, 150);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), 8, -58, 32, -46, 10, 27, 5, 1.8);
  const hc = P(20, -52, 35);
  mk("ellipse", { cx: hc[0], cy: hc[1], rx: 7 * C.S, ry: 7.4 * C.S, class: "sil" }, g);
  const band = [];
  for (let a = 200; a >= -20; a -= 10) band.push([hc[0] + 8.6 * C.S * Math.cos(rad(a)), hc[1] - 8.6 * C.S * Math.sin(rad(a)) * 0.95]);
  mk("path", { d: open(band) + seg([hc[0] + 7.8 * C.S, hc[1] + 2 * C.S], [hc[0] + 3 * C.S, hc[1] + 7 * C.S]), class: "nf lo" }, g);
  box(solid(g), -34, -44, 38, -14, 0, DZ, 3, 1.2);
  mk("path", { d: seg(P(38, -40, 12), P(38, -18, 12)) + seg(P(-30, -14, 12), P(34, -14, 12)), class: "nf lo" }, g);
  box(solid(g), -10, -38, 2, -32, DZ, DZ + 3, 1.5, 0.6);
  box(solid(g), -24, -38, 16, -35, DZ + 3, DZ + 26, 1.6, 0.6);
  const screen = mk("path", { d: poly(fillet([P(-21, -35, DZ + 6), P(13, -35, DZ + 6), P(13, -35, DZ + 23), P(-21, -35, DZ + 23)], [2, 2, 2, 2])), class: "nf lo" }, g);
  const lines = mk("path", { d: [0, 1, 2].map((r) => seg(P(-17, -35, DZ + 19 - r * 4.5), P(5 - r * 5, -35, DZ + 19 - r * 4.5))).join(""), class: "nf lo" }, g);
  const tray = solid(g);
  box(tray, RX - 18, RY - 14, RX + 18, RY + 14, 0, 3, 4, 1.4);
  box(solid(g), QX - 18, QY - 14, QX + 18, QY + 14, 0, 3, 4, 1.4);
  const layer = mk("g", {}, g);
  const ts = [];
  for (let k = 0; k < MAXT; k++) { const el = mk("g", {}, layer); ts.push({ k, el, s: solid(el), m: mk("path", { class: "nf lo" }, el), led: mk("circle", { r: 1.8, class: "dot off" }, el), key: 0 }); }
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, order = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const n = Math.round(nt), span = 0.78 / n;
    let done = 0, desk = -1, moving = -1;
    ts.forEach((t) => {
      if (t.k >= n) { t.el.style.display = "none"; return; }
      t.el.style.display = "";
      const j = n - 1 - t.k, s = 0.06 + j * span;
      const a = ss(s, s + span * 0.34, q), b = ss(s + span * 0.62, s + span * 0.98, q);
      const zq = 3 + t.k * TT, zr = 3 + j * TT;
      let x, y, z;
      if (b > 0) { x = lerp(SX, RX, b); y = lerp(SY, RY, b); z = lerp(DZ, zr, b) + 22 * Math.sin(Math.PI * b); }
      else { x = lerp(QX, SX, a); y = lerp(QY, SY, a); z = lerp(zq, DZ, a) + 22 * Math.sin(Math.PI * a); }
      box(t.s, x - 14, y - 9, x + 14, y + 9, z, z + TT - 0.5, 2, 0.8);
      const zt = z + TT - 0.5;
      t.m.setAttribute("d", seg(P(x - 7, y - 3, zt), P(x + 9, y - 3, zt)) + seg(P(x - 7, y + 2, zt), P(x + 4, y + 2, zt)) + seg(P(x - 10.5, y - 7, zt), P(x - 10.5, y + 7, zt)));
      place(t.led, P(x - 12.5, y + 5.5, zt));
      if (b >= 1) done++;
      if (a >= 1 && b <= 0) desk = t.k;
      if ((a > 0 && a < 1) || (b > 0 && b < 1)) moving = t.k;
      t.led.setAttribute("class", b > 0.5 ? "dot m" : "dot off");
      t.key = x + y + z * 0.4;
    });
    const top = moving >= 0 ? moving : desk >= 0 ? -1 : done < n ? n - 1 - done : -1;
    ts.forEach((t) => t.s.sil.classList.toggle("hi", t.k === top));
    const busy = desk >= 0;
    screen.setAttribute("class", busy ? "nf hi" : "nf lo");
    lines.setAttribute("class", busy ? "nf sil" : "nf lo");
    const all = done === n && q > 0.86;
    tray.sil.classList.toggle("hi", all);
    const k = ts.slice(0, n).sort((a, b) => a.key - b.key), o = k.map((t) => t.k).join();
    if (o !== order) { order = o; k.forEach((t) => layer.appendChild(t.el)); }
    read.textContent = all ? "all answered" : busy ? "advising" : done + "/" + n + " answered";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { nt = clamp(Math.round(v), 3, MAXT); drawn = NaN; order = ""; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "support-resolve-scroll", means: "An advisor at a desk works through each question in turn as you scroll, and every answered one lands in the done tray.", rules: [1, 3, 5, 8], scroll: true, range: [3, 4, 5], mount });
})();
(function(){
const { Cam, clamp, facing, fit, prism, proj, rings, ringAt, run, poly, open, seg, spring, stepS, mk, place, put, register, disposer, solid } = HL;
const LX = 90, GX = 34, LY = 26, DEPTH = 36, DW = 14, DT = 5, MAXN = 7, SX = -50, CAR0 = -76, CAR1 = 66;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let n = value;
  const C = Cam(45, 0.5, 1.8);
  fit(C, [[-LX, -LY, -DEPTH], [LX, LY, -DEPTH], [-LX, LY, -DEPTH], [LX, -LY, 0], [0, 0, 40]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [];
  for (const y of [-LY, 0, LY]) fl.push(seg(P(-LX - 16, y, -DEPTH), P(LX + 16, y, -DEPTH)));
  for (let k = 0; k < 3; k++) { const y = -14 + k * 14, w = []; for (let i = 0; i <= 16; i++) { const x = -GX + (2 * GX * i) / 16; w.push(P(x, y + 2 * Math.sin(i * 1.3 + k), -DEPTH)); } fl.push(open(w)); }
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const ledge = (x0, x1) => {
    const el = mk("g", {}, g), s = solid(el);
    const [r, i] = rings(x0, -LY, x1, LY, 4, 1.4);
    put(s, prism(P, front, r, i, -DEPTH, 0));
    const st = [];
    for (const z of [-11, -22, -30]) st.push(open(ringAt(P, run(r, front), z)));
    mk("path", { d: st.join(""), class: "nf lo" }, el);
    return el;
  };
  const left = ledge(-LX, -GX), slots = mk("path", { class: "nf dash" }, g), things = mk("g", {}, g);
  const right = ledge(GX, LX);
  things.appendChild(left); things.appendChild(slots); things.appendChild(right);
  const planks = [];
  for (let k = 0; k < MAXN; k++) { const el = mk("g", {}, things); planks.push({ el, s: solid(el), lane: mk("path", { class: "nf lo" }, el) }); }
  const car = mk("g", {}, things);
  const wb = [0, 1].map(() => mk("path", {}, car)), cb = solid(car), cab = solid(car), glass = mk("path", { class: "nf lo" }, car);
  const wf = [0, 1].map(() => mk("path", {}, car)), lamp = mk("circle", { r: 2, class: "dot off" }, car);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  const wheel = (x, y) => { const o = []; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; o.push(P(x + 4.2 * Math.cos(a), y, 4.2 + 4.2 * Math.sin(a))); } return poly(o); };
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const N = Math.round(n), L = (2 * GX) / N, t0 = 0.12, span = 0.54, each = 0.16, gap = N > 1 ? (span - each) / (N - 1) : 0;
    const order = [[-1e9, left], [-1e8, slots], [GX, right]];
    const sl = [seg(P(-GX, -DW, 0), P(GX, -DW, 0)), seg(P(-GX, DW, 0), P(GX, DW, 0))];
    let placed = 0, flying = false;
    planks.forEach((pk, k) => {
      if (k >= N) { pk.el.style.display = "none"; return; }
      pk.el.style.display = "";
      const u = ss(t0 + k * gap, t0 + k * gap + each, q), sz = (N - 1 - k) * (DT + 1);
      const cx = SX + (-GX + (k + 0.5) * L - SX) * u, z = sz * (1 - u) + 30 * Math.sin(Math.PI * u);
      if (u >= 0.999) placed++;
      const fly = u > 0.001 && u < 0.999;
      if (fly) flying = true;
      const sx = L / 2 - 0.5;
      put(pk.s, prism(P, front, ...rings(cx - sx, -DW, cx + sx, DW, 1.2, 0.6), z - DT, z));
      pk.lane.setAttribute("d", seg(P(cx - sx + 2, 0, z), P(cx + sx - 2, 0, z)));
      pk.s.sil.classList.toggle("hi", fly);
      order.push([cx + (u < 0.001 ? z * 0.01 : 0), pk.el]);
    });
    slots.setAttribute("d", sl.join(""));
    const whole = placed === N;
    planks.forEach((pk) => pk.lane.setAttribute("class", whole ? "nf hi" : "nf lo"));
    const drive = whole ? ss(0.7, 0.93, q) : 0, x = CAR0 + (CAR1 - CAR0) * drive, y = 0;
    for (const [i, el] of wb.entries()) el.setAttribute("d", wheel(x + (i ? 8 : -8), y - 7.6));
    put(cb, prism(P, front, ...rings(x - 13, y - 7.5, x + 13, y + 7.5, 3, 1.2), 3, 10.5));
    put(cab, prism(P, front, ...rings(x - 8, y - 6.5, x + 5, y + 6.5, 2.6, 1), 10.5, 18));
    glass.setAttribute("d", poly([P(x + 5, y - 4.5, 12), P(x + 5, y + 4.5, 12), P(x + 5, y + 4.5, 16.5), P(x + 5, y - 4.5, 16.5)]) + poly([P(x - 6, y + 6.5, 12), P(x + 3, y + 6.5, 12), P(x + 3, y + 6.5, 16.5), P(x - 6, y + 6.5, 16.5)]));
    for (const [i, el] of wf.entries()) el.setAttribute("d", wheel(x + (i ? 8 : -8), y + 7.6));
    place(lamp, P(x + 13, y + 4.5, 7));
    const on = drive > 0.001;
    cb.sil.classList.toggle("hi", on); cab.sil.classList.toggle("hi", on);
    lamp.setAttribute("class", on ? "dot" : "dot off");
    order.push([x < SX - 4 && placed < N ? x : 1e9, car]);
    order.sort((a, b) => a[0] - b[0]).forEach(([, el]) => things.appendChild(el));
    read.textContent = drive >= 0.999 ? "across" : on ? "crossing" : whole ? "bridge done" : flying || placed ? "plank " + Math.min(N, placed + 1) + "/" + N : "ready";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { n = clamp(Math.round(v), 3, MAXN); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "bridge-build-scroll", means: "Two ledges across a gap: as you scroll, planks fly off a stack one by one into place to build the deck, then a small car drives across.", rules: [1, 3, 5, 8], scroll: true, range: [3, 5, 7], mount });
})();
(function(){
const { Cam, clamp, facing, fit, rrect, ringAt, hull, poly, seg, rad, lerp, spring, stepS, mk, place, put, register, disposer, solid, prism, proj } = HL;
const RR = 50, PR = 66, ZP = -6;
const CUT = [0, 116, 196, 262, 314, 360], ROT = 28, HT = [20, 16, 13, 11, 9];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, n = 14) => rrect(-r, -r, r, r, r, n);
function slab(P, front, pts, z0, z1) {
  const n = pts.length, sil = poly(hull(pts.map((p) => P(p.x, p.y, z0)).concat(pts.map((p) => P(p.x, p.y, z1)))));
  const fr = [];
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1; fr.push(front({ nu: dy / L, nv: -dx / L })); }
  const cr = [];
  for (let i = 0; i < n; i++) {
    if (fr[i]) cr.push(seg(P(pts[i].x, pts[i].y, z1), P(pts[(i + 1) % n].x, pts[(i + 1) % n].y, z1)));
    if (fr[i] && fr[(i + n - 1) % n] && !pts[i].smooth) cr.push(seg(P(pts[i].x, pts[i].y, z0), P(pts[i].x, pts[i].y, z1)));
  }
  return { sil, crease: cr.join("") };
}
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let out = value;
  const C = Cam(45, 0.5, 1.74);
  const E = RR + 34;
  fit(C, [[-E, -E, ZP], [E, E, ZP], [E, -E, ZP], [-E, E, ZP], [-E * 0.7, -E * 0.7, 34]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 16;
  for (const t of [-PR, PR]) fl.push(seg(P(t, -PR - X, ZP), P(t, PR + X, ZP)), seg(P(-PR - X, t, ZP), P(PR + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  put(solid(g), prism(P, front, disc(PR, 16), disc(PR - 2.2, 16), ZP, 0));
  const guide = [poly(ringAt(P, disc(RR + 3, 16), 0))];
  for (let k = 0; k < 5; k++) { const a = rad(CUT[k] + ROT); guide.push(seg(P(0, 0, 0), P(Math.cos(a) * (RR + 3), Math.sin(a) * (RR + 3), 0))); }
  mk("path", { d: guide.join(""), class: "nf dash" }, g);
  const hub = mk("circle", { r: 2.2, class: "dot m" }, g);
  const wedges = [];
  for (let k = 0; k < 5; k++) {
    const a0 = CUT[k] + ROT, a1 = CUT[k + 1] + ROT, m = rad((a0 + a1) / 2);
    const shape = [{ x: 0, y: 0, smooth: false }];
    const steps = Math.ceil((a1 - a0) / 5);
    for (let i = 0; i <= steps; i++) { const a = rad(a0 + (a1 - a0) * i / steps); shape.push({ x: RR * Math.cos(a), y: RR * Math.sin(a), smooth: i > 0 && i < steps }); }
    const el = solid(g), dot = mk("circle", { r: 1.8, class: "dot m" }, el.g);
    const dist = (a) => Math.abs(((a - 45) % 360 + 540) % 360 - 180);
    const span = ((45 - a0) % 360 + 360) % 360 <= a1 - a0;
    wedges.push({ k, m, shape, el, dot, h: HT[k], cx: 0, cy: 0, near: span ? 0 : Math.min(dist(a0), dist(a1)) });
  }
  for (const w of wedges.slice().sort((a, b) => b.near - a.near)) g.appendChild(w.el.g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let moving = -1, home = 0;
    for (const w of wedges) {
      const s0 = 0.18 + w.k * 0.13, t = ss(s0, s0 + 0.2, q), d = out * (1 - t);
      if (t > 0.01 && t < 0.99) moving = w.k;
      if (t >= 0.99) home++;
      const ox = Math.cos(w.m) * d, oy = Math.sin(w.m) * d, z0 = 14 * (1 - ss(0.35, 1, t));
      w.cx = ox + Math.cos(w.m) * RR * 0.5; w.cy = oy + Math.sin(w.m) * RR * 0.5;
      put(w.el, slab(P, front, w.shape.map((p) => ({ x: p.x + ox, y: p.y + oy, smooth: p.smooth })), z0, z0 + w.h));
      place(w.dot, P(w.cx, w.cy, z0 + w.h));
    }
    const lit = moving >= 0 ? moving : 0;
    for (const w of wedges) { w.el.sil.classList.toggle("hi", w.k === lit); w.dot.setAttribute("class", w.k === lit ? "dot" : "dot m"); }
    place(hub, P(0, 0, 0));
    read.textContent = home === 5 ? "whole" : moving >= 0 ? "slice " + (moving + 1) : "exploded";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { out = clamp(v, 14, 34); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "pie-assemble-scroll", means: "Five thick pie-chart wedges, pulled far apart, that slide in one after another as you scroll until they lock into one whole disc.", rules: [1, 3, 5, 8], scroll: true, range: [18, 28, 34], mount });
})();
(function(){
const { Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp, spring, stepS, mk, place, put, register, disposer, solid } = HL;
const X0 = -76, X1 = 76, Y0 = -32, Y1 = 30, ZP = -5, TXS = [-50, 0, 50], CT = 2.6, OX = 50;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hop = value;
  const C = Cam(45, 0.5, 2.39);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [0, -10, 40], [X0 + 6, Y0 + 6, 14], [X1 - 6, Y0 + 6, 14], [X1 + 8, Y1 + 8, ZP], [X0 - 8, Y0 - 8, ZP]], 200, 171);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  mk("path", { d: seg(P(-30, 0, 0), P(-22, 0, 0)) + seg(P(22, 0, 0), P(30, 0, 0)), class: "nf dash" }, g);
  TXS.forEach((x, k) => {
    box(solid(g), x - 20, -26, x + 20, -21, 0, 12, 2, 0.8);
    for (let d = 0; d <= k; d++) place(mk("circle", { r: 1.8, class: "dot m" }, g), P(x - 4 * k + 8 * d, -21, 7));
    box(solid(g), x - 20, -21, x + 20, 26, 0, 3, 4, 1.4);
  });
  const offer = solid(g);
  box(offer, OX - 15, -18, OX + 15, 22, 3, 4.4, 2, 0.6);
  mk("path", { d: seg(P(OX - 10, 10, 4.4), P(OX + 10, 10, 4.4)) + seg(P(OX - 10, 15, 4.4), P(OX + 4, 15, 4.4)), class: "nf lo" }, g);
  const sigLine = mk("path", { d: seg(P(OX - 11, 18, 4.4), P(OX + 11, 18, 4.4)), class: "nf dash" }, g);
  const sig = mk("path", { class: "nf hi" }, g);
  const SIG = [];
  for (let i = 0; i <= 40; i++) { const t = i / 40; SIG.push([OX - 10 + 20 * t, 16.8 - 2.4 * Math.sin(t * 13) * (1 - 0.5 * t) - 1.2 * Math.sin(t * 5)]); }
  const layer = mk("g", {}, g);
  const cards = [0, 1, 2].map((k) => { const el = mk("g", {}, layer); return { k, el, s: solid(el), m: mk("path", { class: "nf lo" }, el), key: 0 }; });
  const ring = (x, y, z, r) => { const o = []; for (let a = 0; a < 360; a += 24) o.push(P(x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a)), z)); return poly(o); };
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, order = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let moving = -1, inter = 0;
    cards.forEach((c) => {
      const j = 2 - c.k, a = ss(0.06 + j * 0.1, 0.16 + j * 0.1, q), b = c.k === 0 ? ss(0.48, 0.62, q) : 0;
      const z1 = 3 + c.k * CT, z2 = 3 + j * CT;
      let x, y = -2, z;
      if (b > 0) { x = lerp(TXS[1], OX, b); y = lerp(-2, -6, b); z = lerp(3 + 2 * CT, 4.4, b) + hop * Math.sin(Math.PI * b); }
      else { x = lerp(TXS[0], TXS[1], a); z = lerp(z1, z2, a) + hop * Math.sin(Math.PI * a); }
      box(c.s, x - 13, y - 10, x + 13, y + 10, z, z + CT - 0.5, 2, 0.8);
      const zt = z + CT - 0.5;
      c.m.setAttribute("d", ring(x - 6, y - 3, zt, 3.6) + seg(P(x + 1, y - 5, zt), P(x + 9, y - 5, zt)) + seg(P(x + 1, y - 1, zt), P(x + 6, y - 1, zt)) + seg(P(x - 9, y + 5, zt), P(x + 9, y + 5, zt)));
      if ((a > 0 && a < 1) || (b > 0 && b < 1)) moving = c.k;
      if (a >= 1 && b <= 0) inter++;
      c.key = x + y + z * 0.4;
    });
    const w = ss(0.66, 0.84, q), signed = w >= 1 && q > 0.86;
    const top = moving >= 0 ? moving : q < 0.06 ? 2 : -1;
    cards.forEach((c) => c.s.sil.classList.toggle("hi", c.k === top));
    const n = Math.round(w * (SIG.length - 1));
    sig.setAttribute("d", n > 0 ? open(SIG.slice(0, n + 1).map(([x, y]) => P(x, y, 4.4))) : "");
    sig.setAttribute("class", signed ? "nf sil" : "nf hi");
    sigLine.setAttribute("class", n > 0 ? "nf lo" : "nf dash");
    offer.sil.classList.toggle("hi", signed);
    const k = cards.slice().sort((a, b) => a.key - b.key), o = k.map((c) => c.k).join();
    if (o !== order) { order = o; k.forEach((c) => layer.appendChild(c.el)); }
    read.textContent = signed ? "signed" : w > 0 ? "signing" : q > 0.48 ? "final document" : inter ? inter + " in review" : "3 steps";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { hop = clamp(v, 10, 32); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "hiring-pipeline-scroll", means: "Cards that move through stage trays as you scroll; one goes on to a final sheet, which is signed and lights.", rules: [1, 3, 5, 8], scroll: true, range: [12, 20, 30], mount });
})();
(function(){
const { Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp, spring, stepS, mk, place, put, register, disposer, solid } = HL;
const VX0 = -14, VX1 = 44, VY0 = -46, VY = 6, VZ = 56, DX = 15, DZ = 27, DR = 16, N = 4;
const LX0 = -2, LX1 = 36, LY0 = 30, LY1 = 56, SZ = 26;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let arc = value;
  const C = Cam(45, 0.5, 2.95);
  fit(C, [[VX0, VY0, 0], [VX1, VY0, 0], [VX0, LY1, 0], [LX1, LY1, 0], [VX0, VY0, VZ], [VX1, VY, VZ], [DX - DR, VY + 2 * DR, DZ + DR]], 177, 152);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  mk("path", { d: seg(P(VX0 - 10, VY0, 0), P(VX0 - 22, VY0, 0)) + seg(P(VX1, VY0 - 10, 0), P(VX1, VY0 - 20, 0)) + seg(P(LX0 - 10, LY1, 0), P(LX1 + 12, LY1, 0)) + seg(P(VX1 + 12, VY, 0), P(VX1 + 12, LY1 - 8, 0)), class: "nf dash" }, g);
  const vault = solid(g);
  box(vault, VX0, VY0, VX1, VY, 0, VZ, 7, 2.2);
  const circle = (r, y = VY, n = 24) => { const o = []; for (let k = 0; k < n; k++) { const a = rad(k * 360 / n); o.push(P(DX + r * Math.cos(a), y, DZ + r * Math.sin(a))); } return o; };
  mk("path", { d: poly(circle(DR + 0.5)), class: "nf lo" }, g);
  mk("path", { d: seg(P(VX1, VY0 + 12, 10), P(VX1, VY0 + 12, VZ - 10)), class: "nf lo" }, g);
  const door = mk("path", { class: "sil" }, g), spokes = mk("path", { class: "nf lo" }, g);
  const behind = mk("g", {}, g);
  const lap = mk("g", {}, g), base = solid(lap), scr = solid(lap), pane = mk("path", { class: "nf lo" }, lap);
  box(base, LX0, LY0, LX1, LY1, 0, 3, 3, 1.2);
  box(scr, LX0 + 1, LY0 - 3, LX1 - 1, LY0, 3, SZ, 2, 0.8);
  pane.setAttribute("d", poly(rrect(LX0 + 5, 6, LX1 - 5, SZ - 3, 1.5, 3).map((s) => P(s.u, LY0, s.v))));
  const ahead = mk("g", {}, g);
  const files = []; for (let i = 0; i < N; i++) { const el = mk("g", {}, ahead); files.push({ el, s: solid(el), v: mk("path", { class: "nf lo" }, el) }); }
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function swing(th) {
    const pts = [];
    for (let k = 0; k < 28; k++) { const a = rad(k * 360 / 28), d = DR + DR * Math.cos(a); pts.push(P(DX - DR + d * Math.cos(th), VY + 0.5 + d * Math.sin(th), DZ + DR * Math.sin(a))); }
    const at = (u, v) => { const d = DR + u; return P(DX - DR + d * Math.cos(th), VY + 0.5 + d * Math.sin(th), DZ + v); };
    door.setAttribute("d", poly(pts));
    spokes.setAttribute("d", [0, 120, 240].map((a) => seg(at(0, 0), at(9 * Math.cos(rad(a)), 9 * Math.sin(rad(a))))).join("") + seg(at(11, 0), at(14, 0)));
  }
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const shut = ss(0.44, 0.54, q) - ss(0.62, 0.7, q), th = rad(105) * (1 - shut);
    swing(th);
    let fly = -1, home = 0;
    files.forEach((f, i) => {
      const k = N - 1 - i, s1 = 0.04 + k * 0.09, u1 = ss(s1, s1 + 0.14, q), s2 = 0.7 + (N - 1 - k) * 0.055, u2 = ss(s2, s2 + 0.1, q);
      const inside = u1 >= 1 && u2 <= 0, u = u2 > 0 ? 1 - u2 : u1;
      f.el.style.display = inside ? "none" : "";
      if (inside) return;
      const hz = 3 + i * 1.6, x = lerp(17, DX, u), y = lerp(43, VY - 4, u), z = lerp(hz, DZ - 4, u) + arc * Math.sin(Math.PI * u);
      (y > LY0 - 3 ? ahead : behind).appendChild(f.el);
      box(f.s, x - 8, y - 10, x + 8, y + 10, z, z + 1.2, 1.6, 0.6);
      f.v.setAttribute("d", seg(P(x - 4, y - 5, z + 1.2), P(x + 4, y - 5, z + 1.2)) + seg(P(x - 4, y, z + 1.2), P(x + 2, y, z + 1.2)));
      if (u > 0 && u < 1) fly = i;
      if (u2 >= 1) home++;
    });
    const top = q < 0.04 ? N - 1 : -1, done = home === N && q > 0.88;
    files.forEach((f, i) => f.s.sil.classList.toggle("hi", i === fly || i === top));
    door.setAttribute("class", shut > 0.96 && fly < 0 ? "hi" : "sil");
    scr.sil.classList.toggle("hi", done);
    read.textContent = done ? "filed" : q > 0.62 ? "returning" : shut > 0.96 ? "vault locked" : fly >= 0 ? "storing" : "4 files";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister); bag.add(scroll((p) => { sp.t = p; L.wake(); })); bag.add(() => svg.replaceChildren());
  return { set: (v) => { arc = clamp(v, 22, 40); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "backup-restore-scroll", means: "Files that leave a laptop into a vault as you scroll; its round door swings shut, opens again, and the files return to the laptop.", rules: [1, 3, 5, 8], scroll: true, range: [22, 30, 40], mount });
})();
