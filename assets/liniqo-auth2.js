/* Liniqo Live figures for the portal sign-ins, Accept invite, Agreement and Team (licensed to the site owner via the
   Liniqo MCP; for their products and clients). Sources as given, plus an "lq-go" event so the page can drive them:
   key-unlock-scroll   : detail = 0..1 (fields filled -> unlocked on sign-in)          Client Portal sign-in
   two-factor          : detail = device index (0 phone, 1 fob, -1 rest)             Advisor sign-in, invite security step
   doc-approval-scroll : detail = 0..1 (read -> named -> agreed -> signed)            Agreement
   video-call-grid     : detail = tile index (-1 rest)                               Team
   Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, ringAt, run, poly, open, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid, pointer,
} = HL;
const BW = 30, BD = 12, BH = 54, SU = 19, LEG = 26, TUBE = 4.2, KZ = 24, REST = 34;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const back = (t) => { const c = 2.2; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let swing = value, ext = 0, hov = 0;
  const C = Cam(45, 0.5, 1.88);
  fit(C, [[-BW, -BD - 30, 0], [BW, BD, 0], [0, BD + REST + 58, KZ - 14], [-SU, 0, BH + LEG + SU + 20], [BW, -BD, 0]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 30;
  for (const t of [-BW - 8, BW + 8]) fl.push(seg(P(t, -BD - 8 - X, 0), P(t, BD + 8 + X, 0)));
  for (const t of [-BD - 8, BD + 8]) fl.push(seg(P(-BW - 8 - X, t, 0), P(BW + 8 + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(-BW, -BD, BW, BD, 7, 1.6);
  const body = solid(g);
  put(body, prism(P, front, br, bi, 0, BH));
  mk("path", { d: open(ringAt(P, run(br, front), BH - 9)) + open(ringAt(P, run(br, front), 7)), class: "nf lo" }, g);
  const hole = [];
  for (let k = 0; k <= 20; k++) { const a = rad(-60 + (300 * k) / 20); hole.push(P(Math.cos(a) * 4.2, BD, KZ + 4 + Math.sin(a) * 4.2)); }
  const keyhole = mk("path", { d: poly(hole.concat([P(-3.4, BD, KZ - 8), P(3.4, BD, KZ - 8)])), class: "sil" }, g);
  const led = mk("circle", { r: 2.4, class: "dot off" }, g);
  place(led, P(BW, BD - 6, BH - 16));
  mk("path", { d: seg(P(BW, -BD + 5, BH - 16), P(BW, BD - 10, BH - 16)), class: "nf lo" }, g);
  const sock = (x) => { const r = []; for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; r.push(P(x + Math.cos(a) * (TUBE + 1), Math.sin(a) * (TUBE + 1), BH)); } return poly(r); };
  mk("path", { d: sock(-SU) + sock(SU), class: "nf lo" }, g);
  const shackle = mk("path", { class: "sil" }, g), shine = mk("path", { class: "nf lo" }, g);
  const keyG = mk("g", {}, g);
  const kBack = mk("path", {}, keyG), bBack = mk("path", {}, keyG);
  const kFront = mk("path", { class: "sil" }, keyG), bFront = mk("path", { class: "sil" }, keyG), bHole = mk("path", { class: "nf" }, keyG);
  const sp = spring(0, { k: 18, c: 9, eps: 0.002 });
  let drawn = NaN;
  function band(pts, r) {
    const L = [], R = [];
    pts.forEach((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      L.push([p[0] - dy * r, p[1] + dx * r]); R.push([p[0] + dy * r, p[1] - dx * r]);
    });
    return { d: poly(L.concat(R.reverse())), L };
  }
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const ins = ss(0.14, 0.4, q), turn = ss(0.42, 0.56, q), pop = clamp((q - 0.56) / 0.12, 0, 1), sw = ss(0.66, 0.86, q);
    const lift = 18 * (pop > 0 ? back(pop) : 0), a = -rad(swing) * sw;
    const W3 = (u, z) => { const o = u + SU; return P(-SU + o * Math.cos(a), o * Math.sin(a), z + lift); };
    const zt = BH + LEG, pts = [];
    const rb = Math.max(BH - lift, BH - 6);
    for (let z = rb; z <= zt; z += 3) pts.push(W3(SU, z));
    for (let k = 0; k <= 24; k++) { const t = (k / 24) * Math.PI; pts.push(W3(SU * Math.cos(t), zt + SU * Math.sin(t))); }
    for (let z = zt; z >= BH - lift; z -= 3) pts.push(W3(-SU, z));
    pts.push(W3(-SU, BH - lift));
    const B = band(pts, TUBE * C.S);
    shackle.setAttribute("d", B.d);
    shine.setAttribute("d", open(band(pts, TUBE * C.S * 0.35).L.slice(2, -2)));
    const ty = BD + REST * (1 - ins) - 16 * ins, th = -rad(90) * turn;
    const Ux = Math.sin(th), Uz = Math.cos(th), Wx = Math.cos(th), Wz = -Math.sin(th);
    const K = (av, bv, w) => P(av * Ux + w * Wx, ty + bv, KZ + av * Uz + w * Wz);
    const bmin = Math.max(0, BD - ty);
    const shape = (w) => {
      const rect = (a0, a1, b0, b1) => (b1 <= Math.max(b0, bmin) ? "" : poly([K(a0, Math.max(b0, bmin), w), K(a1, Math.max(b0, bmin), w), K(a1, b1, w), K(a0, b1, w)]));
      return rect(-2.6, 2.6, 0, 34) + rect(-7.5, -2.6, 3, 6.5) + rect(-6, -2.6, 8, 11) + rect(-7.5, -2.6, 12.5, 16) + rect(-5, 5, 31, 35);
    };
    const bow = (w, r) => { const o = []; for (let k = 0; k < 32; k++) { const t = (k / 32) * Math.PI * 2; o.push(K(Math.cos(t) * r, 46 + Math.sin(t) * r, w)); } return poly(o); };
    kBack.setAttribute("d", shape(-1.8)); bBack.setAttribute("d", bow(-1.8, 12));
    kFront.setAttribute("d", shape(0)); bFront.setAttribute("d", bow(0, 12)); bHole.setAttribute("d", bow(0, 4.6));
    const lit = turn > 0.85;
    body.sil.classList.toggle("hi", lit);
    shackle.classList.toggle("hi", lit);
    keyhole.setAttribute("class", lit ? "hi" : "sil");
    kFront.setAttribute("class", ins > 0.02 ? "hi" : "sil"); bFront.setAttribute("class", ins > 0.02 ? "hi" : "sil");
    led.setAttribute("class", lit ? "dot" : "dot off");
    read.textContent = sw > 0.5 ? "open" : lit ? "unlocked" : turn > 0.05 ? "turning" : ins > 0.05 ? "key in" : "locked";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  // Pandora: the page sets how far along it is (lq-go 0..1); the pointer nearing the lock eases the key toward the keyhole
  const aim = () => { sp.t = Math.max(ext, hov); L.wake(); };
  const go = (e) => { ext = clamp(+e.detail, 0, 1); aim(); };
  const hole0 = P(0, BD, KZ);
  bag.add(pointer(stage, { move: ([x, y]) => { const d = Math.hypot(x - hole0[0], y - hole0[1]); hov = 0.4 * ss(150, 30, d); aim(); }, leave: () => { hov = 0; aim(); } }));
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  L.wake();
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { swing = clamp(v, 0, 110); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "key-unlock-scroll", means: "A padlock with its key in front: the key slides in and turns, the lock lights, and the shackle springs up and swings open.", rules: [1, 3, 5, 8], range: [40, 80, 110], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, circ, ringAt, poly, seg, unproj,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;
const PH = [0, 0, 44, 82, 5], FB = [62, 24, 88, 68, 7];
const REST = [0, 5];
const HOME = 1;
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value, ext = -1;
  const MX0 = -10, MY0 = -10, MX1 = 106, MY1 = 94;
  const C = Cam(45, 0.5, 1.82);
  fit(C, [[MX0, MY0, -4], [MX1, MY1, -4], [MX1, MY0, -4], [MX0, MY1, -4], [44, 0, 34]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 18;
  for (const t of [MX0, 53, MX1]) fl.push(seg(P(t, MY0 - X, -4), P(t, MY1 + X, -4)));
  for (const t of [MY0, 46, MY1]) fl.push(seg(P(MX0 - X, t, -4), P(MX1 + X, t, -4)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [mr, mi] = rings(MX0, MY0, MX1, MY1, 10, 2);
  put(solid(g), prism(P, front, mr, mi, -4, 0));
  const make = ([x0, y0, x1, y1, tk], r, k) => {
    mk("path", { d: poly(ringAt(P, rrect(x0, y0, x1, y1, r, 4), 0)), class: "nf dash" }, g);
    const grp = mk("g", {}, g), body = solid(grp), marks = mk("path", { class: "nf lo" }, grp);
    const cells = [0, 1, 2, 3, 4, 5].map(() => mk("circle", { r: k ? 1 : 1.5, class: "dot off" }, grp));
    const [ring, inner] = rings(x0, y0, x1, y1, r, 1.4);
    return { k, x0, y0, x1, y1, tk, ring, inner, body, marks, cells, tw: tween(REST[k], 420), drawn: NaN };
  };
  const phone = make(PH, 7, 0);
  mk("path", { d: poly(circ(9, 24).map((q) => P(75 + q.u, 77 + q.v, 0.4))) + poly(circ(7.6, 24).map((q) => P(75 + q.u, 77 + q.v, 0.4))), class: "nf" }, g);
  const fob = make(FB, 12, 1);
  const devs = [phone, fob];
  function draw(d, z) {
    if (z === d.drawn) return;
    d.drawn = z;
    const top = z + d.tk, at = (x, y) => P(x, y, top);
    put(d.body, prism(P, front, d.ring, d.inner, z, top));
    const m = [];
    if (d.k === 0) {
      m.push(poly(ringAt(P, rrect(4, 9, 40, 72, 3, 3), top)), seg(at(17, 4.5), at(27, 4.5)), seg(at(16, 77), at(28, 77)));
      for (let i = 0; i < 6; i++) m.push(poly(ringAt(P, rrect(8 + (i % 3) * 10, 30 + Math.floor(i / 3) * 12, 16 + (i % 3) * 10, 39 + Math.floor(i / 3) * 12, 1.8, 2), top)));
      d.cells.forEach((el, i) => place(el, at(12 + (i % 3) * 10, 34.5 + Math.floor(i / 3) * 12)));
    } else {
      m.push(poly(ringAt(P, rrect(66, 30, 84, 44, 2.5, 3), top)), poly(circ(4.2, 16).map((q) => at(75 + q.u, 54 + q.v))), poly(circ(2.6, 12).map((q) => at(75 + q.u, 63 + q.v))));
      d.cells.forEach((el, i) => place(el, at(68.5 + i * 2.6, 37)));
    }
    d.marks.setAttribute("d", m.join(""));
  }
  const L = register(stage, (_dt, now) => {
    let mv = false;
    for (const d of devs) { draw(d, tval(d.tw, now)); if (!tdone(d.tw, now)) mv = true; }
    return mv;
  });
  bag.add(L.unregister);
  function hit([sx, sy]) {
    for (const d of devs) {
      const [x, y] = unproj(C, sx, sy, REST[d.k] + d.tk);
      if (x > d.x0 - 8 && x < d.x1 + 8 && y > d.y0 - 8 && y < d.y1 + 8) return d.k;
    }
    return -1;
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now();
    act = a;
    for (const d of devs) {
      tset(d.tw, a < 0 ? REST[d.k] : d.k === a ? lift : 0, now, d.k === a ? 0 : 60);
      const lit = a < 0 ? d.k === HOME : d.k === a;
      d.body.sil.classList.toggle("hi", lit);
      d.cells.forEach((el) => el.setAttribute("class", lit ? "dot" : "dot off"));
    }
    read.textContent = a < 0 ? "rest" : a ? "fob" : "phone";
    L.wake();
  }
  setActive(-1);
  const go = (e) => { ext = +e.detail; setActive(ext); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(ext) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { lift = clamp(v, 0, 34); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}
hairline({ name: "two-factor", means: "A phone and a token fob, the two places a second factor lives: the one under the pointer lifts and shows its code.", rules: [1, 4, 5, 10], range: [12, 20, 30], tour: [[150, 170], [250, 175], null], mount });
})();

(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const DW = 24, DL = 32, ST = [-40, 6, 52], SDX = [-14, 0, 14], SY = 21, AZ = 52, PY = -42;
const KEY = [[0, -76], [0.12, -26], [0.26, -26], [0.38, 6], [0.52, 6], [0.64, 38], [1, 38]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x, y, n = 10) => rrect(x - r, y - r, x + r, y + r, r, n);
const docX = (q) => { for (let k = 1; k < KEY.length; k++) if (q <= KEY[k][0]) return lerp(KEY[k - 1][1], KEY[k][1], ss(KEY[k - 1][0], KEY[k][0], q)); return 38; };
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let hang = value;
  const C = Cam(45, 0.5, 2.18);
  fit(C, [[-76 - DW, -DL, 0], [-76 - DW, DL, 0], [38 + DW, DL, 0], [56, PY - 4, 0], [-40, PY - 4, AZ + 6], [56, SY, AZ + 6]], 205, 155);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  mk("path", { d: [-DL - 6, DL + 6].map((y) => seg(P(-106, y, 0), P(-70, y, 0)) + seg(P(48, y, 0), P(70, y, 0))).join(""), class: "nf dash" }, g);
  ST.forEach((x) => {
    box(solid(g), x - 3.5, PY - 3.5, x + 3.5, PY + 3.5, 0, AZ + 6, 2, 0.8);
    box(solid(g), x - 3, PY - 3, x + 3, SY + 3, AZ, AZ + 6, 2, 0.8);
  });
  const doc = mk("g", {}, g), ds = solid(doc), rules_ = mk("path", { class: "nf lo" }, doc);
  const rings_ = [0, 1, 2].map(() => ({ o: mk("path", { class: "nf dash" }, doc), s: mk("path", { class: "nf lo" }, doc) }));
  const stamps = ST.map(() => ({ neck: solid(g), head: solid(g) }));
  const sp = spring(0, { k: 14, c: 8, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const x = docX(q), zt = 2;
    box(ds, x - DW, -DL, x + DW, DL, 0, zt, 2.5, 0.8);
    const L = (a, b, yy) => seg(P(x + a, yy, zt), P(x + b, yy, zt));
    rules_.setAttribute("d", L(-16, 4, -25) + L(-16, -4, -20) + L(-16, 16, -12) + L(-16, 12, -7) + L(-16, 16, -2) + L(-16, 8, 3) + L(-16, 14, 8));
    let pressing = -1, sealed = 0;
    ST.forEach((sx, k) => {
      const a = KEY[2 * k + 1][0] + 0.01, dn = ss(a, a + 0.05, q) - ss(a + 0.07, a + 0.12, q), done = q > a + 0.06;
      const hz = lerp(zt + hang, zt, dn), st = stamps[k];
      put(st.head, prism(P, front, disc(6, sx, SY), disc(4.8, sx, SY), hz, hz + 5));
      put(st.neck, prism(P, front, disc(2.2, sx, SY, 6), disc(1.4, sx, SY, 6), hz + 5, AZ));
      if (dn > 0.5) pressing = k;
      const cx = x + SDX[k], cy = SY, ring = (r, n = 18) => { const o = []; for (let i = 0; i < n; i++) o.push(P(cx + r * Math.cos(rad(i * 360 / n)), cy + r * Math.sin(rad(i * 360 / n)), zt)); return o; };
      rings_[k].o.setAttribute("d", poly(ring(6)));
      rings_[k].o.setAttribute("class", done ? "nf lo" : "nf dash");
      rings_[k].s.setAttribute("d", done ? poly(ring(3, 12)) + open([P(cx - 1.6, cy, zt), P(cx - 0.2, cy + 1.5, zt), P(cx + 1.8, cy - 1.6, zt)]) : "");
      if (done) sealed++;
    });
    const fin = sealed === 3 && q > 0.82;
    stamps.forEach((st, k) => st.head.sil.classList.toggle("hi", k === pressing));
    ds.sil.classList.toggle("hi", pressing < 0);
    read.textContent = fin ? "approved" : pressing >= 0 ? "signing " + (pressing + 1) + "/3" : sealed ? sealed + "/3 signed" : "draft";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  const go = (e) => { sp.t = clamp(+e.detail, 0, 1); L.wake(); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  L.wake();
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hang = clamp(v, 18, 40); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "doc-approval-scroll", means: "A document that moves past three sign-off stations, each stamp pressing a seal into its foot until it is approved.", rules: [1, 3, 5, 8], range: [18, 28, 40], mount });
})();

(function(){
const {
  Cam, clamp, fit, hull, proj, rings, rrect, run, poly, open, seg, rad, facing, prism,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;
const TW = 30, TH = 22, G = 5, PW = 3 * TW + 4 * G, PH = 3 * TH + 4 * G, PD = 6, ZB = 22, TK = 3;
const REST = [2, 0, 5, 0, 10, 1, 3, 0, 2];
const HOME = 4;
function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let pop = value, ext = -1;
  const C = Cam(45, 0.5, 1.56);
  fit(C, [[-10, -22, 0], [PW + 10, 30, 0], [PW + 10, -22, 0], [-10, 30, 0], [0, PD + TK + 30, ZB + PH], [PW, 0, ZB + PH]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const boxY = (x0, x1, z0, z1, yA, yB, r) => {
    const ring = rrect(x0, z0, x1, z1, r, 4), inner = rrect(x0 + 1, z0 + 1, x1 - 1, z1 - 1, r - 1, 4);
    const at = (rg, y) => rg.map((q) => P(q.u, y, q.v));
    return { sil: poly(hull(at(ring, yA).concat(at(ring, yB)))), crease: open(at(run(inner, (q) => q.nu + q.nv > -0.3), yB)) };
  };
  const fl = [], X = 20;
  for (let c = 0; c <= 3; c++) { const t = G / 2 + c * (TW + G); fl.push(seg(P(t, -22 - X, 0), P(t, 30 + X, 0))); }
  for (const t of [-22, 0, 30]) fl.push(seg(P(-10 - X, t, 0), P(PW + 10 + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [fr, fi] = rings(PW / 2 - 34, -22, PW / 2 + 34, 24, 10, 2);
  put(solid(g), prism(P, front, fr, fi, 0, 4));
  const [nr, ni] = rings(PW / 2 - 9, -6, PW / 2 + 9, 0, 3, 1);
  put(solid(g), prism(P, front, nr, ni, 4, ZB));
  put(solid(g), boxY(0, PW, ZB, ZB + PH, -PD, 0, 6));
  const tiles = [];
  for (let col = 0; col < 3; col++) for (let row = 2; row >= 0; row--) {
    const k = row * 3 + col, x0 = G + col * (TW + G), z0 = ZB + G + (2 - row) * (TH + G);
    mk("path", { d: poly(rrect(x0, z0, x0 + TW, z0 + TH, 3, 3).map((q) => P(q.u, 0, q.v))), class: "nf dash" }, g);
    const grp = mk("g", {}, g), body = solid(grp), face = mk("path", { class: "nf lo" }, grp);
    const mic = mk("circle", { r: 1.2, class: "dot off" }, grp);
    tiles[k] = { k, row, col, x0, z0, body, face, mic, tw: tween(REST[k], 380), drawn: NaN };
  }
  function draw(t, y) {
    if (y === t.drawn) return;
    t.drawn = y;
    const yf = y + TK, cx = t.x0 + TW / 2;
    put(t.body, boxY(t.x0, t.x0 + TW, t.z0, t.z0 + TH, y, yf, 3));
    const head = [], sh = [];
    for (let i = 0; i <= 16; i++) head.push(P(cx + 3.6 * Math.cos(rad(i * 22.5)), yf, t.z0 + 13 + 3.6 * Math.sin(rad(i * 22.5))));
    for (let i = 0; i <= 8; i++) sh.push(P(cx + 8 * Math.cos(rad(i * 22.5)), yf, t.z0 + 2 + 5.5 * Math.sin(rad(i * 22.5))));
    t.face.setAttribute("d", poly(head) + open(sh));
    place(t.mic, P(t.x0 + 4, yf, t.z0 + 4));
  }
  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const t of tiles) { draw(t, tval(t.tw, now)); if (!tdone(t.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);
  const centres = tiles.map((t) => P(t.x0 + TW / 2, REST[t.k] + TK, t.z0 + TH / 2));
  function hit([sx, sy]) {
    let best = -1, bd = 26;
    centres.forEach((c, k) => { const d = Math.hypot(sx - c[0], sy - c[1]); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), f = tiles[a >= 0 ? a : act >= 0 ? act : HOME];
    act = a;
    for (const t of tiles) {
      const d = Math.abs(t.row - f.row) + Math.abs(t.col - f.col);
      tset(t.tw, a < 0 ? REST[t.k] : t.k === a ? pop : REST[t.k] + pop * clamp(0.38 - d * 0.16, 0, 0.38), now, d * 30);
      const lit = a < 0 ? t.k === HOME : t.k === a;
      t.body.sil.classList.toggle("hi", lit);
      t.mic.setAttribute("class", lit ? "dot" : t.k % 3 === 1 ? "dot m" : "dot off");
    }
    read.textContent = a < 0 ? "rest" : "tile " + (a + 1);
    L.wake();
  }
  setActive(-1);
  const go = (e) => { ext = +e.detail; setActive(ext); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));
  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(ext) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { pop = clamp(v, 0, 30); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}
hairline({ name: "video-call-grid", means: "A video call as a grid of tiles on a screen: the tile under the pointer comes forward, the ones round it less.", rules: [1, 2, 3, 4], range: [10, 18, 28], tour: [[150, 110], [210, 150], [260, 200], null], mount });
})();
