/* Liniqo Live scroll figures for the Who it's for page (licensed to the site owner via the Liniqo MCP; for their products and clients): Entrepreneurs rocket-launch, Real estate crane, High earners payment-flow. Sources unchanged. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, run, hull, poly, open, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const BX = 44, DR = 24, DZ = 4;
const disc = (r, n = 12) => rrect(-r, -r, r, r, r, n);
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rot = (ring, cx, cy, a) => ring.map((q) => {
  const c = Math.cos(a), s = Math.sin(a), u = q.u - cx, v = q.v - cy;
  return { u: cx + u * c - v * s, v: cy + u * s + v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c };
});

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let climb = value;
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-BX, -BX, -6], [BX, BX, -6], [BX, -BX, -6], [-BX, BX, -6], [0, 0, 112], [-31, 0, 100]], 200, 172);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 24;
  for (const t of [-BX, 0, BX]) fl.push(seg(P(t, -BX - X, -6), P(t, BX + X, -6)), seg(P(-BX - X, t, -6), P(BX + X, t, -6)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(-BX, -BX, BX, BX, 10, 2);
  put(solid(g), prism(P, front, br, bi, -6, 0));

  const [tr, ti] = rings(-38, -5, -28, 5, 1.6, 0.8);
  put(solid(g), prism(P, front, tr, ti, 0, 100));
  const lat = [];
  for (let z = 8; z < 96; z += 9) lat.push(seg(P(-28, -5, z), P(-28, 5, z + 9)), seg(P(-28, 5, z), P(-28, -5, z + 9)));
  mk("path", { d: lat.join(""), class: "nf lo" }, g);

  put(solid(g), prism(P, front, disc(DR, 14), disc(DR - 2, 14), 0, DZ));
  mk("path", { d: poly(ringAt(P, disc(13), DZ)), class: "nf dash" }, g);

  const PUFFS = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ a: rad(k * 45 + 20), r: 7 + (k % 3) * 2.5, el: mk("ellipse", { class: "lo" }, g) }));
  const arm = solid(g);
  const armRing = rrect(-28, -2, -11, 2, 1.5, 3), armIn = rrect(-27.2, -1.2, -11.8, 1.2, 0.8, 3);

  const finsBack = mk("g", {}, g);
  const flame = mk("path", { class: "hi" }, g), core = mk("path", { class: "hi nf" }, g);
  const bell = solid(g), body = solid(g), nose = solid(g);
  const seams = mk("path", { class: "nf lo" }, g);
  const win = mk("circle", { r: 2.2, class: "dot" }, g);
  const finsFront = mk("g", {}, g);
  const FINS = [[1, 0], [0, 1], [-1, 0], [0, -1]].map(([x, y]) => ({ x, y, el: null }));

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const lift = climb * Math.pow(ss(0.4, 0.92, q), 1.7);
    const fire = ss(0.24, 0.42, q), puff = ss(0.28, 0.62, q);
    const a = rad(82) * ss(0.16, 0.32, q);
    put(arm, prism(P, front, rot(armRing, -28, 0, -a), rot(armIn, -28, 0, -a), 52, 55));
    PUFFS.forEach((p, k) => {
      const out = 14 + puff * (20 + (k % 2) * 8), r = p.r * (0.3 + puff * 1.2) * (1 - 0.35 * ss(0.85, 1, q));
      const c = P(Math.cos(p.a) * out, Math.sin(p.a) * out, DZ + r * 0.5);
      p.el.setAttribute("cx", c[0].toFixed(2)); p.el.setAttribute("cy", c[1].toFixed(2));
      p.el.setAttribute("rx", (r * C.S).toFixed(2)); p.el.setAttribute("ry", (r * C.S * 0.8).toFixed(2));
      p.el.style.opacity = puff > 0.01 ? 1 : 0;
    });
    const z0 = DZ + 1 + lift, zb = z0 + 10, zt = zb + 58;
    const F = fire * (18 + 22 * ss(0.4, 0.8, q));
    flame.setAttribute("d", F > 0.5 ? poly(hull(ringAt(P, disc(7.5, 8), z0).concat([P(0, 0, z0 - F)]))) : "");
    core.setAttribute("d", F > 0.5 ? poly(hull(ringAt(P, disc(4, 8), z0).concat([P(0, 0, z0 - F * 0.6)]))) : "");
    put(bell, { sil: poly(hull(ringAt(P, disc(6), zb).concat(ringAt(P, disc(8.5), z0)))), crease: "" });
    put(body, { sil: poly(hull(ringAt(P, disc(10), zb).concat(ringAt(P, disc(10), zt)))), crease: open(ringAt(P, run(disc(10), front), zb + 2)) });
    put(nose, { sil: poly(hull(ringAt(P, disc(10), zt).concat([P(0, 0, zt + 24)]))), crease: open(ringAt(P, run(disc(10), front), zt)) });
    seams.setAttribute("d", [zb + 22, zb + 40].map((z) => open(ringAt(P, run(disc(10), front), z))).join(""));
    place(win, P(7.2, 7.2, zt - 10));
    finsBack.replaceChildren(); finsFront.replaceChildren();
    for (const f of FINS) {
      const pts = [[10, zb], [21, zb - 8], [21, zb + 2], [10, zb + 20]].map(([d, z]) => P(f.x * d, f.y * d, z));
      mk("path", { d: poly(pts), class: "sil" }, front({ nu: f.x, nv: f.y }) ? finsFront : finsBack);
    }
    const lit = fire > 0.5;
    body.sil.classList.toggle("hi", lit);
    win.setAttribute("class", lit ? "dot" : "dot m");
    read.textContent = lift > 2 ? "climb " + Math.round(lift) : fire > 0.1 ? "ignition" : "on the pad";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { climb = clamp(v, 80, 220); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "rocket-launch-scroll", means: "A rocket on its pad that launches as you scroll: the arm swings clear, the engine lights, smoke rolls out and it climbs out of the frame.", rules: [1, 3, 5, 8], scroll: true, range: [90, 150, 210], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, circ, poly, open, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rot = (ring, cx, cy, a) => ring.map((q) => {
  const c = Math.cos(a), s = Math.sin(a), u = q.u - cx, v = q.v - cy;
  return { u: cx + u * c - v * s, v: cy + u * s + v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c };
});
const MH = 100, MW = 6, JL = 96, CJ = 36, R0 = 64, BS = 18, LIFT = 60, A0 = rad(-4), SLING = 9;

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let swing = value;
  const C = Cam(45, 0.5, 1.5);
  const a1 = A0 + rad(105);
  fit(C, [[-16, -16, -5], [16, 16, -5], [0, 0, MH + 28], [JL * Math.cos(A0), JL * Math.sin(A0), MH + 8], [JL * Math.cos(a1), JL * Math.sin(a1), MH + 8],
    [R0 + BS, BS, 0], [R0 * Math.cos(a1) + BS, R0 * Math.sin(a1) + BS, 0], [-CJ, 0, MH], [0, -CJ, MH]], 200, 160);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const box = (cx, cy, h) => rings(cx - h, cy - h, cx + h, cy + h, 1.4, 0.8);

  const fl = [], X = 30;
  for (const t of [-16, 16]) fl.push(seg(P(t, -16 - X, -5), P(t, 16 + R0 + X, -5)), seg(P(-16 - X, t, -5), P(16 + R0 + X, t, -5)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const pick = [R0 * Math.cos(A0), R0 * Math.sin(A0)];
  mk("path", { d: poly(ringAt(P, rrect(pick[0] - BS / 2 - 4, pick[1] - BS / 2 - 4, pick[0] + BS / 2 + 4, pick[1] + BS / 2 + 4, 3, 3), 0)), class: "nf dash" }, g);
  const [fr, fi] = rings(-16, -16, 16, 16, 3, 1.4);
  put(solid(g), prism(P, front, fr, fi, -5, 0));
  const [mr, mi] = rings(-MW, -MW, MW, MW, 1, 0.6);
  put(solid(g), prism(P, front, mr, mi, 0, MH));
  const lat = [];
  for (let z = 2; z < MH - 4; z += 12) {
    lat.push(seg(P(MW, -MW, z), P(MW, MW, z + 12)), seg(P(MW, MW, z), P(MW, -MW, z + 12)));
    lat.push(seg(P(-MW, MW, z), P(MW, MW, z + 12)), seg(P(MW, MW, z), P(-MW, MW, z + 12)));
  }
  mk("path", { d: lat.join(""), class: "nf lo" }, g);

  const pallet = solid(g), stack = [solid(g), solid(g)];
  const stackTop = mk("path", { class: "nf lo" }, g);
  const target = mk("circle", { r: 1.8, class: "dot off" }, g);

  const cable = mk("path", { class: "nf" }, g);
  const sling = mk("path", { class: "nf lo" }, g);
  const hook = solid(g);
  const load = solid(g);
  const loadSeam = mk("path", { class: "nf lo" }, g);
  const weight = solid(g), cjib = solid(g);
  const slew = solid(g);
  put(slew, prism(P, front, circ(9, 24), circ(7.6, 24), MH, MH + 3));
  const trolley = solid(g);
  const jib = solid(g);
  const truss = mk("path", { class: "nf lo" }, g);
  const cab = solid(g);
  const apex = solid(g);
  put(apex, prism(P, front, rrect(-2, -2, 2, 2, 0.6, 2), null, MH + 3, MH + 28));
  const ties = mk("path", { class: "nf lo" }, g);
  const beacon = mk("circle", { r: 1.8, class: "dot m" }, g);
  place(beacon, P(0, 0, MH + 28));

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const aT = A0 + rad(swing), sx = R0 * Math.cos(aT), sy = R0 * Math.sin(aT), top = BS * 2 + 2;
    const [pr, pi] = rings(sx - BS / 2 - 3, sy - BS / 2 - 3, sx + BS / 2 + 3, sy + BS / 2 + 3, 1.6, 1);
    put(pallet, prism(P, front, pr, pi, 0, 2));
    stack.forEach((s, k) => { const [r, i] = box(sx, sy, BS / 2); put(s, prism(P, front, r, i, 2 + k * BS, 2 + (k + 1) * BS)); });
    stackTop.setAttribute("d", seg(P(sx - BS / 2, sy + BS / 2, 2 + BS), P(sx + BS / 2, sy + BS / 2, 2 + BS)));
    place(target, P(sx, sy, top));

    const up = ss(0.12, 0.32, q), turn = ss(0.34, 0.66, q), down = ss(0.68, 0.88, q);
    const a = A0 + rad(swing) * turn, ca = Math.cos(a), sa = Math.sin(a);
    const zb = LIFT * up - (LIFT - top) * down;
    const lx = R0 * ca, ly = R0 * sa, zt = zb + BS, hz = zt + SLING;
    cable.setAttribute("d", seg(P(lx, ly, MH), P(lx, ly, hz + 4)));
    const [hr, hi2] = box(lx, ly, 2.2);
    put(hook, prism(P, front, hr, hi2, hz, hz + 4));
    sling.setAttribute("d", [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => seg(P(lx, ly, hz), P(lx + u * (BS / 2 - 2), ly + v * (BS / 2 - 2), zt))).join(""));
    const [lr, li] = box(lx, ly, BS / 2);
    put(load, prism(P, front, lr, li, zb, zt));
    loadSeam.setAttribute("d", seg(P(lx - BS / 2, ly + BS / 2, zb + BS / 2), P(lx + BS / 2, ly + BS / 2, zb + BS / 2)) + seg(P(lx + BS / 2, ly + BS / 2, zb + BS / 2), P(lx + BS / 2, ly - BS / 2, zb + BS / 2)));

    const R = (ring) => rot(ring, 0, 0, a);
    put(weight, prism(P, front, R(rrect(-CJ, -6, -CJ + 11, 6, 1.4, 2)), R(rrect(-CJ + 1, -5, -CJ + 10, 5, 0.8, 2)), MH - 6, MH + 7));
    put(cjib, prism(P, front, R(rrect(-CJ + 6, -3, 0, 3, 1, 2)), null, MH + 3, MH + 7));
    put(trolley, prism(P, front, R(rrect(R0 - 4, -3.6, R0 + 4, 3.6, 1, 2)), null, MH - 1, MH + 3));
    put(jib, prism(P, front, R(rrect(-2, -3, JL, 3, 1.2, 2)), null, MH + 3, MH + 9));
    const side = Math.cos(a) - Math.sin(a) > 0 ? 3 : -3, tr = [];
    for (let u = 4, k = 0; u < JL - 4; u += 7, k++) {
      const p0 = [u * ca - side * sa, u * sa + side * ca], p1 = [(u + 7) * ca - side * sa, (u + 7) * sa + side * ca];
      tr.push(k % 2 ? seg(P(p0[0], p0[1], MH + 3.6), P(p1[0], p1[1], MH + 8.4)) : seg(P(p0[0], p0[1], MH + 8.4), P(p1[0], p1[1], MH + 3.6)));
    }
    truss.setAttribute("d", tr.join(""));
    put(cab, prism(P, front, R(rrect(2, 4, 12, 12, 1.4, 2)), R(rrect(2.8, 4.8, 11.2, 11.2, 0.8, 2)), MH + 3, MH + 12));
    const tip = (u) => P(u * ca, u * sa, MH + 9);
    ties.setAttribute("d", seg(P(0, 0, MH + 28), tip(JL * 0.62)) + seg(P(0, 0, MH + 28), tip(JL - 2)) + seg(P(0, 0, MH + 28), tip(-CJ + 6)));

    const air = zb > 0.5 && down < 0.999;
    load.sil.classList.toggle("hi", air);
    cable.setAttribute("class", air ? "nf hi" : "nf");
    jib.sil.classList.toggle("hi", turn > 0.001 && turn < 0.999);
    const placed = down > 0.999;
    target.setAttribute("class", placed ? "dot" : "dot off");
    beacon.setAttribute("class", air ? "dot" : "dot m");
    const txt = placed ? "placed" : zb < 0.5 ? "ready" : turn < 0.001 ? "hoisting" : turn < 0.999 ? "slewing" : "lowering";
    if (txt !== said) { said = txt; read.textContent = txt; }
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { swing = clamp(v, 60, 105); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "crane-scroll", means: "A tower crane that hoists a block as you scroll, swings its jib round and lowers the block onto a stack.", rules: [1, 3, 5, 8], scroll: true, range: [70, 90, 105], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, hull, poly, open, seg, rad, lerp, fillet,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;

const X0 = -88, X1 = 60, Y0 = -42, Y1 = 32, ZP = -5, TX0 = -82, TX1 = -50, TY0 = -20, TY1 = 10, TZ = 34;
const VX0 = 0, VX1 = 58, VY0 = -38, VY1 = 14, VZ = 52, DCX = 29, DCZ = 25, DR = 16, HX = DCX - DR - 2;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let arc = value;
  const C = Cam(45, 0.5, 2.31);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [-75, -5, 74], [HX, VY1 + 34, DCZ + DR], [VX0, VY0, VZ], [-20, -10, 92]], 200, 153);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const circle = (f, n = 24) => { const o = []; for (let k = 0; k < n; k++) o.push(f(rad(k * 360 / n))); return o; };
  const g = mk("g", {}, svg);

  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);

  const term = solid(g);
  box(term, TX0, TY0, TX1, TY1, 0, TZ, 4, 1.4);
  mk("path", { d: poly(fillet([P(-76, -6, TZ), P(-56, -6, TZ), P(-56, -4, TZ), P(-76, -4, TZ)], [1, 1, 1, 1])), class: "nf lo" }, g);
  const screen = mk("path", { d: poly(fillet([P(-78, TY1, 21), P(-54, TY1, 21), P(-54, TY1, 30), P(-78, TY1, 30)], [2, 2, 2, 2])), class: "nf lo" }, g);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) place(mk("circle", { r: 1.5, class: "dot off" }, g), P(-74 + c * 8, TY1, 15 - r * 4.5));
  const card = solid(g), stripe = mk("path", { class: "nf lo" }, g);

  const vault = solid(g);
  box(vault, VX0, VY0, VX1, VY1, 0, VZ, 5, 1.8);
  mk("path", { d: poly(circle((a) => P(DCX + (DR - 3) * Math.cos(a), VY1, DCZ + (DR - 3) * Math.sin(a)))), class: "nf lo" }, g);
  const bolts = [0, 1, 2].map((k) => { const d = mk("circle", { r: 1.7, class: "dot off" }, g); place(d, P(VX1, -24 + k * 12, VZ - 9)); return d; });
  const coin = solid(g);
  const door = mk("path", { class: "sil" }, g), doorIn = mk("path", { class: "nf lo" }, g);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;

  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const ins = ss(0.04, 0.2, q), paid = ss(0.2, 0.28, q), fly = ss(0.3, 0.66, q), shut = ss(0.7, 0.86, q);
    const cz = lerp(44, 16, ins);
    box(card, -76, -6, -56, -4, Math.max(TZ + 0.5, cz), cz + 26, 2.4, 0.6);
    stripe.setAttribute("d", seg(P(-76, -4, cz + 20), P(-56, -4, cz + 20)) + poly(fillet([P(-73, -4, cz + 10), P(-67, -4, cz + 10), P(-67, -4, cz + 15), P(-73, -4, cz + 15)], [1, 1, 1, 1])));
    card.sil.classList.toggle("hi", ins < 0.98);
    screen.setAttribute("class", paid > 0.5 && fly < 0.05 ? "nf hi" : "nf lo");
    const a = [-66, -5, TZ - 2], b = [DCX, VY1 + 10, DCZ], c = [DCX, VY1 - 6, DCZ];
    const u1 = Math.min(1, fly / 0.85), u2 = clamp((fly - 0.85) / 0.15, 0, 1);
    const x = u2 > 0 ? b[0] : lerp(a[0], b[0], u1), y = u2 > 0 ? lerp(b[1], c[1], u2) : lerp(a[1], b[1], u1), z = (u2 > 0 ? b[2] : lerp(a[2], b[2], u1)) + (u2 > 0 ? 0 : arc * Math.sin(Math.PI * u1));
    const showCoin = fly > 0.01 && y > VY1 + 0.5;
    coin.g.style.display = showCoin ? "" : "none";
    if (showCoin) {
      const f = circle((t) => P(x + 7 * Math.cos(t), y, z + 7 * Math.sin(t))), bk = circle((t) => P(x + 7 * Math.cos(t), y - 2.2, z + 7 * Math.sin(t)));
      put(coin, { sil: poly(hull(f.concat(bk))), crease: poly(circle((t) => P(x + 4.6 * Math.cos(t), y, z + 4.6 * Math.sin(t)), 18)) });
      coin.sil.classList.toggle("hi", fly < 1);
    }
    const th = rad(lerp(105, 0, shut)), dw = (r, t, o) => { const dx = DCX - HX + r * Math.cos(t); return P(HX + dx * Math.cos(th) - o * Math.sin(th), VY1 + 0.5 + dx * Math.sin(th) + o * Math.cos(th), DCZ + r * Math.sin(t)); };
    const dp = (r, t) => dw(r, t, 3);
    door.setAttribute("d", poly(hull(circle((t) => dw(DR, t, 0)).concat(circle((t) => dp(DR, t))))));
    const spokes = [0, 120, 240].map((d) => seg(dp(0, 0), dp(9, rad(d + 90)))).join("");
    doorIn.setAttribute("d", poly(circle((t) => dp(DR - 4, t))) + spokes);
    const locked = shut > 0.98;
    door.setAttribute("class", locked ? "hi" : "sil");
    doorIn.setAttribute("class", locked ? "nf hi" : "nf lo");
    vault.sil.classList.toggle("hi", false);
    bolts.forEach((d) => d.setAttribute("class", locked ? "dot" : "dot off"));
    read.textContent = locked ? "secured" : shut > 0 ? "closing" : fly > 0 ? "transfer" : paid > 0.5 ? "approved" : ins > 0 ? "card in" : "tap to pay";
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { arc = clamp(v, 30, 60); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "payment-flow-scroll", means: "A card that slides into a terminal as you scroll; a coin arcs from the terminal into an open vault, and the vault door swings shut.", rules: [1, 3, 5, 8], scroll: true, range: [32, 46, 60], mount });
})();
