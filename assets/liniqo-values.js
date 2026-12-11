/* Liniqo Live figures for About > Four commitments (9 Dec; licensed to the site owner via the Liniqo MCP): calendar and price-tags with a scroll walk added, phone-turntable-scroll and satellite-orbit-scroll unchanged. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, unproj,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const CW = 7, RW = 5, CELL = 17, T = 13.6, TH = 3, PAD = 7, OFF = 2;
const EXTX = CW * CELL, EXTY = RW * CELL;
const BOOKED = new Set([5, 9, 10, 16, 23, 24, 29]), TODAY = 17;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let lift = value;
  const C = Cam(45, 0.5, 1.95);
  fit(C, [[-PAD, -PAD, -5], [EXTX + PAD, EXTY + PAD, -5], [EXTX + PAD, -PAD, -5], [-PAD, EXTY + PAD, -5], [EXTX / 2, EXTY / 2, TH + 36]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 18;
  for (let k = 0; k <= CW; k++) fl.push(seg(P(k * CELL, -PAD - X, -5), P(k * CELL, EXTY + PAD + X, -5)));
  for (let k = 0; k <= RW; k++) fl.push(seg(P(-PAD - X, k * CELL, -5), P(EXTX + PAD + X, k * CELL, -5)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(-PAD, -PAD, EXTX + PAD, EXTY + PAD, 8, 2);
  put(solid(g), prism(P, front, br, bi, -5, 0));
  for (let k = 0; k < 6; k++) place(mk("circle", { r: 1.4, class: "dot off" }, g), P(10 + k * 20, -PAD / 2, 0));

  const tiles = [];
  for (let s = 0; s <= CW + RW - 2; s++) for (let i = 0; i < CW; i++) {
    const j = s - i;
    if (j < 0 || j >= RW) continue;
    const day = j * CW + i - OFF + 1;
    if (day < 1 || day > 31) continue;
    const x0 = i * CELL + (CELL - T) / 2, y0 = j * CELL + (CELL - T) / 2;
    const [ring, inner] = rings(x0, y0, x0 + T, y0 + T, 2.6, 0.9);
    const rest = day === TODAY ? 7 : BOOKED.has(day) ? 3 : 0;
    mk("path", { d: poly(ringAt(P, rrect(x0, y0, x0 + T, y0 + T, 2.6, 4), 0)), class: "nf dash" }, g);
    tiles.push({ i, j, day, x0, y0, ring, inner, rest, el: solid(g), tw: tween(rest, 360), drawn: NaN });
  }
  const dot = mk("circle", { r: 1.7, class: "dot" }, g);
  const today = tiles.find((t) => t.day === TODAY);
  let marked = null;

  function draw(t, z) {
    if (z === t.drawn) return;
    t.drawn = z;
    put(t.el, prism(P, front, t.ring, t.inner, z, z + TH));
  }
  let want = today;
  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const t of tiles) { draw(t, tval(t.tw, now)); if (!tdone(t.tw, now)) m = true; }
    if (marked !== want) { marked = want; want.el.g.after(dot); }
    place(dot, P(want.x0 + T / 2, want.y0 + T / 2, tval(want.tw, now) + TH));
    return m;
  });
  bag.add(L.unregister);

  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, TH);
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL);
    return tiles.find((t) => t.i === i && t.j === j) || null;
  }

  let act;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a || act || today;
    act = a; want = a || today;
    for (const t of tiles) {
      const same = a && t.j === a.j, d = Math.abs(t.i - from.i);
      const to = !a ? t.rest : t === a ? t.rest + lift : same ? t.rest + lift * clamp(0.55 - d * 0.09, 0.12, 0.55) : t.rest;
      tset(t.tw, to, now, t.j === from.j ? d * 22 : 0);
      t.el.sil.classList.toggle("hi", t === want);
    }
    read.textContent = a ? "day " + String(a.day).padStart(2, "0") : "rest";
    L.wake();
  }
  setActive(null);

  // Pandora (9 Dec): scrolling steps through the planning days of the month, the dot riding each one
  const SEQ = [5, 9, 16, 23, 29].map((d) => tiles.find((t) => t.day === d));
  let over = false, sk = null;
  bag.add(scroll((p) => { const i = Math.floor(((p - 0.15) / 0.5) * SEQ.length); sk = i < 0 ? null : SEQ[Math.min(SEQ.length - 1, i)]; if (!over) setActive(sk); }));
  bag.add(pointer(stage, { move: (p) => { const h = hit(p); over = !!h; setActive(h || sk); }, leave: () => { over = false; setActive(sk); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = clamp(v, 0, 30); if (act) { const a = act; act = undefined; setActive(a); } }, destroy: bag.dispose };
}

hairline({ name: "calendar", means: "A month of day tiles: the day under the pointer lifts, and the rest of its week rises after it.", rules: [1, 2, 3, 5], scroll: true, range: [8, 16, 28], tour: [[140, 150], [240, 140], [200, 215], null], mount });
})();
(function(){
const {
  Cam, clamp, fit, proj, rings, rrect, ringAt, prism, facing, fillet, poly, seg, rad,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const N = 6, TW = 18, TH = 30, G = 27, ZR = 84, TK = 1.3, X0 = 14;
const DROP = [10, 17, 8, 14, 11, 18], LEAN = [-6, 4, 14, 8, -3, 5];
const HOME = 2;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let swing = value;
  const C = Cam(45, 0.5, 1.82);
  const RL = X0 * 2 + (N - 1) * G;
  fit(C, [[-8, -12, 0], [RL + 8, 12, 0], [RL + 8, -12, 0], [-8, 48, 40], [0, 0, ZR + 4], [RL, 0, ZR + 4]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 18;
  for (let k = 0; k <= N; k++) { const t = X0 + (k - 0.5) * G; fl.push(seg(P(t, -12 - X, 0), P(t, 12 + X, 0))); }
  for (const t of [-12, 12]) fl.push(seg(P(-8 - X, t, 0), P(RL + 8 + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  for (let i = 0; i < N; i++) { const x = X0 + i * G; mk("path", { d: poly(ringAt(P, rrect(x - TW / 2, -3, x + TW / 2, 3, 1.5, 3), 0)), class: "nf dash" }, g); }

  const stand = (x) => {
    const [fr, fi] = rings(x - 5, -12, x + 5, 12, 3, 1);
    put(solid(g), prism(P, front, fr, fi, 0, 3));
    const [pr, pi] = rings(x - 1.6, -1.6, x + 1.6, 1.6, 1, 0.5);
    put(solid(g), prism(P, front, pr, pi, 3, ZR + 2));
  };
  stand(0);
  const [rr, ri] = rings(-2, -1.4, RL + 2, 1.4, 1.2, 0.5);
  put(solid(g), prism(P, front, rr, ri, ZR - 1.4, ZR + 1.4));

  const shape = fillet([[0, 0], [TW / 2, 6], [TW / 2, TH], [-TW / 2, TH], [-TW / 2, 6]], [1.2, 1.6, 2.4, 2.4, 1.6], 3);
  const tags = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g);
    const str = mk("path", { class: "nf lo" }, grp), back = mk("path", { class: "lo" }, grp), face = mk("path", { class: "sil" }, grp);
    const print = mk("path", { class: "nf lo" }, grp), eye = mk("path", { class: "nf" }, grp);
    tags.push({ i, x: X0 + i * G, s: DROP[i], str, back, face, print, eye, tw: tween(LEAN[i], 400), drawn: NaN });
  }
  stand(RL);

  function draw(t, th) {
    if (th === t.drawn) return;
    t.drawn = th;
    const sn = Math.sin(rad(th)), cs = Math.cos(rad(th));
    const w = (u, d, off = 0) => P(t.x + u, d * sn - off * cs, ZR - d * cs - off * sn);
    const at = (u, v, off) => w(u, t.s + v, off);
    t.str.setAttribute("d", seg(w(0, 0), at(0, 3.2, 0)));
    t.back.setAttribute("d", poly(shape.map(([u, v]) => at(u, v, TK))));
    t.face.setAttribute("d", poly(shape.map(([u, v]) => at(u, v, 0))));
    t.print.setAttribute("d", seg(at(-5, 15, 0), at(5, 15, 0)) + seg(at(-5, 20, 0), at(2, 20, 0)) + seg(at(-6, 25, 0), at(6, 25, 0)));
    const ring = [];
    for (let k = 0; k < 10; k++) ring.push(at(1.5 * Math.cos((k / 10) * 2 * Math.PI), 5.5 + 1.5 * Math.sin((k / 10) * 2 * Math.PI), 0));
    t.eye.setAttribute("d", poly(ring));
  }

  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const t of tags) { draw(t, tval(t.tw, now)); if (!tdone(t.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);

  const ctr = tags.map((t) => P(t.x, 0, ZR - t.s - TH / 2));
  function hit([sx, sy]) {
    let best = -1, bd = 34;
    ctr.forEach((c, i) => { const d = Math.hypot(sx - c[0], (sy - c[1]) * 0.55); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : HOME;
    act = a;
    for (const t of tags) {
      const d = Math.abs(t.i - from);
      tset(t.tw, a < 0 ? LEAN[t.i] : t.i === a ? swing : d === 1 ? swing * 0.38 : d === 2 ? swing * 0.14 : LEAN[t.i], now, d * 30);
      const lit = a < 0 ? t.i === HOME : t.i === a;
      t.face.setAttribute("class", lit ? "sil hi" : "sil");
      t.eye.setAttribute("class", lit ? "nf hi" : "nf");
    }
    read.textContent = a < 0 ? "rest" : "tag " + (a + 1);
    L.wake();
  }
  setActive(-1);

  // Pandora (9 Dec): scrolling sends a swing along the rail, tag by tag
  let over = false, sk = -1;
  bag.add(scroll((p) => { const i = Math.floor(((p - 0.15) / 0.5) * N); sk = i < 0 ? -1 : Math.min(N - 1, i); if (!over) setActive(sk); }));
  bag.add(pointer(stage, { move: (p) => { const h = hit(p); over = h >= 0; setActive(over ? h : sk); }, leave: () => { over = false; setActive(sk); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { swing = clamp(v, 10, 70); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}

hairline({ name: "price-tags", means: "Price tags hanging from a rail: the tag under the pointer swings out on its string, its neighbours less.", rules: [1, 2, 4, 8], scroll: true, range: [25, 45, 65], tour: [[130, 150], [200, 175], [270, 205], null], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rrect, circ, ringAt, run, poly, open, seg, rad,
  spring, stepS, mk, put, register, disposer, solid,
} = HL;

const BR = 64, PR = 56, HW = 23, HT = 3.6, Z0 = 5, PH = 96;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rot = (ring, a) => ring.map((q) => {
  const c = Math.cos(a), s = Math.sin(a);
  return { u: q.u * c - q.v * s, v: q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c };
});

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let sweep = value;
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-BR, -BR, -8], [BR, BR, -8], [BR, -BR, -8], [-BR, BR, -8], [0, 0, Z0 + PH + 4]], 200, 164);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 18;
  for (const t of [-BR, 0, BR]) fl.push(seg(P(t, -BR - X, -8), P(t, BR + X, -8)), seg(P(-BR - X, t, -8), P(BR + X, t, -8)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  put(solid(g), prism(P, front, circ(BR, 64), circ(BR - 2, 64), -8, -1));
  const platter = solid(g);
  put(platter, prism(P, front, circ(PR, 64), circ(PR - 2, 64), -1, Z0));
  const ticks = mk("path", { class: "nf lo" }, g);
  const track = mk("path", { d: poly(ringAt(P, circ(PR - 12, 64), Z0)), class: "nf dash" }, g);
  const marker = mk("path", { class: "nf hi" }, g);
  const foot = mk("path", { class: "nf dash" }, g);

  const phone = solid(g);
  const frame = mk("path", { class: "nf lo" }, g), notch = mk("path", { class: "nf lo" }, g);
  const UI = [0, 1, 2, 3, 4, 5, 6].map(() => mk("path", { class: "nf lo" }, g));
  const bump = mk("path", { class: "" }, g), lens = mk("path", { class: "nf" }, g), logo = mk("path", { class: "nf lo" }, g);
  const keys = mk("path", { class: "nf" }, g);
  const dots = [0, 1, 2].map(() => mk("circle", { r: 1.9, class: "dot off" }, g));
  const ring = rrect(-HW, -HT, HW, HT, 3.2, 4), inner = rrect(-HW + 1, -HT + 1, HW - 1, HT - 1, 2.2, 4);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const turn = ss(0.14, 0.76, q);
    const psi = rad(45 - sweep * (1 - turn)), a = psi - Math.PI / 2;
    const ca = Math.cos(a), sa = Math.sin(a);
    const L = (u, v, z) => P(u * ca - v * sa, u * sa + v * ca, z);
    const facing3 = Math.cos(psi) * Math.SQRT1_2 + Math.sin(psi) * Math.SQRT1_2;
    const tk = [];
    for (let k = 0; k < 24; k++) {
      const t = a + (k / 24) * Math.PI * 2, r0 = PR - (k % 6 === 0 ? 8 : 5);
      tk.push(seg(P(Math.cos(t) * r0, Math.sin(t) * r0, Z0), P(Math.cos(t) * (PR - 3), Math.sin(t) * (PR - 3), Z0)));
    }
    ticks.setAttribute("d", tk.join(""));
    marker.setAttribute("d", seg(P(Math.cos(psi) * (PR - 14), Math.sin(psi) * (PR - 14), Z0), P(Math.cos(psi) * (PR - 3), Math.sin(psi) * (PR - 3), Z0)));
    foot.setAttribute("d", poly(ringAt(P, rot(rrect(-HW - 4, -HT - 4, HW + 4, HT + 4, 5, 4), a), Z0)));
    put(phone, prism(P, front, rot(ring, a), rot(inner, a), Z0, Z0 + PH));
    const sv = facing3 > 0.02, bv = facing3 < -0.02, v = HT, zb = Z0;
    const face = (u0, z0, u1, z1, r, side) => poly(rrect(u0, z0, u1, z1, r, 4).map((p) => L(p.u, side, zb + p.v)));
    frame.setAttribute("d", sv ? face(-HW + 2.6, 4, HW - 2.6, PH - 4, 4, v) : "");
    notch.setAttribute("d", sv ? face(-6, PH - 9.5, 6, PH - 6.5, 1.5, v) : "");
    const parts = [
      seg(L(-HW + 7, v, zb + PH - 16), L(HW - 14, v, zb + PH - 16)),
      face(-HW + 7, PH - 46, HW - 7, PH - 22, 2, v),
      face(-HW + 7, PH - 56, -HW + 13, PH - 50, 3, v) + seg(L(-HW + 16, v, zb + PH - 52), L(HW - 9, v, zb + PH - 52)),
      face(-HW + 7, PH - 66, -HW + 13, PH - 60, 3, v) + seg(L(-HW + 16, v, zb + PH - 62), L(HW - 14, v, zb + PH - 62)),
      face(-HW + 7, PH - 76, -HW + 13, PH - 70, 3, v) + seg(L(-HW + 16, v, zb + PH - 72), L(HW - 11, v, zb + PH - 72)),
      face(-HW + 7, 10, HW - 7, 17, 3.5, v),
      seg(L(-HW + 12, v, zb + PH - 40), L(HW - 18, v, zb + PH - 40)) + seg(L(-HW + 12, v, zb + PH - 35), L(HW - 22, v, zb + PH - 35)),
    ];
    const lit = ss(0.66, 0.9, q);
    UI.forEach((el, k) => {
      el.setAttribute("d", sv ? parts[k] : "");
      el.setAttribute("class", lit * 7.2 > k + 0.5 ? "nf hi" : "nf lo");
    });
    frame.setAttribute("class", lit > 0.02 ? "nf hi" : "nf lo");
    const w = -HT;
    bump.setAttribute("d", bv ? face(HW - 18, PH - 22, HW - 4, PH - 6, 4, w) : "");
    const circleOn = (cu, cz, r) => { const o = []; for (let k = 0; k < 20; k++) { const t = (k / 20) * Math.PI * 2; o.push(L(cu + Math.cos(t) * r, w, zb + cz + Math.sin(t) * r)); } return poly(o); };
    lens.setAttribute("d", bv ? circleOn(HW - 11, PH - 10, 2.6) + circleOn(HW - 11, PH - 17.5, 2.6) : "");
    logo.setAttribute("d", bv ? circleOn(0, PH / 2, 5) : "");
    const sideU = Math.cos(a) * Math.SQRT1_2 + Math.sin(a) * Math.SQRT1_2 >= 0 ? HW : -HW;
    keys.setAttribute("d", seg(L(sideU, -0.4, zb + PH - 26), L(sideU, -0.4, zb + PH - 36)) + seg(L(sideU, -0.4, zb + PH - 42), L(sideU, -0.4, zb + PH - 52)));
    dots.forEach((d, k) => {
      const t = rad(45) + (k - 1) * 0.16, p = P(Math.cos(t) * BR, Math.sin(t) * BR, -4.5);
      d.setAttribute("cx", p[0].toFixed(2)); d.setAttribute("cy", p[1].toFixed(2));
      d.setAttribute("class", turn > (k + 1) / 3 - 0.02 ? "dot" : "dot off");
    });
    phone.sil.classList.toggle("hi", turn > 0.98);
    read.textContent = turn > 0.98 ? (lit > 0.98 ? "screen on" : "front") : turn > 0.02 ? "turning " + Math.round(sweep * turn) + "°" : "side";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { sweep = clamp(v, 60, 200); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "phone-turntable-scroll", means: "A phone on a turntable: as you scroll the platter turns it from side-on round to face you and its screen lights up piece by piece.", rules: [1, 3, 5, 8], scroll: true, range: [90, 145, 180], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, hull, poly, open, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const R = 46, RO = 84, TILT = rad(20), B = 7, BH = 9, PL = 26, PW = 8;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let turns = value;
  const C = Cam(45, 0.5, 1.62);
  const zf = Math.sqrt(1 - C.k * C.k), V = [Math.sin(C.az) * zf, Math.cos(C.az) * zf, C.k];
  const dot = (a) => a[0] * V[0] + a[1] * V[1] + a[2] * V[2];
  const H = [Math.SQRT1_2, -Math.SQRT1_2, 0], D = [Math.SQRT1_2, Math.SQRT1_2, 0];
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const orb = (t, r = RO) => { const c = Math.cos(t) * r, s = Math.sin(t) * r; return [c * ct * H[0] + s * D[0], c * ct * H[1] + s * D[1], c * st]; };
  const fp = [];
  for (let k = 0; k < 16; k++) fp.push(orb((k / 16) * Math.PI * 2, RO + 26));
  fp.push([0, 0, R + 30], [0, 0, -R - 14]);
  fit(C, fp, 200, 165);
  const P = proj(C), front = facing(C);
  const Pv = (v) => P(v[0], v[1], v[2]);
  const g = mk("g", {}, svg);

  function vis(pts) {
    const n = pts.length, s = pts.findIndex((p) => dot(p) < 0);
    if (s < 0) return poly(pts.map(Pv));
    let d = "", cur = [];
    for (let i = 0; i <= n; i++) {
      const p = pts[(s + i) % n];
      if (dot(p) >= 0) cur.push(Pv(p)); else { if (cur.length > 1) d += open(cur); cur = []; }
    }
    if (cur.length > 1) d += open(cur);
    return d;
  }

  for (const [x, y] of [[40, 52], [92, 268], [338, 60], [362, 244], [70, 170], [300, 290], [250, 34], [128, 30]])
    mk("circle", { cx: x, cy: y, r: 1.1, class: "dot off" }, g);

  const orbBack = mk("path", { class: "nf dash" }, g);
  const backLayer = mk("g", {}, g);
  const ctr = P(0, 0, 0);
  mk("ellipse", { cx: ctr[0], cy: ctr[1], rx: R * C.S, ry: R * C.S, class: "sil" }, g);
  const grid = mk("path", { class: "nf lo" }, g);
  const equator = mk("path", { class: "nf" }, g);
  const orbFront = mk("path", { class: "nf" }, g);
  const frontLayer = mk("g", {}, g);
  const beam = mk("path", { class: "nf dash" }, frontLayer);
  const ground = mk("circle", { r: 2.4, class: "dot" }, frontLayer);

  const halves = (want) => {
    let d = "", cur = [];
    for (let k = 0; k <= 96; k++) {
      const p = orb((k / 96) * Math.PI * 2);
      if ((dot(p) >= 0) === want) cur.push(Pv(p)); else { if (cur.length > 1) d += open(cur); cur = []; }
    }
    if (cur.length > 1) d += open(cur);
    return d;
  };
  orbBack.setAttribute("d", halves(false));
  orbFront.setAttribute("d", halves(true));

  const sat = mk("g", {}, frontLayer);
  const wingB = mk("path", {}, sat), cellsB = mk("path", { class: "nf lo" }, sat), armB = mk("path", { class: "nf" }, sat);
  const body = solid(sat), band = mk("path", { class: "nf lo" }, sat);
  const mast = mk("path", { class: "nf" }, sat), dish = mk("path", { class: "sil" }, sat), tip = mk("circle", { r: 2, class: "dot m" }, sat);
  const armF = mk("path", { class: "nf" }, sat), wingF = mk("path", {}, sat), cellsF = mk("path", { class: "nf lo" }, sat);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;

  function wing(sx, c, pathEl, cellEl, armEl) {
    const x0 = c[0] + sx * (B + 4), x1 = c[0] + sx * (B + 4 + PL), y = c[1], z = c[2];
    pathEl.setAttribute("d", poly([P(x0, y, z - PW), P(x1, y, z - PW), P(x1, y, z + PW), P(x0, y, z + PW)]));
    const cl = [seg(P(x0, y, z), P(x1, y, z))];
    for (let k = 1; k < 4; k++) { const x = x0 + (x1 - x0) * k / 4; cl.push(seg(P(x, y, z - PW), P(x, y, z + PW))); }
    cellEl.setAttribute("d", cl.join(""));
    armEl.setAttribute("d", seg(P(c[0] + sx * B, y, z), P(x0, y, z)));
  }

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const run = ss(0.15, 0.88, q);
    const th = rad(28) + turns * Math.PI * 2 * run;
    const c = orb(th), behind = dot(c) < 0;
    (behind ? backLayer : frontLayer).appendChild(sat);
    const phi = rad(140) * q, gl = [];
    for (let k = 0; k < 6; k++) {
      const a = phi + (k * Math.PI) / 6, m = [];
      for (let j = 0; j < 48; j++) { const l = (j / 48) * Math.PI * 2; m.push([R * Math.cos(l) * Math.cos(a), R * Math.cos(l) * Math.sin(a), R * Math.sin(l)]); }
      gl.push(vis(m));
    }
    for (const zz of [-0.62, -0.3, 0.3, 0.62]) {
      const z = zz * R, r = Math.sqrt(R * R - z * z), m = [];
      for (let j = 0; j < 48; j++) { const l = (j / 48) * Math.PI * 2; m.push([r * Math.cos(l), r * Math.sin(l), z]); }
      gl.push(vis(m));
    }
    grid.setAttribute("d", gl.join(""));
    const eq = [];
    for (let j = 0; j < 64; j++) { const l = (j / 64) * Math.PI * 2; eq.push([R * Math.cos(l), R * Math.sin(l), 0]); }
    equator.setAttribute("d", vis(eq));
    const [x, y, z] = c;
    wing(-1, c, wingB, cellsB, armB);
    put(body, prism(P, front, ...rings(x - B, y - B, x + B, y + B, 2, 1), z - BH, z + BH));
    band.setAttribute("d", open([P(x - B, y + B, z - 2), P(x + B, y + B, z - 2), P(x + B, y - B, z - 2)]));
    mast.setAttribute("d", seg(P(x, y, z + BH), P(x, y, z + BH + 5)));
    const dr = [];
    for (let j = 0; j < 16; j++) { const l = (j / 16) * Math.PI * 2; dr.push(P(x + 6 * Math.cos(l), y + 6 * Math.sin(l), z + BH + 10)); }
    dish.setAttribute("d", poly(hull(dr.concat([P(x, y, z + BH + 4)]))));
    place(tip, P(x, y, z + BH + 10));
    wing(1, c, wingF, cellsF, armF);
    const lit = run > 0.02;
    const nrm = Math.hypot(x, y, z), s = [x / nrm * R, y / nrm * R, z / nrm * R];
    const a0 = P(x, y, z - BH), a1 = Pv(s);
    const showBeam = lit && !behind && dot(s) > 0 && Math.abs(a0[0] - a1[0]) > 30;
    beam.setAttribute("d", showBeam ? seg(a0, a1) : "");
    beam.setAttribute("class", "nf dash" + (showBeam ? " hi" : ""));
    if (showBeam) place(ground, a1);
    ground.style.opacity = showBeam ? 1 : 0;
    for (const el of [wingB, wingF]) el.setAttribute("class", lit ? "hi" : "");
    for (const el of [cellsB, cellsF]) el.setAttribute("class", lit ? "nf hi" : "nf lo");
    body.sil.classList.toggle("hi", lit);
    tip.setAttribute("class", lit ? "dot" : "dot m");
    read.textContent = !lit ? "parked" : run > 0.98 ? "in orbit" : behind ? "far side" : "orbit " + Math.round(run * 100) + "%";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { turns = clamp(v, 0.5, 2); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "satellite-orbit-scroll", means: "A satellite on a tilted orbit round a ruled planet: as you scroll it sweeps round and behind the planet, its wings lit and a signal beam reaching the surface.", rules: [1, 3, 5, 8], scroll: true, range: [0.75, 1, 1.5], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, circ, poly, seg, rad, unproj, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const HOME = -135, REACH = 80;
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let spread = value;
  const C = Cam(45, 0.5, 1.62);
  const ext = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; ext.push([Math.cos(a) * 70, Math.sin(a) * 70, 0]); }
  fit(C, ext.concat([[0, 0, 112]]), 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  mk("path", { d: [56, 70].map((r) => poly(circ(r, 48).map((q) => P(q.u, q.v, 0)))).join(""), class: "nf dash" }, g);
  const isl = solid(g);
  put(isl, prism(P, front, circ(34, 40), circ(31.5, 40), 0, 5));
  const rock = solid(g);
  put(rock, prism(P, front, circ(22, 32), circ(20, 32), 5, 10));

  const back = mk("g", {}, g);
  const tower = mk("g", {}, g);
  const fore = mk("g", {}, g);
  const beam = mk("path", { class: "nf lo" }, back);
  const beamHi = mk("path", { class: "nf hi" }, back);

  put(solid(tower), prism(P, front, circ(12.5, 28), circ(11.5, 28), 10, 42));
  put(solid(tower), prism(P, front, circ(11, 28), circ(10, 28), 42, 68));
  put(solid(tower), prism(P, front, circ(9.6, 28), circ(8.6, 28), 68, 88));
  put(solid(tower), prism(P, front, circ(14, 32), circ(12.6, 32), 88, 91));
  const lantern = solid(tower);
  put(lantern, prism(P, front, circ(7, 24), circ(6, 24), 91, 102));
  put(solid(tower), prism(P, front, circ(9.4, 28), null, 102, 104.5));
  put(solid(tower), prism(P, front, circ(2.4, 12), null, 104.5, 111));
  const fx = (z, w, h) => { const a = rad(45), c = Math.cos(a), s = Math.sin(a), R = 11.2 + (z > 42 ? -1.4 : 0); return poly([[-w, 0], [w, 0], [w, h], [-w, h]].map(([u, v]) => P(c * R - s * u, s * R + c * u, z + v))); };
  mk("path", { d: fx(10, 3.2, 9), class: "lo" }, tower);
  mk("path", { d: fx(50, 2.2, 5) + fx(74, 2, 4.5), class: "nf lo" }, tower);
  const lamp = mk("circle", { r: 2.4, class: "dot off" }, tower);
  const lp = P(0, 0, 96.5); lamp.setAttribute("cx", lp[0]); lamp.setAttribute("cy", lp[1]);

  const sp = spring(HOME, { eps: 0.05 });
  let lit = 0, drawn = NaN, where = null;
  function draw() {
    const a = sp.x, w = 6 + spread * 18, o = P(0, 0, 96.5);
    if (a === drawn) return;
    drawn = a;
    const ends = [a - w, a + w].map((d) => P(Math.cos(rad(d)) * REACH, Math.sin(rad(d)) * REACH, 0));
    const mid = P(Math.cos(rad(a)) * REACH, Math.sin(rad(a)) * REACH, 0);
    beam.setAttribute("d", poly([o, ends[0], ends[1]]));
    beamHi.setAttribute("d", seg(o, mid));
    const depth = Math.cos(rad(a)) + Math.sin(rad(a));
    const want = depth > 0 ? fore : back;
    if (beam.parentNode !== want) { want.appendChild(beam); want.appendChild(beamHi); }
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(L.unregister);

  // Pandora (9 Dec): scrolling turns the lamp on and sweeps the beam once round the island; the pointer still pulls it
  let sa = null;
  function retarget() {
    if (where) {
      const psi = (Math.atan2(where[1], where[0]) * 180) / Math.PI;
      sp.t = sp.x + wrap(psi - sp.x);
      lit = 1;
    } else if (sa !== null) { sp.t = sa; lit = 1; }
    else { sp.t = sp.x + wrap(HOME - sp.x); lit = 0; }
    lamp.setAttribute("class", lit ? "dot" : "dot off");
    lantern.sil.classList.toggle("hi", !!lit);
    beamHi.style.opacity = lit ? "" : "0";
    read.textContent = where ? "found you" : lit ? "sweeping" : "rest";
    drawn = NaN; L.wake();
  }
  retarget();

  bag.add(scroll((p) => { const t = (p - 0.15) / 0.55; sa = t < 0 ? null : HOME + 360 * Math.min(1, t); if (!where) retarget(); }));
  bag.add(pointer(stage, {
    move: (p) => { const w = unproj(C, p[0], p[1], 0); where = Math.hypot(w[0], w[1]) > 14 ? w : where; retarget(); },
    leave: () => { where = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { spread = clamp(v, 0, 1); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "lighthouse-404", means: "A lighthouse on its island: the beam swings round to find the pointer, and the lantern lights as it lands.", rules: [1, 3, 4, 5], scroll: true, range: [0.1, 0.35, 0.7], tour: [[320, 240], [80, 230], [200, 300], [320, 120], null], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, circ, ringAt, poly, open, hull, run, seg,
  tween, tset, tval, tdone, mk, pointer, put, register, disposer, solid,
} = HL;

const MX = 160, MY = 108, MZ = 4, NEED = 18;
const PINS = [[34, 30, -6], [96, 22, -3], [128, 58, -8], [58, 70, 2], [104, 88, -5], [24, 92, -2]];
const HOME = 3;
const disc = (cx, cy, r) => rrect(cx - r, cy - r, cx + r, cy + r, r, 5);

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let pull = value;
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[0, 0, -MZ], [MX, MY, -MZ], [MX, 0, -MZ], [0, MY, -MZ], [96, 22, NEED + 42], [34, 30, NEED + 40]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 20;
  for (const t of [0, MX / 3, (2 * MX) / 3, MX]) fl.push(seg(P(t, -X, -MZ), P(t, MY + X, -MZ)));
  for (const t of [0, MY / 2, MY]) fl.push(seg(P(-X, t, -MZ), P(MX + X, t, -MZ)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [mr, mi] = rings(0, 0, MX, MY, 4, 1.6);
  put(solid(g), prism(P, front, mr, mi, -MZ, 0));
  const river = [];
  for (let k = 0; k <= 24; k++) { const t = k / 24; river.push(P(6 + t * 148, 8 + t * 92 + 12 * Math.sin(t * 7), 0)); }
  mk("path", { d: seg(P(MX / 3, 2, 0), P(MX / 3, MY - 2, 0)) + seg(P((2 * MX) / 3, 2, 0), P((2 * MX) / 3, MY - 2, 0)), class: "nf lo" }, g);
  mk("path", { d: open(river) + seg(P(4, 52, 0), P(MX - 4, 40, 0)) + seg(P(80, 4, 0), P(70, MY - 4, 0)), class: "nf lo" }, g);

  const pins = PINS.map(([x, y, r0], k) => ({ k, x, y, r0 })).sort((a, b) => a.x + a.y - (b.x + b.y));
  for (const p of pins) {
    mk("path", { d: poly(ringAt(P, disc(p.x, p.y, 3.4), 0)), class: "nf dash" }, g);
    const grp = mk("g", {}, g);
    p.needle = solid(grp); p.collar = solid(grp); p.head = solid(grp);
    p.tw = tween(p.r0, 380); p.drawn = NaN;
  }
  pins.sort((a, b) => a.k - b.k);

  function draw(p, z) {
    if (z === p.drawn) return;
    p.drawn = z;
    const [nr, ni] = rings(p.x - 0.8, p.y - 0.8, p.x + 0.8, p.y + 0.8, 0.8, 0.3);
    put(p.needle, prism(P, front, nr, ni, Math.max(0, z), z + NEED));
    const [cr, ci] = rings(p.x - 4.2, p.y - 4.2, p.x + 4.2, p.y + 4.2, 4.2, 1.2);
    put(p.collar, prism(P, front, cr, ci, z + NEED, z + NEED + 2));
    const h0 = z + NEED + 2, a = disc(p.x, p.y, 4.4), b = disc(p.x, p.y, 7.5), c = disc(p.x, p.y, 5.2);
    p.head.sil.setAttribute("d", poly(hull(ringAt(P, a, h0).concat(ringAt(P, b, h0 + 3.5), ringAt(P, b, h0 + 7.5), ringAt(P, c, h0 + 11)))));
    p.head.cr.setAttribute("d", open(ringAt(P, run(b, front), h0 + 5.5)));
  }

  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const p of pins) { draw(p, tval(p.tw, now)); if (!tdone(p.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);

  const centres = pins.map((p) => P(p.x, p.y, p.r0 + NEED + 6));
  function hit([sx, sy]) {
    let best = -1, bd = Infinity;
    centres.forEach((c, k) => { const d = Math.hypot(sx - c[0], sy - c[1]); if (d < 26 && d < bd) { bd = d; best = k; } });
    return best;
  }

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = pins[a >= 0 ? a : act >= 0 ? act : HOME];
    act = a;
    pins.forEach((p) => {
      const d = Math.hypot(p.x - from.x, p.y - from.y), on = a < 0 ? p.k === HOME : p.k === a;
      tset(p.tw, a < 0 ? p.r0 : p.k === a ? p.r0 + pull : p.r0 + pull * clamp(0.55 - d / 150, 0, 0.55), now, d * 0.6);
      p.head.sil.classList.toggle("hi", on);
      p.collar.sil.classList.toggle("hi", on);
    });
    read.textContent = a < 0 ? "rest" : "pin " + (a + 1);
    L.wake();
  }
  setActive(-1);

  // Pandora (9 Dec): scrolling pulls the pins up one after another across the map, west to east
  const ORDER = [5, 0, 3, 1, 4, 2];
  let over = false, sk = -1;
  bag.add(scroll((p) => { const i = Math.floor(((p - 0.15) / 0.5) * ORDER.length); sk = i < 0 ? -1 : ORDER[Math.min(ORDER.length - 1, i)]; if (!over) setActive(sk); }));
  bag.add(pointer(stage, { move: (p) => { const h = hit(p); over = h >= 0; setActive(over ? h : sk); }, leave: () => { over = false; setActive(sk); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { pull = clamp(v, 0, 32); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}

hairline({ name: "map-pins", means: "Push pins in a folded map: the pin under the pointer pulls up out of its hole, and the pins near it rise a little.", rules: [1, 2, 4, 6], scroll: true, range: [14, 22, 30], tour: [[170, 100], [250, 160], [150, 200], null], mount });
})();
