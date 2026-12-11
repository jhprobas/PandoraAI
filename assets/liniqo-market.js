/* Liniqo Live scroll figures for the Marketplace strategy groups (licensed to the site owner via the Liniqo MCP; for their products and clients): Retirement battery, Business startup-growth, Real estate smart-home, Limits and timing launch-countdown, State and sales tax map-pins, Family and giving box-unbox. Sources unchanged. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, lerp,
  spring, stepS, mk, put, register, disposer, solid,
} = HL;
const BW = 27, BL = 62, BH = 36, ZP = -6, PX = 40, PY0 = -76, PY1 = 86, N = 5, SL = 20, SG = 4.5, SW = 19, BY = 74;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const sy = (k) => -BL + 4 + SL + k * (SL + SG);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let fall = value;
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[-PX, PY0, ZP], [PX, PY1, ZP], [PX, PY0, ZP], [-PX, PY1, ZP], [0, 0, BH + 34]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 20;
  for (const t of [-PX, PX]) fl.push(seg(P(t, PY0 - X, ZP), P(t, PY1 + X, ZP)));
  for (const t of [PY0, PY1]) fl.push(seg(P(-PX - X, t, ZP), P(PX + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [pr, pi] = rings(-PX, PY0, PX, PY1, 9, 2);
  put(solid(g), prism(P, front, pr, pi, ZP, 0));
  const [br, bi] = rings(-BW, -BL, BW, BL, 9, 2.2);
  const body = solid(g);
  put(body, prism(P, front, br, bi, 0, BH));
  const [tr, ti] = rings(-12, BL - 2, 12, BL + 8, 3, 1);
  const term = solid(g);
  put(term, prism(P, front, tr, ti, 9, BH - 9));
  const marks = [seg(P(BW, BL - 24, BH / 2), P(BW, BL - 12, BH / 2)), seg(P(BW, BL - 18, BH / 2 - 6), P(BW, BL - 18, BH / 2 + 6)), seg(P(BW, -BL + 12, BH / 2), P(BW, -BL + 24, BH / 2))];
  mk("path", { d: marks.join(""), class: "nf lo" }, g);
  const slots = [];
  for (let k = 0; k < N; k++) slots.push(poly(ringAt(P, rrect(-SW, sy(k) - SL, SW, sy(k), 3, 3), BH)));
  mk("path", { d: slots.join(""), class: "nf lo" }, g);
  const BOLT = [[4, 12], [-6, -1.5], [0, -1.5], [-4, -12], [6, 1.5], [0, 1.5]];
  const bolt = mk("path", { class: "sil" }, g);
  const ring = mk("path", { class: "nf lo" }, g);
  const cells = [];
  for (let k = 0; k < N; k++) {
    const [cr, ci] = rings(-SW + 1.5, sy(k) - SL + 1.5, SW - 1.5, sy(k) - 1.5, 2.4, 1);
    const el = solid(g), bar = mk("path", { class: "nf lo" }, el.g);
    cells[k] = { k, cr, ci, el, bar };
  }
  term.g.parentNode.appendChild(term.g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let seated = 0;
    for (const c of cells) {
      const t = c.k === 0 ? 1 : clamp((q - (0.2 + 0.14 * (c.k - 1))) / 0.13, 0, 1);
      const zc = BH - 5 + fall * (1 - t * t);
      const z0 = Math.max(zc, BH), z1 = zc + 9;
      c.el.g.style.opacity = t > 0 ? 1 : 0;
      put(c.el, prism(P, front, c.cr, c.ci, z0, z1));
      const ym = sy(c.k) - SL / 2;
      c.bar.setAttribute("d", seg(P(-SW + 6, ym, z1), P(SW - 6, ym, z1)));
      const in_ = t >= 1;
      if (in_) seated++;
      c.el.sil.classList.toggle("hi", in_);
      c.bar.setAttribute("class", in_ ? "nf hi" : "nf lo");
    }
    const full = ss(0.78, 0.9, q), sc = lerp(1.05, 1.3, full);
    bolt.setAttribute("d", poly(BOLT.map(([y, z]) => P(BW, -y * sc, BH / 2 + z * sc))));
    bolt.setAttribute("class", full > 0.5 ? "hi" : "sil");
    const rp = [];
    for (let a = 0; a < 360; a += 10) rp.push(P(BW, Math.cos(a * Math.PI / 180) * (14 + 5 * full), BH / 2 + Math.sin(a * Math.PI / 180) * (14 + 1 * full)));
    ring.setAttribute("d", poly(rp));
    ring.setAttribute("class", full > 0.5 ? "nf hi" : "nf lo");
    body.sil.classList.toggle("hi", full > 0.5);
    read.textContent = full > 0.5 ? "charged" : "charge " + seated * 20 + "%";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { fall = clamp(v, 50, 130); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "battery-scroll", means: "A large battery whose cells drop into their slots one by one and light as you scroll, until it is full and its bolt lights up.", rules: [1, 3, 5, 8], scroll: true, range: [60, 100, 130], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const R = 52, ZP = -5, W = 20, GH = 20, FH = 12, MAXF = 6, CZ = 108;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let nf = value;
  const C = Cam(45, 0.5, 1.99);
  fit(C, [[-R, -R, ZP], [R, R, ZP], [R, -R, ZP], [-R, R, ZP], [0, 0, GH + MAXF * FH + 18], [33, -33, CZ + 4], [-6, -33, CZ + 4]], 200, 158);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [-R, 0, R]) fl.push(seg(P(t, -R - X, ZP), P(t, R + X, ZP)), seg(P(-R - X, t, ZP), P(R + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), -52, -48, -26, -26, 0, 14, 3, 1.2);
  mk("path", { d: seg(P(-26, -44, 10), P(-26, -30, 10)), class: "nf lo" }, g);
  box(solid(g), 28, -38, 38, -28, 0, 3, 1.5, 0.6);
  box(solid(g), 30, -36, 36, -30, 3, CZ, 1.2, 0.5);
  const lat = [];
  for (let z = 8; z < CZ - 6; z += 8) lat.push(seg(P(36, -36, z), P(36, -30, z + 8)));
  mk("path", { d: lat.join(""), class: "nf lo" }, g);
  box(solid(g), -6, -35, 50, -31, CZ, CZ + 4, 1.2, 0.5);
  box(solid(g), 42, -37, 50, -29, CZ - 6, CZ, 1.2, 0.5);
  mk("path", { d: seg(P(4, -33, CZ), P(4, -33, CZ - 30)), class: "nf lo" }, g);
  box(solid(g), 2, -35, 6, -31, CZ - 34, CZ - 30, 1, 0.4);
  const ground = solid(g), gWin = mk("path", { class: "nf lo" }, g);
  box(ground, -W, -W, W, W, 0, GH, 3, 1.2);
  const door = [P(-5, W, 0), P(5, W, 0), P(5, W, 12), P(-5, W, 12)];
  gWin.setAttribute("d", poly(door) + seg(P(W, -12, 10), P(W, -2, 10)) + seg(P(W, 3, 10), P(W, 13, 10)));
  const floors = [];
  for (let k = 0; k < MAXF; k++) { const el = mk("g", {}, g); floors.push({ el, s: solid(el), w: mk("path", { class: "nf lo" }, el) }); }
  const roof = solid(g), mast = solid(g), lamp = mk("circle", { r: 2.4, class: "dot off" }, g);
  box(solid(g), -16, 38, -12, 42, 0, 10, 1.2, 0.5);
  const tc = P(-14, 40, 18);
  mk("ellipse", { cx: tc[0], cy: tc[1], rx: 9 * C.S, ry: 9 * C.S, class: "sil" }, g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const n = Math.round(nf) - 1;
    let z = GH, grow = -1, built = 0;
    floors.forEach((f, k) => {
      const t = k < n ? ss(0.08 + k * (0.76 / n), 0.08 + (k + 1) * (0.76 / n) - 0.02, q) : 0;
      const h = t * FH;
      f.el.style.display = h > 0.4 ? "" : "none";
      if (h > 0.4) {
        box(f.s, -W, -W, W, W, z, z + h, 3, 1.2);
        const zm = z + h * 0.58, ok = h > FH * 0.5;
        f.w.setAttribute("d", ok ? [-11, -3, 5].map((y) => seg(P(W, y, zm), P(W, y + 6, zm))).join("") + [-11, -3, 5].map((x) => seg(P(x, W, zm), P(x + 6, W, zm))).join("") : "");
      }
      if (t > 0 && t < 1) grow = k;
      if (t >= 1) built++;
      f.s.sil.classList.toggle("hi", t > 0 && t < 1);
      z += h;
    });
    const top = built === n && q > 0.86;
    box(roof, -W - 1, -W - 1, W + 1, W + 1, z, z + 2.5, 3.5, 1.2);
    box(mast, -1.2, -1.2, 1.2, 1.2, z + 3, z + 14, 0.8, 0.4);
    place(lamp, P(0, 0, z + 15.5));
    roof.sil.classList.toggle("hi", grow < 0 && (built === 0 || top));
    lamp.setAttribute("class", top ? "dot" : "dot off");
    read.textContent = top ? "tower" : (1 + built) + (1 + built === 1 ? " floor" : " floors");
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { nf = clamp(Math.round(v), 4, MAXF + 1); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "startup-growth-scroll", means: "A tiny one-storey building that grows floor by floor into a tower as you scroll, until the light on its mast comes on.", rules: [1, 3, 5, 8], scroll: true, range: [4, 6, 7], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, hull, poly, seg, lerp, fillet,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const W = 50, D = 40, H = 36, T = 3.5, LOW = 9, MID = 15;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x, y, n = 10) => rrect(x - r, y - r, x + r, y + r, r, n);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let run = value;
  const C = Cam(45, 0.5, 2.5);
  fit(C, [[-W, -D, 0], [W, D, 0], [W, -D, 0], [-W, D, 0], [-W, -D, H], [W, -D, H], [-W, D, H]], 200, 151);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 1.2, b = 0.5) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const dot = (x, y, z) => { const d = mk("circle", { r: 2.1, class: "dot off" }, g); place(d, P(x, y, z)); return d; };
  const fl = [], X = 12;
  for (const t of [-D - 8, D + 8]) fl.push(seg(P(-W - X, t, 0), P(W + X, t, 0)));
  for (const t of [-W - 8, W + 8]) fl.push(seg(P(t, -D - X, 0), P(t, D + X, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const floor = solid(g);
  box(floor, -W, -D, W, D, -3, 0, 3, 1.2);
  box(solid(g), -W, -D, W, -D + T, 0, H);
  box(solid(g), -W, -D, -W + T, D, 0, H);
  mk("path", { d: poly(fillet([P(-W + 22, -D + T, 14), P(-W + 40, -D + T, 14), P(-W + 40, -D + T, 28), P(-W + 22, -D + T, 28)], [1.5, 1.5, 1.5, 1.5])) + seg(P(-W + 31, -D + T, 14), P(-W + 31, -D + T, 28)), class: "nf lo" }, g);
  const ax = -26, ay = -20;
  put(solid(g), prism(P, front, disc(5, ax, ay), disc(4, ax, ay), 0, 2));
  put(solid(g), prism(P, front, disc(1, ax, ay, 4), disc(0.6, ax, ay, 4), 2, 22));
  const shade = mk("path", { d: poly(hull(ringAt(P, disc(8, ax, ay, 12), 20).concat(ringAt(P, disc(4.5, ax, ay, 10), 29)))), class: "sil" }, g);
  const dA = dot(ax, ay, 29);
  box(solid(g), -1.75, -D + T, 1.75, -2, 0, MID);
  box(solid(g), -W + T, -1.75, -2, 1.75, 0, MID);
  const bx = 24, by = -24;
  box(solid(g), bx - 12, by - 6, bx + 12, by + 2, 0, 8, 2, 0.8);
  const tv = solid(g);
  box(tv, bx - 13, by - 5, bx + 13, by - 3, 8, 26, 1.4, 0.6);
  const scr = mk("path", { d: poly(fillet([P(bx - 11, by - 3, 10), P(bx + 11, by - 3, 10), P(bx + 11, by - 3, 24), P(bx - 11, by - 3, 24)], [1.2, 1.2, 1.2, 1.2])), class: "nf lo" }, g);
  const dB = dot(bx + 9, by + 2, 4);
  const cx = -24, cy = 20, spk = solid(g);
  put(spk, prism(P, front, disc(6.5, cx, cy, 12), disc(5.3, cx, cy, 12), 0, 20));
  mk("path", { d: poly(ringAt(P, disc(3.4, cx, cy, 8), 20)), class: "nf lo" }, g);
  const dC = dot(cx, cy, 20);
  box(solid(g), 2, -1.75, W - T, 1.75, 0, MID);
  box(solid(g), -1.75, 2, 1.75, D - T, 0, MID);
  const vac = solid(g), vl = mk("path", { class: "nf lo" }, g), dD = mk("circle", { r: 2.1, class: "dot off" }, g);
  box(solid(g), -W, D - T, W, D, 0, LOW);
  box(solid(g), W - T, -D, W, D - T, 0, LOW);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const on = [0.06, 0.26, 0.46, 0.66].map((s) => ss(s, s + 0.12, q));
    const busy = on.findIndex((t) => t > 0 && t < 1), n = on.filter((t) => t >= 1).length;
    const go = ss(0.7, 0.92, q), vx = lerp(14, 14 + run, go), vy = lerp(14, 24, go) + 4 * Math.sin(Math.PI * go);
    put(vac, prism(P, front, disc(8, vx, vy, 12), disc(6.6, vx, vy, 12), 0, 4));
    vl.setAttribute("d", seg(P(vx - 3, vy + 5, 4), P(vx + 4, vy - 4, 4)));
    place(dD, P(vx + 2, vy + 2, 4));
    const done = n === 4 && q > 0.9;
    shade.setAttribute("class", busy === 0 || q < 0.06 ? "hi" : "sil");
    tv.sil.classList.toggle("hi", busy === 1);
    scr.setAttribute("class", on[1] >= 1 ? "nf sil" : "nf lo");
    spk.sil.classList.toggle("hi", busy === 2);
    vac.sil.classList.toggle("hi", busy === 3 || (go > 0 && go < 1));
    [dA, dB, dC, dD].forEach((d, k) => d.setAttribute("class", on[k] >= 1 ? "dot m" : "dot off"));
    floor.sil.classList.toggle("hi", done);
    read.textContent = done ? "all on" : busy >= 0 ? ["lamp", "tv", "speaker", "vacuum"][busy] : n ? n + "/4 on" : "off";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { run = clamp(v, 6, 22); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "smart-home-scroll", means: "A cut-away house whose devices switch on room by room as you scroll: lamp, TV, speaker, then a robot vacuum sets off.", rules: [1, 3, 5, 8], scroll: true, range: [8, 14, 20], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, hull, poly, open, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const BX = 42, DR = 25, DZ = 4, BW = 15, BH = 30, MAXL = 64, TZ = 96;
const BLK = [[33, -22, 34, 3], [34, 0, 25, 2], [33, 22, 16, 1]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, n = 12) => rrect(-r, -r, r, r, r, n);
const rot = (ring, cx, cy, a) => ring.map((q) => {
  const c = Math.cos(a), s = Math.sin(a), u = q.u - cx, v = q.v - cy;
  return { u: cx + u * c - v * s, v: cy + u * s + v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c };
});
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let climb = value;
  const C = Cam(45, 0.5, 2.27);
  fit(C, [[-BX, -BX, -6], [BX, BX, -6], [BX, -BX, -6], [-BX, BX, -6], [-BW, -BW, DZ + 6 + MAXL + BH + 2], [BW, BW, DZ - 14], [-38, -4, TZ]], 200, 153);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [-BX, 0, BX]) fl.push(seg(P(t, -BX - X, -6), P(t, BX + X, -6)), seg(P(-BX - X, t, -6), P(BX + X, t, -6)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), -BX, -BX, BX, BX, -6, 0, 10, 2);
  put(solid(g), prism(P, front, disc(DR, 14), disc(DR - 2, 14), 0, DZ));
  mk("path", { d: poly(ringAt(P, disc(15, 10), DZ)) + BLK.map(([x, y]) => poly(rrect(x - 5, y - 5, x + 5, y + 5, 2, 3).map((q) => P(q.u, q.v, 0)))).join(""), class: "nf dash" }, g);
  box(solid(g), -40, -5, -31, 4, 0, TZ, 1.6, 0.8);
  const lat = [];
  for (let z = 8; z < TZ - 8; z += 9) lat.push(seg(P(-31, -5, z), P(-31, 4, z + 9)), seg(P(-31, 4, z), P(-31, -5, z + 9)));
  mk("path", { d: lat.join(""), class: "nf lo" }, g);
  const arm = solid(g);
  const armRing = rrect(-31, -2, -BW + 1, 2, 1.5, 3), armIn = rrect(-30.2, -1.2, -BW + 0.2, 1.2, 0.8, 3);
  const flame = mk("path", { class: "hi" }, g), core = mk("path", { class: "nf hi" }, g);
  const ring = solid(g), prod = solid(g), lid = mk("path", { class: "nf lo" }, g), mark = mk("circle", { r: 2.4, class: "dot off" }, g);
  const blocks = BLK.map(([x, y, h, n]) => { const el = mk("g", {}, g); return { x, y, h, n, el, s: solid(el), dots: [0, 1, 2].slice(0, n).map(() => mk("circle", { r: 1.6, class: "dot m" }, el)) }; });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let gone = 0, sinking = -1;
    blocks.forEach((b, k) => {
      const t = ss(0.06 + k * 0.13, 0.16 + k * 0.13, q), h = b.h * (1 - t);
      b.el.style.display = h > 0.6 ? "" : "none";
      if (t >= 1) gone++;
      if (t > 0 && t < 1) sinking = k;
      if (h > 0.6) {
        box(b.s, b.x - 5, b.y - 5, b.x + 5, b.y + 5, 0, h, 2, 0.8);
        b.dots.forEach((d, i) => place(d, P(b.x - (b.n - 1) * 1.8 + i * 3.6, b.y + (b.n - 1) * 1.8 - i * 3.6, h)));
      }
      b.s.sil.classList.toggle("hi", k === sinking || (sinking < 0 && k === gone && q < 0.06));
    });
    const sw = rad(84) * ss(0.42, 0.52, q);
    put(arm, prism(P, front, rot(armRing, -35.5, 0, -sw), rot(armIn, -35.5, 0, -sw), DZ + 4 + BH * 0.6, DZ + 7 + BH * 0.6));
    const fire = ss(0.5, 0.58, q), lift = climb * Math.pow(ss(0.56, 0.92, q), 1.6);
    const z0 = DZ + lift, zr = z0 + 4;
    const F = fire * (9 + 8 * ss(0.56, 0.8, q));
    flame.setAttribute("d", F > 0.5 ? poly(hull(ringAt(P, disc(11, 8), z0).concat([P(0, 0, z0 - F)]))) : "");
    core.setAttribute("d", F > 0.5 ? poly(hull(ringAt(P, disc(5, 8), z0).concat([P(0, 0, z0 - F * 0.55)]))) : "");
    put(ring, prism(P, front, disc(17, 12), disc(14.6, 12), z0, zr));
    box(prod, -BW, -BW, BW, BW, zr, zr + BH, 4, 1.6);
    lid.setAttribute("d", seg(P(BW, -BW + 3, zr + BH - 6), P(BW, BW - 3, zr + BH - 6)) + seg(P(-BW + 3, BW, zr + BH - 6), P(BW - 3, BW, zr + BH - 6)));
    place(mark, P(BW, 0, zr + 10));
    const lit = fire > 0.5;
    ring.sil.classList.toggle("hi", lit);
    mark.setAttribute("class", lit ? "dot" : "dot off");
    read.textContent = lift > 2 ? "lift off" : lit ? "ignition" : sinking >= 0 ? "t-" + blocks[sinking].n : gone === 3 ? "zero" : "ready";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { climb = clamp(v, 36, MAXL); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "launch-countdown-scroll", means: "A product box on a launch pad: as you scroll, three countdown blocks sink away tall to short, its thruster ring lights and the box lifts off.", rules: [1, 3, 5, 8], scroll: true, range: [40, 52, 64], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, open, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const MX = 60, MY = 46, ZP = -6;
const PINS = [[-42, -12], [8, -16], [40, 20], [-26, 30]];
const BLD = [[-52, -40, -40, -30, 6], [-30, -40, -20, -30, 4], [26, -40, 40, -34, 5], [44, -40, 54, -30, 7], [-52, 18, -40, 30, 5], [24, 34, 34, 42, 4], [44, 34, 54, 42, 6], [-52, 34, -40, 42, 3], [22, -18, 32, -6, 4], [-30, -14, -22, -2, 6]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const bounce = (t) => {
  if (t < 0.62) { const u = t / 0.62; return u * u; }
  const u = (t - 0.62) / 0.38; return 1 - 0.16 * Math.sin(Math.PI * u) * (1 - u * 0.3);
};
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let size = value;
  const C = Cam(45, 0.5, 1.92);
  fit(C, [[-MX, -MY, ZP], [MX, MY, ZP], [MX, -MY, ZP], [-MX, MY, ZP], [-42, -12, 42], [8, -16, 42]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 18;
  for (const t of [-MX, MX]) fl.push(seg(P(t, -MY - X, ZP), P(t, MY + X, ZP)));
  for (const t of [-MY, MY]) fl.push(seg(P(-MX - X, t, ZP), P(MX + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [pr, pi] = rings(-MX, -MY, MX, MY, 8, 2);
  put(solid(g), prism(P, front, pr, pi, ZP, 0));
  const rd = [], ctr = [];
  for (const y of [4, 14]) rd.push(seg(P(-MX + 3, y, 0), P(MX - 3, y, 0)));
  for (const x of [-14, -4]) rd.push(seg(P(x, -MY + 3, 0), P(x, 4, 0)), seg(P(x, 14, 0), P(x, MY - 3, 0)));
  ctr.push(seg(P(-MX + 6, 9, 0), P(MX - 6, 9, 0)), seg(P(-9, -MY + 6, 0), P(-9, MY - 6, 0)));
  mk("path", { d: rd.join(""), class: "nf lo" }, g);
  mk("path", { d: ctr.join(""), class: "nf dash" }, g);
  const riv = [];
  for (let x = -MX + 3; x <= 18; x += 3) riv.push(P(x, -8 + 5 * Math.sin(x / 12), 0));
  const riv2 = riv.map((q) => [q[0] - 4, q[1] - 2]);
  mk("path", { d: open(riv) + open(riv2), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(4, 22, 18, 42, 5, 4), 0)), class: "nf dash" }, g);
  const things = BLD.map(([x0, y0, x1, y1, h]) => ({ k: x1 + y1, f: () => { const [r, i] = rings(x0, y0, x1, y1, 1.4, 0.8); put(solid(g), prism(P, front, r, i, 0, h)); } }));
  for (const [x, y] of [[8, 27], [14, 34], [8, 38]]) things.push({ k: x + y, f: () => { const r = rrect(x - 2.6, y - 2.6, x + 2.6, y + 2.6, 2.6, 4); put(solid(g), prism(P, front, r, null, 0, 5)); } });
  things.sort((a, b) => a.k - b.k).forEach((t) => t.f());
  const route = mk("path", { class: "nf hi dash" }, g);
  const shadows = PINS.map(() => mk("ellipse", { class: "dot off" }, g));
  const order = PINS.map((p, i) => i).sort((a, b) => PINS[a][0] + PINS[a][1] - (PINS[b][0] + PINS[b][1]));
  const pins = [];
  for (const i of order) pins[i] = { body: mk("path", { class: "sil" }, g), eye: mk("ellipse", { class: "nf sil" }, g) };
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const R = size, H = size * 2.7;
    let landed = 0, newest = 0;
    const land = [];
    PINS.forEach(([x, y], i) => {
      const t = i === 0 ? 1 : clamp((q - (0.18 + 0.17 * (i - 1))) / 0.15, 0, 1);
      const z = 150 * (1 - bounce(t));
      land.push(t);
      if (t >= 1) { landed++; newest = i; }
      const pn = pins[i], vis = t > 0;
      pn.body.style.display = pn.eye.style.display = shadows[i].style.display = vis ? "" : "none";
      if (!vis) return;
      const c = P(x, y, z + H), tip = P(x, y, z), r = R * C.S, pts = [];
      for (let a = 0; a < 360; a += 12) pts.push([c[0] + r * Math.cos(a * Math.PI / 180), c[1] + r * Math.sin(a * Math.PI / 180)]);
      const tx = tip[0], ty = tip[1], d = Math.hypot(c[0] - tx, c[1] - ty), ang = Math.asin(Math.min(1, r / d));
      const base = Math.atan2(c[1] - ty, c[0] - tx) + Math.PI, a0 = base + Math.PI / 2 - ang, a1 = base + 3 * Math.PI / 2 + ang;
      const outline = [[tx, ty]];
      for (let k = 0; k <= 24; k++) { const a = lerp(a0, a1, k / 24) + Math.PI; outline.push([c[0] - r * Math.cos(a), c[1] - r * Math.sin(a)]); }
      pn.body.setAttribute("d", poly(outline));
      pn.eye.setAttribute("cx", c[0].toFixed(2)); pn.eye.setAttribute("cy", c[1].toFixed(2));
      pn.eye.setAttribute("rx", (r * 0.42).toFixed(2)); pn.eye.setAttribute("ry", (r * 0.42).toFixed(2));
      const g0 = P(x, y, 0), sh = 0.35 + 0.65 * clamp(1 - z / 150, 0, 1);
      shadows[i].setAttribute("cx", g0[0].toFixed(2)); shadows[i].setAttribute("cy", g0[1].toFixed(2));
      shadows[i].setAttribute("rx", (R * 0.8 * sh * C.S).toFixed(2)); shadows[i].setAttribute("ry", (R * 0.4 * sh * C.S).toFixed(2));
    });
    PINS.forEach((p, i) => {
      const on = i === newest;
      pins[i].body.setAttribute("class", on ? "hi" : "sil");
      pins[i].eye.setAttribute("class", on ? "nf hi" : "nf sil");
    });
    const pts = [P(PINS[0][0], PINS[0][1], 0)];
    for (let i = 1; i < PINS.length; i++) {
      const f = ss(0.15, 1, land[i]);
      if (f <= 0) break;
      const a = PINS[i - 1], b = PINS[i];
      pts.push(P(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 0));
    }
    route.setAttribute("d", open(pts));
    read.textContent = landed === PINS.length ? "route set" : landed + " pinned";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { size = clamp(v, 6, 11); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "map-pins-scroll", means: "A city map where pins drop from above onto places one after another as you scroll, bouncing as they land, while a dashed route draws itself between them.", rules: [1, 3, 5, 8], scroll: true, range: [7, 9, 11], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const B = 66, H = 46, M = 12, PS = 30, PX = (B - PS) / 2, OPEN = 128;
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let up = value;
  const C = Cam(45, 0.5, 1.52);
  const hf = B / 2, ex = -hf * Math.cos(rad(OPEN)), ez = hf * Math.sin(rad(OPEN));
  fit(C, [[-M, -M, -4], [B + M, B + M, -4], [B + M, -M, -4], [-M, B + M, -4], [-ex, -ex, H + ez], [B / 2, B / 2, H + 50 + PS]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 22;
  for (const t of [-M, B / 2, B + M]) fl.push(seg(P(t, -M - X, -4), P(t, B + M + X, -4)));
  for (const t of [-M, B / 2, B + M]) fl.push(seg(P(-M - X, t, -4), P(B + M + X, t, -4)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [mr, mi] = rings(-M, -M, B + M, B + M, 6, 1.6);
  put(solid(g), prism(P, front, mr, mi, -4, 0));
  const body = solid(g);
  put(body, prism(P, front, rrect(0, 0, B, B, 0.8, 1), null, 0, H));
  const mouth = mk("path", { class: "lo" }, g);
  const inside = mk("path", { class: "nf lo" }, g);
  const flap = (side, a, inset) => {
    const c = Math.cos(rad(a)), s = Math.sin(rad(a)), h = side < 2 ? hf - 0.4 : hf - 3;
    const lo = inset, hi = B - inset;
    if (side === 0) return [P(lo, 0, H), P(hi, 0, H), P(hi, h * c, H + h * s), P(lo, h * c, H + h * s)];
    if (side === 1) return [P(lo, B, H), P(hi, B, H), P(hi, B - h * c, H + h * s), P(lo, B - h * c, H + h * s)];
    if (side === 2) return [P(0, lo, H), P(0, hi, H), P(h * c, hi, H + h * s), P(h * c, lo, H + h * s)];
    return [P(B, lo, H), P(B, hi, H), P(B - h * c, hi, H + h * s), P(B - h * c, lo, H + h * s)];
  };
  const farShort = mk("path", { class: "" }, g), farLong = mk("path", { class: "" }, g);
  const dev = solid(g);
  const screen = mk("path", { class: "nf lo" }, g), crown = mk("path", { class: "nf lo" }, g);
  const led = mk("circle", { r: 1.7, class: "dot off" }, g);
  const [dr, di] = rings(PX, PX, PX + PS, PX + PS, 5, 1.4);
  mk("path", { d: poly([P(0, B, 0), P(B, B, 0), P(B, 0, 0), P(B, 0, H), P(B, B, H), P(0, B, H)]), class: "sil" }, g);
  mk("path", { d: seg(P(B, B, 0.6), P(B, B, H)), class: "nf lo" }, g);
  const label = mk("path", { class: "nf lo" }, g);
  label.setAttribute("d", poly([P(10, B, 12), P(30, B, 12), P(30, B, 26), P(10, B, 26)]) + seg(P(13, B, 17), P(27, B, 17)) + seg(P(13, B, 21), P(22, B, 21)));
  const nearShort = mk("path", { class: "" }, g), nearLong = mk("path", { class: "" }, g);
  const tape = mk("path", { class: "nf" }, g);
  const rays = mk("path", { class: "nf hi" }, g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const aL = OPEN * ss(0.14, 0.36, q), aS = OPEN * ss(0.3, 0.48, q), rise = ss(0.46, 0.82, q);
    const isOpen = aL > 1;
    mouth.setAttribute("d", isOpen ? poly(ringAt(P, rrect(0.8, 0.8, B - 0.8, B - 0.8, 0.4, 1), H)) : "");
    inside.setAttribute("d", isOpen ? seg(P(0.8, 0.8, H), P(0.8, 0.8, 4)) + seg(P(0.8, 0.8, 4), P(B, 0.8, 4)) + seg(P(0.8, 0.8, 4), P(0.8, B, 4)) : "");
    const showS = aL > 70;
    farShort.setAttribute("d", showS ? poly(flap(2, aS, 2)) : "");
    nearShort.setAttribute("d", showS ? poly(flap(3, aS, 2)) : "");
    farLong.setAttribute("d", poly(flap(0, aL, 0.4)));
    nearLong.setAttribute("d", poly(flap(1, aL, 0.4)));
    tape.setAttribute("d", isOpen ? "" : seg(P(0, B / 2, H), P(B, B / 2, H)) + seg(P(B, B / 2, H), P(B, B / 2, H - 14)));
    const z0 = (H - PS - 3) + (up + 3 + 3) * rise, z1 = z0 + PS;
    const vis = aL > 92 ? "" : "none";
    for (const el of [dev.g, screen, crown, led]) el.style.display = vis;
    put(dev, prism(P, front, dr, di, z0, z1));
    const F = (x, z) => P(x, PX + PS, z);
    screen.setAttribute("d", poly([F(PX + 5, z0 + 7), F(PX + PS - 5, z0 + 7), F(PX + PS - 5, z1 - 6), F(PX + 5, z1 - 6)]));
    crown.setAttribute("d", poly(ringAt(P, rrect(B / 2 - 7, B / 2 - 7, B / 2 + 7, B / 2 + 7, 7, 6), z1)));
    place(led, P(B / 2, B / 2, z1));
    const on = rise > 0.55;
    dev.sil.classList.toggle("hi", on);
    screen.setAttribute("class", on ? "nf hi" : "nf lo");
    crown.setAttribute("class", on ? "nf" : "nf lo");
    led.setAttribute("class", on ? "dot" : "dot off");
    const r = ss(0.78, 0.92, q);
    rays.setAttribute("d", r > 0.02 ? [0, 1, 2, 3, 4].map((i) => {
      const a = rad(-150 + i * 30), cx = B / 2, cy = B / 2, zc = z1 + 14;
      const p0 = P(cx, cy, zc), d = [Math.cos(a), Math.sin(a)];
      return seg([p0[0] + d[0] * 26, p0[1] + d[1] * 26], [p0[0] + d[0] * (26 + 9 * r), p0[1] + d[1] * (26 + 9 * r)]);
    }).join("") : "");
    const txt = !isOpen ? "sealed" : rise < 0.05 ? "opening" : rise < 0.98 ? "rising" : "unboxed";
    if (txt !== said) { said = txt; read.textContent = txt; }
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { up = clamp(v, 16, 50); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "box-unbox-scroll", means: "A taped shipping box whose flaps swing open as you scroll, and a small device rises out of it and lights.", rules: [1, 3, 5, 8], scroll: true, range: [24, 38, 50], mount });
})();

(function(){
/* Liniqo "Solar charge" (solar-charge-scroll), source unchanged: for the solar offering on the Marketplace. */
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, hull, poly, open, seg, rad, lerp, fillet,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const X0 = -86, X1 = 62, Y0 = -60, Y1 = 74, ZP = -5, PXc = -52, PANELS = [-36, -5, 26], PZ = 13;
const HX0 = 4, HX1 = 54, HY0 = -50, HY1 = -16, HZ = 28, BX0 = 18, BX1 = 38, BZ0 = 4, BZ1 = 36;
const SUN = [46, -64, 78]; /* sun lowered a little for the Marketplace (framing kept from the original 96) */
const ROUTE = [[-34, -36], [-34, 0], [28, 0], [28, -10]];
const ROUTE2 = [[-34, 0], [-34, 58], [-56, 58]]; /* added for the Marketplace: a feeder line to a power station */
const ST = { x0: -82, y0: 46, x1: -56, y1: 72 };
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let tilt = value;
  const C = Cam(45, 0.5, 2.04);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [SUN[0], SUN[1], 96 + 14], [PXc - 16, -50, PZ + 14]], 196, 163);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const sc = P(...SUN), halo = [];
  for (let a = 0; a < 360; a += 10) halo.push([sc[0] + 18 * C.S * Math.cos(rad(a)), sc[1] + 18 * C.S * Math.sin(rad(a))]);
  mk("path", { d: poly(halo), class: "nf dash" }, g);
  const sun = mk("ellipse", { cx: sc[0], cy: sc[1], rx: 11 * C.S, ry: 11 * C.S, class: "hi" }, g);
  box(solid(g), HX0, HY0, HX1, HY1, 0, HZ, 2.5, 1);
  const eave = rrect(HX0 - 2, HY0 - 3, HX1 + 2, HY1 + 3, 2, 3), ym = (HY0 + HY1) / 2, ridge = [P(HX0, ym, HZ + 16), P(HX1, ym, HZ + 16)];
  mk("path", { d: poly(hull(ringAt(P, eave, HZ).concat(ridge))), class: "sil" }, g);
  mk("path", { d: seg(...ridge) + open([P(HX1 + 2, HY1 + 3, HZ), ridge[1], P(HX1 + 2, HY0 - 3, HZ)]), class: "nf lo" }, g);
  mk("path", { d: poly(fillet([P(HX1, -44, 9), P(HX1, -32, 9), P(HX1, -32, 19), P(HX1, -44, 19)], [2, 2, 2, 2])), class: "nf lo" }, g);
  const bat = solid(g);
  box(bat, BX0, HY1, BX1, HY1 + 6, BZ0, BZ1, 2.4, 1);
  const FY = HY1 + 6, lv = [0, 1, 2, 3].map((k) => mk("path", { d: poly(fillet([P(BX0 + 4, FY, 8 + k * 6.5), P(BX1 - 4, FY, 8 + k * 6.5), P(BX1 - 4, FY, 12.5 + k * 6.5), P(BX0 + 4, FY, 12.5 + k * 6.5)], [1, 1, 1, 1])), class: "nf lo" }, g));
  const cap = mk("circle", { r: 2.2, class: "dot off" }, g);
  place(cap, P((BX0 + BX1) / 2, HY1 + 3, BZ1));
  const cable = mk("path", { d: open(ROUTE.map(([x, y]) => P(x, y, 0))) + PANELS.map((y) => seg(P(PXc, y, 0), P(-34, y, 0))).join(""), class: "nf lo" }, g);
  const pulses = [0, 1, 2].map(() => mk("circle", { r: 2.2, class: "dot" }, g));
  const lens = [];
  for (let k = 1; k < ROUTE.length; k++) lens.push(Math.hypot(ROUTE[k][0] - ROUTE[k - 1][0], ROUTE[k][1] - ROUTE[k - 1][1]));
  const total = lens.reduce((a, b) => a + b, 0);
  const along = (d) => { let k = 0; while (k < lens.length - 1 && d > lens[k]) { d -= lens[k]; k++; } const a = ROUTE[k], b = ROUTE[k + 1], t = clamp(d / lens[k], 0, 1); return P(lerp(a[0], b[0], t), lerp(a[1], b[1], t), 0); };
  // the power station: a slab, a transformer with cooling fins, and a pylon carrying the line out
  box(solid(g), ST.x0, ST.y0, ST.x1, ST.y1, 0, 2.5, 2, 0.8);
  const tr = solid(g);
  box(tr, -79, 50, -67, 68, 2.5, 19, 1.8, 0.8);
  mk("path", { d: [53, 56.5, 60, 63.5].map((y) => seg(P(-67, y, 6), P(-67, y, 15))).join("") + seg(P(-77, 68, 12), P(-69, 68, 12)), class: "nf lo" }, g);
  const stDot = mk("circle", { r: 2.2, class: "dot off" }, g);
  place(stDot, P(-73, 59, 19));
  box(solid(g), -62, 57.5, -59, 60.5, 2.5, 44, 0.8, 0.4);
  box(solid(g), -62, 50, -59, 68, 38, 40, 0.8, 0.4);
  box(solid(g), -62, 53, -59, 65, 30, 31.5, 0.6, 0.3);
  const wires = mk("path", { d: seg(P(-60.5, 51, 38), P(-67, 52, 17)) + seg(P(-60.5, 67, 38), P(-60.5, 80, 26)), class: "nf lo" }, g);
  const cable2 = mk("path", { d: open(ROUTE2.map(([x, y]) => P(x, y, 0))), class: "nf lo" }, g);
  const pulses2 = [0, 1].map(() => mk("circle", { r: 2.2, class: "dot" }, g));
  const lens2 = [];
  for (let k = 1; k < ROUTE2.length; k++) lens2.push(Math.hypot(ROUTE2[k][0] - ROUTE2[k - 1][0], ROUTE2[k][1] - ROUTE2[k - 1][1]));
  const total2 = lens2.reduce((a, b) => a + b, 0);
  const along2 = (d) => { let k = 0; while (k < lens2.length - 1 && d > lens2[k]) { d -= lens2[k]; k++; } const a = ROUTE2[k], b = ROUTE2[k + 1], t = clamp(d / lens2[k], 0, 1); return P(lerp(a[0], b[0], t), lerp(a[1], b[1], t), 0); };
  const panels = PANELS.map((y) => {
    box(solid(g), PXc - 1.6, y - 1.6, PXc + 1.6, y + 1.6, 0, PZ, 0.8, 0.4);
    return { y, s: solid(g), cells: mk("path", { class: "nf lo" }, g) };
  });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let moving = -1;
    panels.forEach((p, k) => {
      const t = ss(0.06 + k * 0.08, 0.2 + k * 0.08, q), th = rad(tilt * t), c = Math.cos(th), s = Math.sin(th);
      if (t > 0 && t < 1) moving = k;
      const W = (u, v, dz = 0) => P(PXc + u * c - dz * s, p.y + v, PZ - u * s + dz * c);
      const top = rrect(-14, -14, 14, 14, 2.6, 3).map((q) => W(q.u, q.v, 1.6)), bot = rrect(-14, -14, 14, 14, 2.6, 3).map((q) => W(q.u, q.v, 0));
      const inner = rrect(-12.6, -12.6, 12.6, 12.6, 1.6, 3).map((q) => W(q.u, q.v, 1.6));
      put(p.s, { sil: poly(hull(top.concat(bot))), crease: poly(inner) });
      p.cells.setAttribute("d", [-4, 4].map((u) => seg(W(u, -11.6, 1.6), W(u, 11.6, 1.6))).join("") + [-6, 0, 6].map((v) => seg(W(-10.6, v, 1.6), W(10.6, v, 1.6))).join(""));
      p.s.sil.classList.toggle("hi", t > 0 && t < 1);
    });
    const flow = ss(0.36, 0.86, q), flowing = flow > 0 && flow < 1;
    pulses.forEach((d, k) => {
      d.style.display = flowing ? "" : "none";
      if (flowing) place(d, along(((q * 9 + k / 3) % 1) * total));
    });
    cable.setAttribute("class", flowing ? "nf sil" : "nf lo");
    const level = flow * 4;
    lv.forEach((el, k) => el.setAttribute("class", level >= k + 1 ? "nf sil" : level > k ? "nf hi" : "nf lo"));
    const full = flow >= 1 && q > 0.88;
    bat.sil.classList.toggle("hi", full);
    cap.setAttribute("class", full ? "dot" : "dot off");
    const feed = ss(0.5, 0.92, q), feeding = feed > 0 && feed < 1;
    pulses2.forEach((d, k) => { d.style.display = feeding ? "" : "none"; if (feeding) place(d, along2(((q * 7 + k / 2) % 1) * total2)); });
    cable2.setAttribute("class", feeding ? "nf sil" : "nf lo");
    const live = feed >= 1 && q > 0.9;
    tr.sil.classList.toggle("hi", live);
    stDot.setAttribute("class", live ? "dot" : "dot off");
    wires.setAttribute("class", live ? "nf hi" : "nf lo");
    const sunLit = moving < 0 && !flowing && !full;
    sun.setAttribute("class", sunLit ? "hi" : "sil");
    read.textContent = full ? "charged" : flowing ? "charging " + Math.round(flow * 100) + "%" : moving >= 0 ? "tilting" : q > 0.2 ? "facing sun" : "idle";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { tilt = clamp(v, 20, 45); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "solar-charge-scroll", means: "Three solar panels that tilt up to face the sun as you scroll, then energy pulses down a cable into a home battery whose level bars fill until it lights.", rules: [1, 3, 5, 8], scroll: true, range: [22, 32, 42], mount });
})();

(function(){
/* Liniqo "Agent memory shelf" (agent-memory-shelf), source unchanged: strategy cards on a shelf for the Marketplace hero. */
const {
  Cam, clamp, facing, fillet, fit, prism, proj, rad, rings, poly, seg,
  tdone, tset, tval, tween, disposer, mk, place, pointer, put, register, solid,
} = HL;
const floor = (P, xs, ys, z, e = 18) => {
  const x0 = Math.min(...xs) - e, x1 = Math.max(...xs) + e, y0 = Math.min(...ys) - e, y1 = Math.max(...ys) + e;
  return xs.map((x) => seg(P(x, y0, z), P(x, y1, z))).concat(ys.map((y) => seg(P(x0, y, z), P(x1, y, z)))).join("");
};
const N = 6, W = 60, H = 48, G = 15, TK = 1.6, CUT = 13;
const REST = -12, BACK = -26, FWD = 16, MAXL = 26;
const X0 = -7, X1 = W + 7, Y0 = -12, Y1 = (N - 1) * G + 10, BH = 66, LIP = 7, HOME = 3;
const RLIFT = [0, 0, 0, 9, 0, 0];
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;
  const C = Cam(45, 0.5, 1.66);
  fit(C, [[X0, Y0, -6], [X1, Y1, -6], [X1, Y0, -6], [X0, Y1, -6], [X0, Y0, BH], [X1, Y0, BH], [X1, Y1, H + MAXL]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  mk("path", { d: floor(P, [X0, W / 2, X1], [Y0, Y1], -6, 14), class: "nf dash" }, g);
  const [pr, pi] = rings(X0, Y0, X1, Y1, 4, 1.4);
  put(solid(g), prism(P, front, pr, pi, -6, 0));
  const [br, bi] = rings(X0, Y0, X1, Y0 + 5, 2.4, 1);
  put(solid(g), prism(P, front, br, bi, 0, BH));
  for (const x of [8, W - 8]) place(mk("circle", { r: 1.3, class: "dot off" }, g), P(x, Y0 + 5, BH - 9));
  const shape = fillet([[0, 0], [W, 0], [W, H - CUT], [W - CUT, H], [0, H]], [2.5, 2.5, 1.5, 1.5, 2.5]);
  const cards = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g);
    const back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const pins = mk("path", { class: "nf lo" }, grp);
    const dots = [...Array(i + 1)].map(() => mk("circle", { r: 1.1, class: "dot off" }, grp));
    cards.push({ i, back, face, pins, dots, a: tween(REST), z: tween(RLIFT[i]), drawn: "" });
  }
  const [lr, li] = rings(X0, Y1 - 4, X1, Y1, 2, 0.9);
  put(solid(g), prism(P, front, lr, li, 0, LIP));
  function draw(cd, th, z) {
    const key = th.toFixed(3) + "," + z.toFixed(3);
    if (key === cd.drawn) return;
    cd.drawn = key;
    const yb = cd.i * G + 2, s = Math.sin(rad(th)), c = Math.cos(rad(th));
    const w = (u, v) => P(u, yb + v * s, v * c + z);
    const wb = (u, v) => P(u, yb + v * s - TK * c, v * c + TK * s + z);
    cd.back.setAttribute("d", poly(shape.map((p) => wb(p[0], p[1]))));
    cd.face.setAttribute("d", poly(shape.map((p) => w(p[0], p[1]))));
    cd.pins.setAttribute("d", [8, 14, 20, 26, 32, 38].map((u) => seg(w(u, H - 3), w(u, H - 9))).join(""));
    cd.dots.forEach((el, k) => place(el, w(8 + k * 4.2, 9)));
  }
  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const cd of cards) { draw(cd, tval(cd.a, now), tval(cd.z, now)); if (!tdone(cd.a, now) || !tdone(cd.z, now)) moving = true; }
    return moving;
  });
  bag.add(B.unregister);
  const top = (i) => P(W / 2, i * G + 2 + H * Math.sin(rad(REST)), H * Math.cos(rad(REST)));
  const c0 = top(0), c1 = top(1), d = [c1[0] - c0[0], c1[1] - c0[1]];
  const px0 = P(0, 0, 0), px1 = P(1, 0, 0), ex = [px1[0] - px0[0], px1[1] - px0[1]];
  const HALF = W / 2 + 6, det = d[0] * ex[1] - d[1] * ex[0];
  function hit([x, y]) {
    const qx = x - c0[0], qy = y - c0[1];
    const s = (qx * ex[1] - qy * ex[0]) / det, r = (d[0] * qy - d[1] * qx) / det;
    if (Math.abs(r) > HALF || s < -0.6 || s > N + 1.5) return -1;
    return clamp(Math.round(s), 0, N - 1);
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : HOME;
    act = a;
    for (const cd of cards) {
      const delay = Math.abs(cd.i - from) * 40;
      const th = a < 0 ? REST : cd.i < a ? BACK : cd.i > a ? FWD : 0;
      tset(cd.a, th, now, delay); tset(cd.z, a < 0 ? RLIFT[cd.i] : a === cd.i ? lift : 0, now, delay);
      const lit = cd.i === (a < 0 ? HOME : a);
      cd.face.classList.toggle("hi", lit);
      cd.dots.forEach((el) => el.setAttribute("class", lit ? "dot" : "dot off"));
    }
    read.textContent = a < 0 ? "rest" : "strategy " + (a + 1);
    B.wake();
  }
  setActive(-1);
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = clamp(v, 0, MAXL); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}
hairline({ name: "agent-memory-shelf", means: "Memory cards on a shelf: the card under the pointer lifts out upright, and the others lean back to let it go.", rules: [1, 2, 5, 8], range: [10, 18, 26], tour: [[200, 143], [146, 170], [252, 116], null], mount });
})();
