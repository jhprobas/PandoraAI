/* Liniqo Live figures for the Pricing page (licensed to the site owner via the Liniqo MCP; for their products and clients):
   hero gift-box, included invoice-paid-scroll. Sources unchanged. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const X0 = -70, X1 = 56, Y0 = -38, Y1 = 34, ZP = -5, HW = 18, HL_ = 26, AX = -40, AY = -2, TX = 28, TY = -2;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x, y, n = 10) => rrect(x - r, y - r, x + r, y + r, r, n);

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hang = value;
  const C = Cam(45, 0.5, 2.57);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [TX + 7, TY + 12, 8 + 52 + 20], [AX, AY, 40]], 200, 160);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);

  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), AX - 26, AY - 32, AX + 26, AY + 32, 0, 3, 5, 1.6);
  const tray = solid(g);
  box(tray, TX - 24, TY - 30, TX + 24, TY + 30, 0, 7, 5, 2.2);
  mk("path", { d: seg(P(TX + 24, TY - 10, 4), P(TX + 24, TY + 10, 4)), class: "nf lo" }, g);

  const inv = mk("g", {}, g), sheet = solid(inv), rule = mk("path", { class: "nf lo" }, inv), area = mk("path", { class: "nf dash" }, inv), seal = mk("path", { class: "nf hi" }, inv);
  const stamp = mk("g", {}, g), head = solid(stamp), neck = solid(stamp), knob = solid(stamp);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const move = ss(0.08, 0.42, q), down = ss(0.5, 0.64, q), up = ss(0.7, 0.82, q), paid = q > 0.68 && up > 0.4;
    const x = lerp(AX, TX, move), y = lerp(AY, TY, move), z = lerp(3, 7, move) + 30 * Math.sin(Math.PI * move);
    box(sheet, x - HW, y - HL_, x + HW, y + HL_, z, z + 1.4, 2, 0.6);
    const zt = z + 1.4, L = (a, b, yy) => seg(P(x + a, y + yy, zt), P(x + b, y + yy, zt));
    rule.setAttribute("d", L(-11, 2, -16) + L(-11, -4, -12) + L(-11, 6, -4) + L(-11, 4, 0) + L(-11, 8, 4) + L(-11, 0, 15));
    const sx = x + 8, sy = y + 13, ring = (r, n = 20) => { const o = []; for (let k = 0; k < n; k++) o.push(P(sx + r * Math.cos(rad(k * 360 / n)), sy + r * Math.sin(rad(k * 360 / n)), zt)); return o; };
    area.setAttribute("d", poly(ring(5.5)));
    area.setAttribute("class", paid ? "nf hi" : "nf dash");
    seal.setAttribute("d", paid ? poly(ring(3.2, 14)) + open([P(sx - 1.8, sy - 0.2, zt), P(sx - 0.3, sy + 1.6, zt), P(sx + 2, sy - 1.8, zt)]) : "");
    sheet.sil.classList.toggle("hi", move < 1);
    const hz = lerp(lerp(8.4 + hang, 8.6, down), 8.4 + hang, up), cx = TX + 8, cy = TY + 13;
    put(head, prism(P, front, disc(7, cx, cy), disc(5.6, cx, cy), hz, hz + 5));
    put(neck, prism(P, front, disc(2.6, cx, cy, 8), disc(1.8, cx, cy, 8), hz + 5, hz + 15));
    put(knob, prism(P, front, disc(5, cx, cy), disc(3.8, cx, cy), hz + 15, hz + 21));
    head.sil.classList.toggle("hi", move >= 1 && !paid);
    tray.sil.classList.toggle("hi", false);
    read.textContent = paid ? "paid" : down > 0 ? "stamping" : move >= 1 ? "in the tray" : move > 0 ? "filing" : "due";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hang = clamp(v, 30, 52); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "invoice-paid-scroll", means: "An invoice that moves from a desk to the paid tray as you scroll, where a stamp comes down on it and its stamp area lights with the seal.", rules: [1, 3, 5, 8], scroll: true, range: [30, 40, 52], mount });
})();

(function(){
const {
  Cam, clamp, fit, proj, facing, rings, rrect, prism, ringAt, poly, seg, unproj,
  spring, stepS, mk, pointer, put, register, disposer, solid,
} = HL;

const B = 72, H = 46, LH = 12, LO = 3, RB = 4, AJAR = 4, C0 = B / 2;
const fall = (u) => (u <= 0.3 ? 1 : u <= 1 ? 1 - ((u - 0.3) / 0.7) * 0.85 : 0.15);

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let most = value;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-LO, -LO, 0], [B + LO, B + LO, 0], [B + LO, -LO, 0], [-LO, B + LO, 0], [C0, C0, H + 60 + LH + 16]], 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 22;
  for (const t of [-LO, C0, B + LO]) fl.push(seg(P(t, -LO - X, 0), P(t, B + LO + X, 0)), seg(P(-LO - X, t, 0), P(B + LO + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);

  let [r, i] = rings(0, 0, B, B, 4, 1.6);
  put(solid(g), prism(P, front, r, i, 0, H));
  const rib = [];
  for (const d of [-RB, RB]) rib.push(seg(P(B, C0 + d, 0), P(B, C0 + d, H)), seg(P(C0 + d, B, 0), P(C0 + d, B, H)));
  mk("path", { d: rib.join(""), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(4, 4, B - 4, B - 4, 2, 3), H)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(-LO, -LO, B + LO, B + LO, 5, 4), H)), class: "nf dash" }, g);
  const [pr, pi] = rings(C0 - 12, C0 - 12, C0 + 12, C0 + 12, 3, 1), gift = solid(g);
  const drawGift = (u) => put(gift, prism(P, front, pr, pi, H - 14 + 34 * u, H + 8 + 34 * u));
  drawGift(0);

  const lid = solid(g), lrib = mk("path", { class: "nf lo" }, lid.g), knot = solid(g);
  const loopA = mk("path", { class: "sil" }, g), loopB = mk("path", { class: "sil" }, g);
  const [lr, li] = rings(-LO, -LO, B + LO, B + LO, 5, 1.6), [kr, ki] = rings(C0 - 5, C0 - 5, C0 + 5, C0 + 5, 2.5, 0.8);

  const loop = (z, dx, dy) => poly(Array.from({ length: 22 }, (_, k) => {
    const a = (k / 22) * Math.PI * 2, s = 8 + 8 * Math.cos(a);
    return P(C0 + dx * s - dy * 2.5 * Math.sin(a), C0 + dy * s + dx * 2.5 * Math.sin(a), z + 4 + 6 * Math.sin(a) + s * 0.45);
  }));
  const sp = spring(AJAR);
  let drawn = NaN;
  let su = 0;   // Pandora (8 Dec): scroll opens the box and lifts what is inside
  function draw(l) {
    if (Math.abs(l - drawn) < 0.02) return;
    drawn = l;
    drawGift(clamp((l - AJAR) / 56, 0, 1) * su);
    gift.sil.classList.toggle("hi", su > 0.85);
    const z0 = H + l, z1 = z0 + LH;
    put(lid, prism(P, front, lr, li, z0, z1));
    const lines = [];
    for (const d of [-RB, RB]) {
      lines.push(seg(P(-LO + 2, C0 + d, z1), P(B + LO - 2, C0 + d, z1)), seg(P(C0 + d, -LO + 2, z1), P(C0 + d, B + LO - 2, z1)));
      lines.push(seg(P(B + LO, C0 + d, z0), P(B + LO, C0 + d, z1)), seg(P(C0 + d, B + LO, z0), P(C0 + d, B + LO, z1)));
    }
    lrib.setAttribute("d", lines.join(""));
    loopA.setAttribute("d", loop(z1, -0.71, 0.71));
    put(knot, prism(P, front, kr, ki, z1, z1 + 5));
    loopB.setAttribute("d", loop(z1, 0.71, -0.71));
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);

  let live = null;
  function aim(over) {
    live = over;
    const ls = AJAR + (most + 18 - AJAR) * su;
    const l = Math.max(ls, over ? Math.max(AJAR, most * fall(Math.hypot(over[0] - C0, over[1] - C0) / 110)) : AJAR);
    sp.t = l;
    lid.sil.classList.toggle("hi", !!over);
    loopA.classList.toggle("hi", !over && su < 0.5); loopB.classList.toggle("hi", !over && su < 0.5);
    read.textContent = over ? "lid " + Math.round((l / most) * 100) : "rest";
    L.wake();
  }
  aim(null);
  let p0 = null;
  bag.add(scroll((p) => {
    if (p0 === null) p0 = Math.min(p, 0.45);
    const t = clamp((p - p0) / 0.3, 0, 1), e = t * t * (3 - 2 * t);
    if (Math.abs(e - su) > 0.004) { su = e; drawn = NaN; aim(live); }
  }));

  bag.add(pointer(stage, {
    move: ([sx, sy]) => { const q = unproj(C, sx, sy, 0); aim(Math.hypot(q[0] - C0, q[1] - C0) > 170 ? null : q); },
    leave: () => aim(null),
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { most = clamp(v, 16, 60); aim(live); }, destroy: bag.dispose };
}

hairline({ name: "gift-box", means: "A gift box tied with a bow: the closer the pointer comes, the higher the lid lifts off what is inside.", rules: [1, 3, 5, 6], scroll: true, range: [24, 40, 56], tour: [[330, 250], [260, 210], [200, 190], null], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, unproj,
  tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid,
} = HL;

const BW = 74, BL = 118, BH = 9, PIT = 17, K = 13.4, KH = 4, X0 = 5, Y0 = 34;
const KEYS = [
  [0, 0, 1, 1, "clear"], [1, 0, 1, 1, "sign"], [2, 0, 1, 1, "pct"], [3, 0, 1, 1, "div"],
  [0, 1, 1, 1, "key 7"], [1, 1, 1, 1, "key 8"], [2, 1, 1, 1, "key 9"], [3, 1, 1, 1, "times"],
  [0, 2, 1, 1, "key 4"], [1, 2, 1, 1, "key 5"], [2, 2, 1, 1, "key 6"], [3, 2, 1, 1, "minus"],
  [0, 3, 1, 1, "key 1"], [1, 3, 1, 1, "key 2"], [2, 3, 1, 1, "key 3"], [3, 3, 1, 2, "equals"],
  [0, 4, 2, 1, "key 0"], [2, 4, 1, 1, "point"],
];
const HOME = 15;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let depth = value;
  const C = Cam(45, 0.5, 1.82);
  fit(C, [[0, 0, 0], [BW, BL, 0], [BW, 0, 0], [0, BL, 0], [BW / 2, BL / 2, BH + KH]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 20;
  for (const t of [0, BW / 2, BW]) fl.push(seg(P(t, -X, 0), P(t, BL + X, 0)));
  for (const t of [0, Y0 - 4, BL]) fl.push(seg(P(-X, t, 0), P(BW + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);

  const [br, bi] = rings(0, 0, BW, BL, 9, 2);
  put(solid(g), prism(P, front, br, bi, 0, BH));
  mk("path", { d: poly(ringAt(P, rrect(10, 5, 46, 11, 1.5, 3), BH)), class: "nf" }, g);
  mk("path", { d: [19, 28, 37].map((x) => seg(P(x, 5, BH), P(x, 11, BH))).join(""), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(8, 15, BW - 8, 29, 3, 4), BH)), class: "nf" }, g);
  mk("path", { d: poly(ringAt(P, rrect(10, 17, BW - 10, 27, 2, 4), BH)), class: "nf lo" }, g);
  const disp = mk("path", { d: "", class: "nf lo" }, g);
  const drawDisp = (i) => { const n = i < 0 ? 0 : Math.min(i + 1, 4); disp.setAttribute("d", n ? seg(P(BW - 14 - n * 5, 24, BH), P(BW - 14, 24, BH)) : ""); disp.setAttribute("class", i >= 4 ? "nf hi" : "nf lo"); };

  const keys = KEYS.map(([c, r, w, h, name], k) => {
    const x0 = X0 + c * PIT, y0 = Y0 + r * PIT, x1 = x0 + (w - 1) * PIT + K, y1 = y0 + (h - 1) * PIT + K;
    return { k, c, r, w, h, name, x0, y0, x1, y1, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }).sort((a, b) => a.cx + a.cy - (b.cx + b.cy));
  for (const q of keys) {
    mk("path", { d: poly(ringAt(P, rrect(q.x0 - 0.8, q.y0 - 0.8, q.x1 + 0.8, q.y1 + 0.8, 3, 4), BH)), class: "nf dash" }, g);
    [q.ring, q.inner] = rings(q.x0, q.y0, q.x1, q.y1, 2.8, 1);
    q.rest = q.k === HOME ? KH * 0.5 : q.r === 0 ? KH * 0.85 : KH;
    q.el = solid(g); q.tw = tween(q.rest, 380); q.drawn = NaN;
  }

  function draw(q, h) {
    if (h === q.drawn) return;
    q.drawn = h;
    put(q.el, prism(P, front, q.ring, q.inner, BH, BH + h));
  }
  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const q of keys) { draw(q, tval(q.tw, now)); if (!tdone(q.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);

  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, BH + KH);
    return keys.find((q) => x > q.x0 - 2 && x < q.x1 + 2 && y > q.y0 - 2 && y < q.y1 + 2) || null;
  }

  let act;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a || act || keys.find((q) => q.k === HOME);
    act = a;
    for (const q of keys) {
      const d = Math.max(Math.abs(q.cx - from.cx), Math.abs(q.cy - from.cy)) / PIT;
      const dip = !a ? 0 : q === a ? depth : d < 1.6 ? depth * 0.3 : 0;
      tset(q.tw, clamp(q.rest - dip, 0.5, KH), now, d * 28);
      q.el.sil.classList.toggle("hi", a ? q === a : q.k === HOME);
    }
    read.textContent = a ? a.name : "rest";
    L.wake();
  }
  setActive(null);

  // Pandora (8 Dec): scrolling types a fee, 8-3-5-0 then equals; the display fills; the pointer still presses any key
  const SEQ = ["key 8", "key 3", "key 5", "key 0", "equals"];
  let over = false, sk = null;
  const byName = (nm) => keys.find((q) => q.name === nm) || null;
  bag.add(scroll((p) => {
    const t = (p - 0.16) / 0.44, i = t < 0 ? -1 : Math.min(SEQ.length - 1, Math.floor(t * SEQ.length));
    drawDisp(i); sk = i < 0 ? null : byName(SEQ[i]);
    if (!over) setActive(sk);
  }));
  bag.add(pointer(stage, { move: (p) => { const h = hit(p); over = !!h; setActive(h || sk); }, leave: () => { over = false; setActive(sk); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { depth = clamp(v, 0, KH - 0.5); if (act) { const a = act; act = undefined; setActive(a); } }, destroy: bag.dispose };
}

hairline({ name: "calculator", means: "A desk calculator: the key under the pointer presses into its well, and the keys round it dip after it.", rules: [1, 2, 4, 9], scroll: true, range: [1.5, 2.6, 3.4], tour: [[176, 150], [222, 196], [196, 232], null], mount });
})();
