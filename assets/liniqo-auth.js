/* Liniqo Live figures for Sign in, Sign up and Create account (licensed to the site owner via the Liniqo MCP; for their
   products and clients). Sources as given, plus one hook each so the page can drive them:
   the figure's element gets an "lq-go" event (detail = what to show).
   sso-door-badges  : detail = badge index (-1 rest). Sign in rows send the Client / Advisor badge to the reader.
   signup-to-value-scroll : detail = 0..1 progress. Plays once on load; the three steps under the hero drive it.
   signup-form-block : detail = part index (-1 rest). The field being typed in lifts.
   newsletter-mailbox : detail = 1 opens it (the "check your inbox" state). Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, seg, unproj, rad, lerp,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;
const floor = (P, xs, ys, z, e = 18) => {
  const x0 = Math.min(...xs) - e, x1 = Math.max(...xs) + e, y0 = Math.min(...ys) - e, y1 = Math.max(...ys) + e;
  return xs.map((x) => seg(P(x, y0, z), P(x, y1, z))).concat(ys.map((y) => seg(P(x0, y, z), P(x1, y, z)))).join("");
};
const WW = 140, WD = 8, WH = 68, LY0 = 34, LY1 = 72, LZ = 9, N = 4, BW = 18, BH = 26, TK = 1;
const RX = 84, RZ = 36, BX = [55, 78, 101, 124], REST = [0, 0, 0.16, 0], HOME = 2, DX = 9, DW = 36, DH = 56, OPEN = 32;
const CARD = rrect(-BW / 2, -BH / 2, BW / 2, BH / 2, 2.5, 3);
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let tip = value, ext = -1;
  const C = Cam(45, 0.5, 1.75);
  fit(C, [[-4, -4, 0], [WW + 4, LY1 + 6, 0], [WW + 4, -4, 0], [-4, LY1 + 6, 0], [0, 0, WH], [WW, 0, WH], [DX, WD + DW, DH]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  mk("path", { d: floor(P, [-4, WW / 2, WW + 4], [-4, LY1 + 6], 0, 14), class: "nf dash" }, g);
  put(solid(g), prism(P, front, ...rings(-4, -4, WW + 4, LY1 + 6, 6, 1.8), -4, 0));
  put(solid(g), prism(P, front, ...rings(0, 0, WW, WD, 3, 1.2), 0, WH));
  const F = (x, z, y = WD) => P(x, y, z);
  const rr = (x0, z0, x1, z1, r, y) => poly(rrect(x0, z0, x1, z1, r, 3).map((q) => F(q.u, q.v, y)));
  mk("path", { d: rr(DX - 3, 0, DX + DW + 3, DH + 3, 3, WD), class: "nf" }, g);
  mk("path", { d: rr(DX, 0, DX + DW, DH, 2, WD), class: "nf lo" }, g);
  const leaf = { back: mk("path", { class: "lo" }, g), face: mk("path", { class: "nf" }, g), marks: mk("path", { class: "nf lo" }, g), tw: tween(0), drawn: NaN };
  function drawLeaf(f) {
    if (f === leaf.drawn) return;
    leaf.drawn = f;
    const a = rad(OPEN * f), c = Math.cos(a), sn = Math.sin(a);
    const Wl = (u, z, o) => P(DX + u * c - o * sn, WD + u * sn + o * c, z);
    const pl = (u0, z0, u1, z1, r, o) => poly(rrect(u0, z0, u1, z1, r, 3).map((q) => Wl(q.u, q.v, o)));
    leaf.back.setAttribute("d", pl(0.5, 0, DW - 0.5, DH - 0.5, 2, 0));
    leaf.face.setAttribute("d", pl(0.5, 0, DW - 0.5, DH - 0.5, 2, 1.6));
    leaf.marks.setAttribute("d", pl(5, 31, DW - 5, DH - 5, 2, 1.6) + pl(5, 6, DW - 5, 25, 2, 1.6) + pl(DW - 6, 27, DW - 3, 30, 1.2, 2.6));
  }
  put(solid(g), prism(P, front, ...rings(RX - 10, WD, RX + 10, WD + 5, 2.5, 1), RZ - 15, RZ + 15));
  mk("path", { d: seg(F(RX - 5, RZ - 8, WD + 5), F(RX + 5, RZ - 8, WD + 5)), class: "nf lo" }, g);
  const led = mk("circle", { r: 1.5, class: "dot off" }, g);
  place(led, F(RX, RZ + 10, WD + 5));
  put(solid(g), prism(P, front, ...rings(40, LY0, WW - 2, LY1, 4, 1.4), 0, LZ));
  const cards = mk("g", {}, g);
  const badges = BX.map((x, k) => {
    const grp = mk("g", {}, cards), back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp), marks = mk("path", { class: "nf lo" }, grp);
    return { k, x, y: (LY0 + LY1) / 2, grp, back, face, marks, tw: tween(REST[k]), drawn: NaN, depth: 0 };
  });
  function draw(b, f) {
    if (f === b.drawn) return;
    b.drawn = f;
    const t = clamp((f - 0.3) / 0.7, 0, 1), th = rad(90 * clamp(f / 0.6, 0, 1));
    const cx = lerp(b.x, RX, t), cy = lerp(b.y, WD + 7, t), cz = lerp(LZ + 1 + 30 * Math.min(f, 0.3), RZ, t);
    const c = Math.cos(th), s = Math.sin(th);
    const W = (u, v, o) => P(cx + u, cy - v * c + o * s, cz + v * s + o * c);
    b.depth = cx + cy;
    b.back.setAttribute("d", poly(CARD.map((q) => W(q.u, q.v, -TK))));
    b.face.setAttribute("d", poly(CARD.map((q) => W(q.u, q.v, TK))));
    b.marks.setAttribute("d", poly(rrect(-3.5, BH / 2 - 5.5, 3.5, BH / 2 - 3.5, 1, 2).map((q) => W(q.u, q.v, TK))) + poly(rrect(-6, -1, 6, 8, 2, 3).map((q) => W(q.u, q.v, TK))) + seg(W(-6, -6, TK), W(6, -6, TK)) + seg(W(-6, -9, TK), W(3, -9, TK)));
  }
  let order = "";
  const L = register(stage, (_dt, now) => {
    let m = false, home = false;
    drawLeaf(tval(leaf.tw, now)); if (!tdone(leaf.tw, now)) m = true;
    for (const b of badges) { const f = tval(b.tw, now); draw(b, f); if (f > 0.97) home = true; if (!tdone(b.tw, now)) m = true; }
    const o = badges.slice().sort((p, q) => p.depth - q.depth), key = o.map((b) => b.k).join();
    if (key !== order) { order = key; for (const b of o) cards.append(b.grp); }
    led.setAttribute("class", home ? "dot m" : "dot off");
    return m;
  });
  bag.add(L.unregister);
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, LZ);
    if (y < LY0 - 30 || y > LY1 + 12 || x < BX[0] - 14 || x > BX[N - 1] + 14) return -1;
    let best = -1, bd = Infinity;
    for (const b of badges) { const d = Math.abs(b.x - x); if (d < bd) { bd = d; best = b.k; } }
    return best;
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    act = a;
    const now = performance.now(), from = a >= 0 ? a : HOME;
    for (const b of badges) {
      const d = Math.abs(b.k - from);
      tset(b.tw, a < 0 ? REST[b.k] : b.k === a ? 1 : d === 1 ? tip : 0, now, d * 50);
      b.face.classList.toggle("hi", b.k === (a < 0 ? HOME : a));
    }
    tset(leaf.tw, a < 0 ? 0 : 1, now, 120);
    read.textContent = a < 0 ? "rest" : "badge " + (a + 1);
    L.wake();
  }
  setActive(-1);
  // Pandora: the page's Client / Advisor rows send their badge (lq-go), the pointer still works on the figure itself
  const go = (e) => { ext = +e.detail; setActive(ext); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(ext) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { tip = clamp(v, 0, 0.3); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}
hairline({ name: "sso-door-badges", means: "A door with a badge reader and badges on a ledge: the badge under the pointer goes to the reader and the door swings ajar.", rules: [1, 2, 4, 6], range: [0.05, 0.12, 0.25], tour: [[201, 211], [172, 196], [260, 241], null], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, poly, open, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const X0 = -78, X1 = 70, Y0 = -42, Y1 = 40, ZP = -5, CX0 = -68, CX1 = -20, CY = -28, CZ = 66;
const BX0 = -10, BX1 = 68, BY0 = -26, BY1 = 34, LX = 0, LY = 25;
const BARS = [[12, 0.45], [29, 0.7], [46, 0.55], [62, 1]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let tall = value;
  const C = Cam(45, 0.5, 2.24);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [CX0, CY, CZ], [62, 0, 50]], 200, 158);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), CX0 - 6, CY - 10, CX1 + 6, CY + 8, 0, 4, 3, 1.2);
  const card = solid(g);
  box(card, CX0, CY - 3, CX1, CY + 1, 4, CZ, 3, 0.8);
  const FY = CY + 1, mid = (CX0 + CX1) / 2;
  const av = [];
  for (let a = 0; a < 360; a += 15) av.push(P(mid + 7 * Math.cos(rad(a)), FY, 52 + 7 * Math.sin(rad(a))));
  mk("path", { d: poly(av) + seg(P(mid - 10, FY, 40), P(mid + 10, FY, 40)), class: "nf lo" }, g);
  const ROW = [30, 21, 12];
  ROW.forEach((z) => mk("path", { d: seg(P(CX0 + 14, FY, z), P(CX1 - 6, FY, z)), class: "nf lo" }, g));
  const fills = ROW.map(() => mk("path", { class: "nf hi" }, g));
  const dots = ROW.map((z) => { const d = mk("circle", { r: 2.4, class: "dot off" }, g); place(d, P(CX0 + 7, FY, z)); return d; });
  const trail = [[CX1 + 6, CY + 8], [CX1 + 6, LY], [LX - 8, LY]];
  mk("path", { d: open(trail.map(([x, y]) => P(x, y, 0))), class: "nf dash" }, g);
  const key = mk("circle", { r: 2.4, class: "dot" }, g);
  const board = solid(g);
  box(board, BX0, BY0, BX1, BY1, 0, 5, 5, 1.6);
  mk("path", { d: BARS.map(([x]) => poly([P(x - 5, -11, 5), P(x + 5, -11, 5), P(x + 5, -1, 5), P(x - 5, -1, 5)])).join("") + seg(P(BX0 + 6, 14, 5), P(BX1 - 6, 14, 5)) + seg(P(BX0 + 18, 22, 5), P(BX0 + 46, 22, 5)), class: "nf dash" }, g);
  const bars = BARS.map(() => solid(g));
  const lock = solid(g), shackle = mk("path", { class: "sil" }, g);
  // Pandora: a slower spring, so each step plays out when the page drives it
  const sp = spring(0, { k: 16, c: 8, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let filled = 0;
    ROW.forEach((z, k) => {
      const f = ss(0.06 + k * 0.13, 0.17 + k * 0.13, q);
      fills[k].setAttribute("d", f > 0.02 ? seg(P(CX0 + 14, FY, z), P(lerp(CX0 + 14, CX1 - 6, f), FY, z)) : "");
      fills[k].setAttribute("class", f >= 1 ? "nf sil" : "nf hi");
      if (f >= 1) filled++;
      dots[k].setAttribute("class", f >= 1 ? "dot m" : (f > 0 || (q < 0.06 && k === 0)) ? "dot" : "dot off");
    });
    const ready = filled === 3;
    const run = ss(0.46, 0.6, q), open_ = ss(0.6, 0.68, q), rise = ss(0.66, 0.9, q);
    const tl = [Math.abs(trail[1][1] - trail[0][1]), Math.abs(trail[2][0] - trail[1][0])], d = run * (tl[0] + tl[1]);
    key.style.display = run > 0 && run < 1 ? "" : "none";
    place(key, d < tl[0] ? P(trail[0][0], trail[0][1] + d, 0) : P(trail[1][0] + (d - tl[0]), LY, 0));
    card.sil.classList.toggle("hi", ready && run < 1 && open_ < 0.5 && !(run > 0));
    box(lock, LX - 6, LY - 4, LX + 6, LY + 4, 5, 15, 2.4, 1);
    const lz = 15 + 7 * open_, u = [];
    for (let a = 180; a >= 0; a -= 15) { const c = Math.cos(rad(a)) * 4.2; u.push(P(LX + c, LY, lz + 5 + Math.sin(rad(a)) * 4.2)); }
    u.unshift(P(LX - 4.2, LY, 13));
    u.push(P(LX + 4.2, LY, lz + 1 - 3 * (1 - open_)));
    shackle.setAttribute("d", open(u));
    shackle.setAttribute("class", run > 0 && open_ < 1 ? "nf hi" : "nf sil");
    lock.g.after(shackle);
    let up = 0;
    BARS.forEach(([x, f], k) => {
      const t = ss(k * 0.18, k * 0.18 + 0.46, rise), h = 5 + Math.max(0.01, t * tall * f);
      bars[k].g.style.display = t > 0.01 ? "" : "none";
      box(bars[k], x - 5, -11, x + 5, -1, 5, h, 2, 0.8);
      if (t >= 1) up++;
    });
    const done = up === BARS.length;
    board.sil.classList.toggle("hi", done);
    read.textContent = done ? "dashboard" : open_ > 0.5 ? "unlocking" : ready ? "account ready" : "step " + Math.min(3, filled + 1) + "/3";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  // Pandora: driven by the page (lq-go = 0..1) instead of the scroll position, so it plays in the hero
  const go = (e) => { sp.t = clamp(+e.detail, 0, 1); L.wake(); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  L.wake();
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { tall = clamp(v, 24, 46); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "signup-to-value-scroll", means: "An account card whose three steps fill, then a key runs to a padlock, it springs open and a dashboard's bars rise and light.", rules: [1, 3, 5, 8], range: [26, 36, 46], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, unproj,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;
const PW = 112, PH = 140, PZ = 6;
const PARTS = [
  [10, 30, 102, 48, 2.2, 0, 34],
  [10, 56, 102, 74, 2.2, 0, 52],
  [10, 82, 102, 100, 2.2, 0, 22],
  [48, 112, 102, 130, 7, 3, 0],
];
const NAMES = ["name", "email", "pass", "send"], HOME = 3;
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value, ext = -1;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[0, 0, -PZ], [PW, PH, -PZ], [PW, 0, -PZ], [0, PH, -PZ], [PW / 2, PH / 2, 28]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 20;
  for (const t of [0, 10, 102, PW]) fl.push(seg(P(t, -X, -PZ), P(t, PH + X, -PZ)));
  for (const t of [0, 52, 106, PH]) fl.push(seg(P(-X, t, -PZ), P(PW + X, t, -PZ)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [sr, si] = rings(0, 0, PW, PH, 9, 2);
  put(solid(g), prism(P, front, sr, si, -PZ, 0));
  mk("path", { d: seg(P(10, 12, 0), P(64, 12, 0)) + seg(P(10, 19, 0), P(44, 19, 0)), class: "nf lo" }, g);
  const [cr, ci] = rings(12, 115, 24, 127, 3, 1);
  put(solid(g), prism(P, front, cr, ci, 0, 2));
  place(mk("circle", { r: 1.4, class: "dot m" }, g), P(18, 121, 2));
  mk("path", { d: seg(P(28, 119, 0), P(42, 119, 0)) + seg(P(28, 123, 0), P(38, 123, 0)), class: "nf lo" }, g);
  const items = PARTS.map(([x0, y0, x1, y1, th, rz, typed], k) => {
    mk("path", { d: poly(ringAt(P, rrect(x0, y0, x1, y1, 4, 4), 0)), class: "nf dash" }, g);
    const [ring, inner] = rings(x0, y0, x1, y1, typed ? 4 : 6, 1.2);
    const grp = mk("g", {}, g), el = solid(grp), text = mk("path", { class: "nf lo" }, grp), caret = mk("path", { class: "nf" }, grp);
    return { k, x0, y0, x1, y1, th, rz, typed, ring, inner, el, text, caret, tw: tween(rz, 380), drawn: NaN };
  });
  function draw(it, z) {
    if (z === it.drawn) return;
    it.drawn = z;
    const top = z + it.th, ym = (it.y0 + it.y1) / 2;
    put(it.el, prism(P, front, it.ring, it.inner, z, top));
    if (it.typed) {
      it.text.setAttribute("d", seg(P(it.x0 + 7, ym, top), P(it.x0 + 7 + it.typed, ym, top)));
      it.caret.setAttribute("d", it.cur ? seg(P(it.x0 + 10 + it.typed, ym - 4, top), P(it.x0 + 10 + it.typed, ym + 4, top)) : "");
    } else it.text.setAttribute("d", seg(P(it.x0 + 16, ym, top), P(it.x1 - 16, ym, top)));
  }
  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const it of items) { draw(it, tval(it.tw, now)); if (!tdone(it.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, 2);
    if (x < 4 || x > PW - 4) return -1;
    return items.findIndex((it) => y > it.y0 - 4 && y < it.y1 + 4 && x > it.x0 - 4);
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : HOME;
    act = a;
    items.forEach((it) => {
      const d = Math.abs(it.k - from), on = a < 0 ? it.k === HOME : it.k === a;
      tset(it.tw, a < 0 ? it.rz : it.k === a ? it.rz + lift : d === 1 ? it.rz + lift * 0.25 : it.rz, now, d * 30);
      it.el.sil.classList.toggle("hi", on);
      if (it.cur !== (it.k === a)) { it.cur = it.k === a; it.drawn = NaN; }
    });
    read.textContent = a < 0 ? "rest" : NAMES[a];
    L.wake();
  }
  setActive(-1);
  // Pandora: the form on the page lifts the matching part (lq-go = field index, -1 rest)
  const go = (e) => { ext = +e.detail; setActive(ext); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(ext) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = clamp(v, 0, 24); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}
hairline({ name: "signup-form-block", means: "A signup form: the field or button under the pointer lifts off the slab, and its neighbours rise after it.", rules: [1, 2, 4, 5], range: [6, 12, 20], tour: [[240, 120], [200, 150], [160, 190], null], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, hull, poly, prism, proj, rings, rrect, ringAt, seg, rad, unproj, spring, stepS,
  mk, put, pointer, register, disposer, solid,
} = HL;
const XL = 32, HW = 15, WALL = 15, ZB = 50, FLAG0 = 0.35;
const fall = (u) => (u <= 0.3 ? 1 : u <= 1 ? 1 - ((u - 0.3) / 0.7) * 0.92 : 0.08);
const PROFILE = (() => {
  const pts = [[-HW, 0], [HW, 0], [HW, WALL]];
  for (let i = 1; i < 12; i++) { const t = (i / 12) * Math.PI; pts.push([HW * Math.cos(t), WALL + HW * Math.sin(t)]); }
  pts.push([-HW, WALL]);
  return pts;
})();
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let open = value, over = null, ext = 0;
  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-XL - 6, -22, 0], [XL + 34, 22, 0], [-XL, -HW, ZB + WALL + HW], [XL + WALL + HW, HW, ZB], [-16, HW + 4, ZB + WALL + 30]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 18;
  for (const t of [-XL, 0, XL]) fl.push(seg(P(t, -HW - X, 0), P(t, HW + X, 0)));
  for (const t of [-HW, 0, HW]) fl.push(seg(P(-XL - X, t, 0), P(XL + X + 10, t, 0)));
  fl.push(poly(ringAt(P, rrect(XL, -HW, XL + WALL + HW, HW, 3, 3), 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  let [r, i] = rings(-12, -12, 12, 12, 5, 1.4);
  put(solid(g), prism(P, front, r, i, 0, 3));
  [r, i] = rings(-3.5, -3.5, 3.5, 3.5, 1.6, 0.6);
  put(solid(g), prism(P, front, r, i, 3, ZB));
  const end = (x) => PROFILE.map(([y, h]) => P(x, y, ZB + h));
  mk("path", { d: poly(hull(end(-XL).concat(end(XL)))), class: "sil" }, g);
  mk("path", { d: seg(P(-XL + 1, HW, ZB + WALL), P(XL - 1, HW, ZB + WALL)), class: "nf lo" }, g);
  const IN = PROFILE.map(([y, h]) => [y * 0.88, 1.6 + h * 0.9]);
  mk("path", { d: poly(IN.map(([y, h]) => P(XL, y, ZB + h))), class: "lo" }, g);
  const letter = mk("path", { class: "" }, g), door = mk("path", { class: "" }, g), panel = mk("path", { class: "nf lo" }, g);
  const flag = mk("path", { class: "sil" }, g);
  const lerpFlag = (t) => 8 + (90 - 8) * clamp(FLAG0 + (1 - FLAG0) * t, 0, 1);
  const sp = spring(0, { eps: 0.004 });
  let drawn = NaN;
  function draw(t) {
    if (t === drawn) return;
    drawn = t;
    const phi = rad(open * t), s = Math.sin(phi), c = Math.cos(phi);
    const dp = ([y, h]) => P(XL + h * s, y, ZB + h * c);
    const lx = XL - 1 + 14 * t, lz = ZB + 3, lx0 = XL - 1;
    const sheet = (z) => poly([P(lx0, -9, z), P(lx, -9, z), P(lx, 9, z), P(lx0, 9, z)]);
    letter.setAttribute("d", t < 0.02 ? "" : sheet(lz) + sheet(lz + 1.4));
    door.setAttribute("d", poly(PROFILE.map(dp)));
    panel.setAttribute("d", poly(PROFILE.map(([y, h]) => dp([y * 0.7, 3 + h * 0.72]))) + seg(dp([-3, WALL + 6]), dp([3, WALL + 6])));
    const fa = rad(lerpFlag(t)), ux = -Math.cos(fa), uz = Math.sin(fa), y = HW + 1.2, px = -6, pz = ZB + 8;
    const at = (a, b) => P(px + ux * a - uz * b, y, pz + uz * a + ux * b);
    flag.setAttribute("d", poly([at(-2, -1.5), at(20, -1.5), at(20, -5), at(30, -5), at(30, 4), at(20, 4), at(20, 1.5), at(-2, 1.5)]));
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(clamp(sp.x, 0, 1)); return m; });
  bag.add(L.unregister);
  flag.classList.add("hi");
  function retarget() {
    sp.t = over === null ? ext : Math.max(ext, fall(Math.hypot(over[0] - XL - 4, over[1]) / 64));
    read.textContent = over === null ? "rest" : "open " + Math.round(open * sp.t);
    L.wake();
  }
  // Pandora: "check your inbox" opens it (lq-go = 1)
  const go = (e) => { ext = clamp(+e.detail, 0, 1); retarget(); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  bag.add(pointer(stage, {
    move: (p) => { const q = unproj(C, p[0], p[1], ZB + WALL); over = Math.abs(q[1]) < 80 && q[0] > -90 && q[0] < 120 ? q : null; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { open = clamp(v, 0, 100); drawn = NaN; retarget(); }, destroy: bag.dispose };
}
hairline({ name: "newsletter-mailbox", means: "A mailbox on a post: as the pointer nears its door, the door drops open, a letter slides out and the flag goes up.", rules: [1, 3, 5, 8], range: [50, 75, 100], tour: [[150, 200], [250, 230], [290, 260], null], mount });
})();
