/* Liniqo Live scroll figures for the Pandora Model cards (licensed to the site owner via the Liniqo MCP; for their
   products and clients): data-pipeline-scroll (Assess), chat-stack-scroll (Advise), roadmap-scroll (Plan),
   dashboard-bars-scroll (Project), doc-approval-scroll (Act), inbox-zero-scroll (File). Needs liniqo-kernel.js. */

/* ---------- data-pipeline-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, circ, ringAt, run, poly, open, seg,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const PZ = 8, PRAD = 3.6, DBX = 70, DBY = -4, DR = 26, TIER = 12, TG = 2.5, NT = 4, MAXM = 3;
const SRC = [-38, 0, 38];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function rounded(pts, r) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], p = pts[i], b = pts[i + 1];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const p1 = [p[0] + (a[0] - p[0]) / la * r, p[1] + (a[1] - p[1]) / la * r], p2 = [p[0] + (b[0] - p[0]) / lb * r, p[1] + (b[1] - p[1]) / lb * r];
    for (let k = 0; k <= 8; k++) { const s = k / 8, w = 1 - s; out.push([w * w * p1[0] + 2 * w * s * p[0] + s * s * p2[0], w * w * p1[1] + 2 * w * s * p[1] + s * s * p2[1]]); }
  }
  out.push(pts[pts.length - 1]);
  return out;
}
const measure = (pts) => { const c = [0]; for (let k = 1; k < pts.length; k++) c.push(c[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return c; };
function at(pts, cum, d) {
  let k = 1;
  while (k < pts.length - 1 && cum[k] < d) k++;
  const u = clamp((d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1), 0, 1);
  return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u];
}
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let m = value;
  const C = Cam(45, 0.5, 1.52);
  const X0 = -92, X1 = 104, Y0 = -52, Y1 = 50;
  fit(C, [[X0, Y0, -5], [X1, Y1, -5], [X1, Y0, -5], [X0, Y1, -5], [DBX, DBY, NT * (TIER + TG) + 4]], 200, 172);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 18;
  for (const t of [Y0, 0, Y1]) fl.push(seg(P(X0 - X, t, -5), P(X1 + X, t, -5)));
  for (const t of [X0, -4, DBX, X1]) fl.push(seg(P(t, Y0 - X, -5), P(t, Y1 + X, -5)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  put(solid(g), prism(P, front, ...rings(X0, Y0, X1, Y1, 10, 2), -5, 0));
  const band = (pts) => {
    const sp = pts.map(([x, y]) => P(x, y, PZ)), L = [], R = [], r = PRAD * C.S;
    sp.forEach((p, k) => {
      const a = sp[Math.max(0, k - 1)], b = sp[Math.min(sp.length - 1, k + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      L.push([p[0] - dy * r, p[1] + dx * r]); R.push([p[0] + dy * r, p[1] - dx * r]);
    });
    return poly(L.concat(R.reverse()));
  };
  const pipeEl = (pts) => { const el = mk("path", { d: band(pts), class: "" }, g); mk("path", { d: open(pts.map(([x, y]) => P(x, y, PZ + PRAD * 0.55))), class: "nf lo" }, g); return el; };
  const legs = [
    rounded([[-60, -38], [-4, -38], [-4, -11]], 10),
    [[-60, 0], [-14, 0]],
    rounded([[-60, 38], [-4, 38], [-4, 11]], 10),
  ];
  const sources = SRC.map((y) => {
    const s = solid(g);
    put(s, prism(P, front, ...rings(-82, y - 10, -60, y + 10, 3, 1.2), 0, 24));
    mk("path", { d: [8, 13, 18].map((z) => seg(P(-78, y + 10, z), P(-66, y + 10, z))).join(""), class: "nf lo" }, g);
    const led = mk("circle", { r: 2.1, class: "dot off" }, g);
    place(led, P(-60, y - 5, 18));
    return { s, led };
  });
  const pipes = [];
  pipes[0] = pipeEl(legs[0]);
  pipes[1] = pipeEl(legs[1]);
  const backLayer = mk("g", {}, g);
  const hub = solid(g);
  put(hub, prism(P, front, ...rings(-14, -11, 6, 11, 3, 1.2), 0, 20));
  mk("path", { d: poly(ringAt(P, circ(5, 20).map((q) => ({ u: q.u - 4, v: q.v, nu: q.nu, nv: q.nv })), 20)), class: "nf lo" }, g);
  pipes[2] = pipeEl(legs[2]);
  const mainPts = [[6, 0], [DBX - 10, 0]];
  const main = pipeEl(mainPts);
  const frontLayer = mk("g", {}, g);
  const tiers = [];
  for (let k = 0; k < NT; k++) {
    const z0 = k * (TIER + TG), s = solid(g);
    put(s, prism(P, front, circ(DR, 48).map((q) => ({ u: q.u + DBX, v: q.v + DBY, nu: q.nu, nv: q.nv })), circ(DR - 2, 48).map((q) => ({ u: q.u + DBX, v: q.v + DBY, nu: q.nu, nv: q.nv })), z0, z0 + TIER));
    const led = mk("circle", { r: 2.1, class: "dot off" }, g);
    place(led, P(DBX + DR * 0.7071, DBY + DR * 0.7071, z0 + TIER / 2));
    tiers.push({ s, led, on: null });
  }
  const routes = legs.map((leg) => {
    const pts = leg.concat([[-4, 0]]).concat(mainPts).concat([[DBX - DR * 0.4, 0]]);
    return { pts, cum: measure(pts) };
  });
  const packets = [];
  for (let k = 0; k < 3 * MAXM; k++) { const el = mk("g", {}, backLayer); packets.push({ el, s: solid(el) }); }
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const n = 3 * m, dur = 0.26, t0 = 0.14, gap = n > 1 ? (0.84 - dur - t0) / (n - 1) : 0;
    let arrived = 0;
    const busy = [false, false, false], ahead = [];
    packets.forEach((pk, i) => {
      if (i >= n) { pk.el.style.display = "none"; return; }
      const src = i % 3, R = routes[src], u = clamp((q - t0 - i * gap) / dur, 0, 1);
      if (u >= 1) arrived++;
      if (u <= 0 || u >= 1) { pk.el.style.display = "none"; return; }
      busy[src] = true;
      const d = u * R.cum[R.cum.length - 1], [x, y] = at(R.pts, R.cum, d);
      const inHub = x > -14 && x < 6 && Math.abs(y) < 11;
      if (inHub) { pk.el.style.display = "none"; return; }
      pk.el.style.display = "";
      const late = src === 2 || x > 5;
      (late ? frontLayer : backLayer).appendChild(pk.el);
      if (late) ahead.push([x + y, pk.el]);
      put(pk.s, prism(P, front, ...rings(x - 4, y - 4, x + 4, y + 4, 1.4, 0.7), PZ - 4, PZ + 4));
      pk.s.sil.setAttribute("class", "sil hi");
    });
    ahead.sort((a, b) => a[0] - b[0]).forEach(([, el]) => frontLayer.appendChild(el));
    sources.forEach((s, k) => { s.led.setAttribute("class", busy[k] ? "dot" : "dot off"); });
    const flowing = busy.some(Boolean);
    hub.sil.classList.toggle("hi", flowing);
    pipes.forEach((el, k) => el.setAttribute("class", busy[k] ? "hi" : ""));
    main.setAttribute("class", flowing ? "hi" : "");
    const fill = n ? arrived / n : 0;
    tiers.forEach((t, k) => {
      const on = fill >= (k + 1) / NT - 1e-6;
      if (on !== t.on) { t.on = on; t.s.sil.classList.toggle("hi", on); t.led.setAttribute("class", on ? "dot" : "dot off"); }
    });
    read.textContent = fill >= 1 ? "loaded" : flowing ? "streaming " + Math.round(fill * 100) + "%" : "idle";
  }
  const L = register(stage, (dt) => { const mv = stepS(sp, dt); draw(sp.x); return mv; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { m = clamp(Math.round(v), 1, MAXM); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "data-pipeline-scroll", means: "Three sources piped through a junction into a database: as you scroll, packets stream down the pipes and the database tiers light from the bottom up as it fills.", rules: [1, 3, 5, 8], scroll: true, range: [1, 2, 3], mount });
})();

/* ---------- chat-stack-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, rings, rrect, ringAt, run, hull, poly, open, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid, prism, proj,
} = HL;
const PW = 29, PL = 52, PH = 6, BX = 42, BY = 66, ZP = -6, N = 6, REST = 2, BW = 46, BD = 28, BT = 5, LEAN = 1.5, SX = 13;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const back = (t) => { if (t <= 0) return 0; if (t >= 1) return 1; const c = 1.9, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let gap = value;
  const C = Cam(45, 0.5, 1.85);
  fit(C, [[-BX, -BY, ZP], [BX, BY, ZP], [BX, -BY, ZP], [-BX, BY, ZP], [0, -LEAN * (N - 1) - BD / 2, PH + 8 + 19 * (N - 1) + BT]], 200, 163);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 20;
  for (const t of [-BX, BX]) fl.push(seg(P(t, -BY - X, ZP), P(t, BY + X, ZP)));
  for (const t of [-BY, BY]) fl.push(seg(P(-BX - X, t, ZP), P(BX + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [pr, pi] = rings(-BX, -BY, BX, BY, 9, 2);
  put(solid(g), prism(P, front, pr, pi, ZP, 0));
  const [hr, hi] = rings(-PW, -PL, PW, PL, 8, 1.4);
  put(solid(g), prism(P, front, hr, hi, 0, PH));
  mk("path", { d: poly(ringAt(P, rrect(-PW + 3.5, -PL + 3.5, PW - 3.5, PL - 3.5, 5.5, 4), PH)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(-7, -PL + 5.5, 7, -PL + 9.5, 2, 3), PH)) + seg(P(-8, PL - 7, PH), P(8, PL - 7, PH)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(-BW / 2 - SX, -BD / 2, BW / 2 + SX, BD / 2, 7, 4), PH)), class: "nf dash" }, g);
  const bubbles = [];
  for (let i = N - 1; i >= 0; i--) {
    const el = solid(g), text = mk("path", { class: "nf lo" }, el.g);
    bubbles[i] = { i, side: i % 2 ? 1 : -1, el, text, w: [0.62, 0.9, 0.48, 0.78, 0.7, 0.55][i] };
  }
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const pop = bubbles.map((b) => (b.i < REST ? 1 : clamp((q - (0.2 + (b.i - REST) * 0.15)) / 0.13, 0, 1)));
    const count = pop.reduce((a, v) => a + ss(0, 0.6, v), 0);
    let newest = 0;
    for (const b of bubbles) {
      const t = pop[b.i];
      b.el.g.style.display = t > 0 ? "" : "none";
      if (t <= 0) continue;
      newest = Math.max(newest, b.i);
      const level = count - 1 - b.i - (1 - ss(0, 0.6, t));
      const s = 0.25 + 0.75 * back(t);
      const z0 = PH + 8 + Math.max(0, level) * gap - (1 - t) * 6, z1 = z0 + BT;
      const cx = b.side * SX * 0.75, cy = -b.side * SX * 0.75 - LEAN * Math.max(0, level), hw = (BW / 2) * s, hd = (BD / 2) * s;
      const ring = rrect(cx - hw, cy - hd, cx + hw, cy + hd, 7 * s, 4), inner = rrect(cx - hw + 1.2, cy - hd + 1.2, cx + hw - 1.2, cy + hd - 1.2, Math.max(0.5, 7 * s - 1.2), 4);
      const tx = cx + b.side * (hw + 1), ty = cy + hd + 4 * s, tail = [P(tx, ty, z0), P(tx, ty, z1)];
      b.el.sil.setAttribute("d", poly(hull(ringAt(P, ring, z0).concat(ringAt(P, ring, z1), tail))));
      b.el.cr.setAttribute("d", open(ringAt(P, run(inner, front), z1)));
      const L = (BW - 12) * s, x0 = cx - L / 2;
      b.text.setAttribute("d", seg(P(x0, cy - 4 * s, z1), P(x0 + L, cy - 4 * s, z1)) + seg(P(x0, cy + 3 * s, z1), P(x0 + L * b.w, cy + 3 * s, z1)));
    }
    for (const b of bubbles) {
      const on = b.i === newest;
      b.el.sil.classList.toggle("hi", on);
      b.text.setAttribute("class", on ? "nf hi" : "nf lo");
    }
    read.textContent = newest + 1 + " messages";
  }
  const L2 = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L2.unregister);
  bag.add(scroll((p) => { sp.t = p; L2.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { gap = clamp(v, 12, 20); drawn = NaN; L2.wake(); }, destroy: bag.dispose };
}
hairline({ name: "chat-stack-scroll", means: "A phone lying on a plate where chat bubbles pop up out of the screen one at a time, alternating sides, and stack into a climbing tower as you scroll.", rules: [1, 3, 5, 8], scroll: true, range: [14, 18, 20], mount });
})();

/* ---------- roadmap-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, hull, poly, open, seg, rad,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const BX = 76, AL = 88, RW = 7.5, MILES = [0.17, 0.38, 0.6, 0.8, 1];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, n = 10) => rrect(-r, -r, r, r, r, n);
const shift = (ring, x, y) => ring.map((q) => ({ u: q.u + x, v: q.v + y, nu: q.nu, nv: q.nv }));
const W = (a, b) => [(a + b) * Math.SQRT1_2, (b - a) * Math.SQRT1_2];
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let amp = value;
  const C = Cam(45, 0.5, 1.64);
  fit(C, [[-BX, -BX, -6], [BX, BX, -6], [BX, -BX, -6], [-BX, BX, -6], [-BX * 0.3, -BX * 0.3, 44]], 200, 176);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 20;
  for (const t of [-BX, 0, BX]) fl.push(seg(P(t, -BX - X, -6), P(t, BX + X, -6)), seg(P(-BX - X, t, -6), P(BX + X, t, -6)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(-BX, -BX, BX, BX, 10, 2);
  put(solid(g), prism(P, front, br, bi, -6, 0));
  const road = mk("path", { class: "road" }, g), mid = mk("path", { class: "nf dash" }, g), trail = mk("path", { class: "nf hi" }, g);
  const startPad = mk("path", { class: "nf lo" }, g), finish = mk("path", { class: "nf" }, g);
  const things = mk("g", {}, g);
  let pts = [], cum = [], tot = 1;
  const at = (t) => { const a = -AL + 2 * AL * t, b = amp * Math.sin(t * Math.PI * 3); return W(a, b); };
  const N = 120;
  function layout() {
    pts = []; cum = [0];
    for (let k = 0; k <= N; k++) pts.push(at(k / N));
    for (let k = 1; k <= N; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
    tot = cum[N];
    const L = [], Rr = [];
    pts.forEach((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(N, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy);
      const nx = -dy / l, ny = dx / l;
      L.push(P(p[0] + nx * RW, p[1] + ny * RW, 0)); Rr.push(P(p[0] - nx * RW, p[1] - ny * RW, 0));
    });
    road.setAttribute("d", poly(L.concat(Rr.reverse())));
    mid.setAttribute("d", open(pts.map((p) => P(p[0], p[1], 0))));
    const s = pts[0];
    startPad.setAttribute("d", poly(ringAt(P, shift(disc(11, 8), s[0], s[1]), 0)));
    const e = pts[N], e0 = pts[N - 2], dx = e[0] - e0[0], dy = e[1] - e0[1], l = Math.hypot(dx, dy);
    finish.setAttribute("d", seg(P(e[0] - dy / l * RW * 1.4, e[1] + dx / l * RW * 1.4, 0), P(e[0] + dy / l * RW * 1.4, e[1] - dx / l * RW * 1.4, 0)));
    for (const m of miles) {
      const c = at(m.t), c2 = at(Math.min(1, m.t + 0.01)), c1 = at(Math.max(0, m.t - 0.01));
      let nx = -(c2[1] - c1[1]), ny = c2[0] - c1[0]; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;
      if (nx + ny > 0) { nx = -nx; ny = -ny; }
      m.x = c[0] + nx * (RW + 9); m.y = c[1] + ny * (RW + 9);
    }
    for (const m of miles) drawMile(m);
  }
  function along(f) {
    const d = clamp(f, 0, 1) * tot;
    let k = 1;
    while (k < N && cum[k] < d) k++;
    const u = (d - cum[k - 1]) / (cum[k] - cum[k - 1] || 1);
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u, k, u];
  }
  const TREES = [W(-22, -62), W(54, -46), W(-42, 58), W(4, 66), W(42, 58)];
  const trees = TREES.map(([x, y]) => {
    const el = mk("g", {}, things);
    mk("path", { d: poly(ringAt(P, shift(disc(6, 6), x, y), 0)), class: "nf dash" }, el);
    mk("path", { d: seg(P(x, y, 0), P(x, y, 6)), class: "nf" }, el);
    mk("path", { d: poly(hull(ringAt(P, shift(disc(7, 8), x, y), 6).concat([P(x, y, 25)]))), class: "sil" }, el);
    mk("path", { d: open(ringAt(P, shift(disc(4, 8), x, y), 14).filter((_, k, a) => k >= a.length * 0.12 && k <= a.length * 0.55)), class: "nf lo" }, el);
    return { el, d: x + y };
  });
  const miles = MILES.map((t, i) => {
    const el = mk("g", {}, things), last = i === MILES.length - 1;
    return { t, last, el, post: solid(el), flag: mk("path", {}, el), lines: mk("path", { class: "nf lo" }, el), light: mk("circle", { r: 2.4, class: "dot off" }, el), x: 0, y: 0, d: 0, on: null };
  });
  function drawMile(m) {
    const h = m.last ? 40 : 30, fw = m.last ? 20 : 15, fh = m.last ? 12 : 9, x = m.x, y = m.y;
    put(m.post, prism(P, front, ...rings(x - 1.6, y - 1.6, x + 1.6, y + 1.6, 0.8, 0.5), 0, h));
    m.flag.setAttribute("d", poly([P(x + 1.6, y, h - 1), P(x + 1.6 + fw, y, h - 1), P(x + 1.6 + fw - (m.last ? 0 : 4), y, h - 1 - fh / 2), P(x + 1.6 + fw, y, h - 1 - fh), P(x + 1.6, y, h - 1 - fh)]));
    const ln = [];
    if (m.last) for (let k = 1; k < 4; k++) { const xx = x + 1.6 + (fw * k) / 4; ln.push(seg(P(xx, y, h - 1), P(xx, y, h - 1 - fh))); }
    else ln.push(seg(P(x + 4, y, h - 4), P(x + 10, y, h - 4)), seg(P(x + 4, y, h - 7), P(x + 8, y, h - 7)));
    m.lines.setAttribute("d", ln.join(""));
    place(m.light, P(x, y, h + 3));
    m.d = x + y;
  }
  const pinG = mk("g", {}, things);
  const shadow = mk("ellipse", { class: "nf lo" }, pinG);
  const pin = mk("path", { class: "sil" }, pinG), eye = mk("ellipse", { class: "" }, pinG), pupil = mk("circle", { r: 3, class: "dot" }, pinG);
  layout();
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const f = ss(0.14, 0.88, q);
    const [x, y, k, u] = along(f);
    const hop = 3 * Math.abs(Math.sin(f * Math.PI * 9));
    const hz = 26 + hop, hr = 8.5;
    const c = P(x, y, hz), tipP = P(x, y, hop);
    const cr = [];
    for (let j = 0; j < 24; j++) { const a = (j / 24) * Math.PI * 2; cr.push([c[0] + Math.cos(a) * hr * C.S, c[1] + Math.sin(a) * hr * C.S]); }
    pin.setAttribute("d", poly(hull(cr.concat([tipP]))));
    eye.setAttribute("cx", c[0].toFixed(2)); eye.setAttribute("cy", c[1].toFixed(2));
    eye.setAttribute("rx", (4.4 * C.S).toFixed(2)); eye.setAttribute("ry", (4.4 * C.S).toFixed(2));
    place(pupil, c);
    const g0 = P(x, y, 0);
    shadow.setAttribute("cx", g0[0].toFixed(2)); shadow.setAttribute("cy", g0[1].toFixed(2));
    shadow.setAttribute("rx", (7 * C.S).toFixed(2)); shadow.setAttribute("ry", (7 * C.S * 0.5).toFixed(2));
    pin.classList.toggle("hi", f > 0.01);
    const tr = pts.slice(0, k).map((p) => P(p[0], p[1], 0)).concat([g0]);
    trail.setAttribute("d", f > 0.002 ? open(tr) : "");
    let passed = 0;
    for (const m of miles) {
      const on = f >= m.t - 0.012;
      if (on) passed++;
      if (on !== m.on) {
        m.on = on;
        m.flag.setAttribute("class", on ? "hi" : "");
        m.lines.setAttribute("class", on ? "nf hi" : "nf lo");
        m.light.setAttribute("class", on ? "dot" : "dot off");
        m.post.sil.classList.toggle("hi", on);
      }
    }
    const order = trees.map((t) => [t.d, t.el]).concat(miles.map((m) => [m.d, m.el]), [[x + y, pinG]]).sort((a, b) => a[0] - b[0]);
    for (const [, el] of order) things.appendChild(el);
    read.textContent = f >= 0.995 ? "arrived" : passed ? "milestone " + passed : f > 0.01 ? "on the road" : "at the start";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { amp = clamp(v, 0, 36); layout(); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "roadmap-scroll", means: "A winding road with milestone flags: as you scroll a map pin travels along it, leaving a bright trail and lighting each milestone it passes.", rules: [1, 3, 5, 8], scroll: true, range: [12, 26, 34], mount });
})();

/* ---------- dashboard-bars-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, open, seg,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const W = 150, D = 100, PT = 6, N = 7, BY0 = 46, BY1 = 58, STUB = 3;
const H = [16, 26, 21, 36, 33, 50, 62];
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let scale = value;
  const C = Cam(45, 0.5, 1.62);
  fit(C, [[-10, -10, -4], [W + 10, D + 10, -4], [W + 10, -10, -4], [-10, D + 10, -4], [124, BY0, PT + 62 * 1.25 + 12], [20, BY0, PT + 30]], 200, 165);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 22;
  for (const t of [-10, W / 2, W + 10]) fl.push(seg(P(t, -10 - X, -4), P(t, D + 10 + X, -4)));
  for (const t of [-10, D / 2, D + 10]) fl.push(seg(P(-10 - X, t, -4), P(W + 10 + X, t, -4)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(0, 0, W, D, 8, 2);
  put(solid(g), prism(P, front, br, bi, -4, PT));
  const T = (x, y) => P(x, y, PT);
  mk("path", { d: seg(T(10, 12), T(56, 12)) + seg(T(10, 18), T(36, 18)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(112, 9, 140, 19, 5, 4), PT)), class: "nf lo" }, g);
  mk("path", { d: poly(ringAt(P, rrect(8, 26, W - 8, 68, 4, 4), PT)), class: "nf lo" }, g);
  mk("path", { d: [34, 40].map((y) => seg(T(14, y), T(W - 14, y))).join(""), class: "nf dash" }, g);
  mk("path", { d: seg(T(14, BY1 + 4), T(W - 14, BY1 + 4)), class: "nf lo" }, g);
  const bars = H.map((h, i) => {
    const x0 = 16 + i * 18, [ring, inner] = rings(x0, BY0, x0 + 11, BY1, 1.6, 0.8);
    return { i, h, x0, ring, inner, el: solid(g), lit: null };
  });
  const trend = mk("path", { class: "nf hi" }, g);
  const drops = mk("path", { class: "nf dash" }, g);
  const dots = bars.map(() => mk("circle", { r: 1.8, class: "dot" }, g));
  const tiles = [8, 55, 102].map((x0, i) => {
    const [ring, inner] = rings(x0, 74, x0 + 40, 92, 3, 1);
    put(solid(g), prism(P, front, ring, inner, PT, PT + 2.5));
    const Z = PT + 2.5, line = mk("path", { d: seg(P(x0 + 6, 80, Z), P(x0 + 22, 80, Z)) + seg(P(x0 + 6, 86, Z), P(x0 + 30, 86, Z)), class: "nf lo" }, g);
    const dot = mk("circle", { r: 1.6, class: "dot off" }, g);
    place(dot, P(x0 + 34, 80, Z));
    return { line, dot, at: 0.36 + i * 0.16 };
  });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let grow = -1;
    const tops = bars.map((b) => {
      const a = 0.14 + b.i * 0.075, e = ss(a, a + 0.16, q), z1 = PT + STUB + (b.h * scale - STUB) * e;
      put(b.el, prism(P, front, b.ring, b.inner, PT, z1));
      const on = (e > 0.02 && e < 0.98) || (b.i === N - 1 && e >= 0.98);
      if (e > 0.02 && e < 0.98) grow = b.i;
      if (on !== b.lit) { b.lit = on; b.el.sil.classList.toggle("hi", on); }
      return P(b.x0 + 5.5, (BY0 + BY1) / 2, z1 + 9);
    });
    const t = ss(0.3, 0.88, q) * (N - 1), k = Math.floor(t), f = t - k;
    const pts = tops.slice(0, k + 1);
    if (k < N - 1 && f > 0) pts.push([tops[k][0] + (tops[k + 1][0] - tops[k][0]) * f, tops[k][1] + (tops[k + 1][1] - tops[k][1]) * f]);
    const shown = q > 0.3;
    trend.setAttribute("d", shown && pts.length > 1 ? open(pts) : "");
    drops.setAttribute("d", shown ? bars.slice(0, k + 1).map((b, i) => seg(tops[i], [tops[i][0], tops[i][1] + 9 * C.S * 0.866 - 2])).join("") : "");
    dots.forEach((d, i) => { place(d, tops[i]); d.style.opacity = shown && i <= k ? 1 : 0; d.setAttribute("class", i === k ? "dot" : "dot m"); });
    tiles.forEach((tl) => { const on = q > tl.at; tl.dot.setAttribute("class", on ? "dot" : "dot off"); tl.line.setAttribute("class", on ? "nf" : "nf lo"); });
    const txt = q < 0.14 ? "rest" : grow >= 0 ? "bar " + (grow + 1) : t >= N - 1 ? "trend up" : "trend";
    if (txt !== said) { said = txt; read.textContent = txt; }
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { scale = clamp(v, 0.6, 1.25); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "dashboard-bars-scroll", means: "A dashboard whose bars grow one by one as you scroll while a trend line draws across their tops.", rules: [1, 3, 5, 8], scroll: true, range: [0.7, 1, 1.25], mount });
})();

/* ---------- doc-approval-scroll ---------- */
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
function mount({ stage, svg, read, scroll }, value) {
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
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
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
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hang = clamp(v, 18, 40); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "doc-approval-scroll", means: "A document that moves past three sign-off stations as you scroll, each stamp pressing a seal into its foot until it is approved.", rules: [1, 3, 5, 8], scroll: true, range: [18, 28, 40], mount });
})();

/* ---------- inbox-zero-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, poly, open, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const X0 = -70, X1 = 50, Y0 = -60, Y1 = 46, ZP = -5, N = 8, ET = 3.2, FZ = 26;
const FOLD = [[-50, -34], [-16, -42], [18, -46]], TABS = [-8, 0, 6];
const TX = 18, TY = 24;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let arc = value;
  const C = Cam(45, 0.5, 2.27);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [-16, -56, 30 + 34], [-50, -46, 30]], 200, 148);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const folders = FOLD.map(([x, y], k) => {
    const tab = solid(g);
    box(tab, x + TABS[k] - 5, y - 11, x + TABS[k] + 5, y - 9, FZ - 2, FZ + 5, 1.5, 0.6);
    const s = solid(g);
    box(s, x - 14, y - 11, x + 14, y + 11, 0, FZ, 3, 1.2);
    const sheets = mk("path", { class: "nf lo" }, g);
    mk("path", { d: seg(P(x + 14, y - 5, FZ - 7), P(x + 14, y + 5, FZ - 7)), class: "nf lo" }, g);
    return { x, y, s, sheets, n: -1 };
  });
  const tray = solid(g);
  box(tray, TX - 22, TY - 18, TX + 22, TY + 18, 0, 3, 4, 1.4);
  const zero = mk("circle", { r: 2.4, class: "dot" }, g);
  place(zero, P(TX, TY, 3));
  const layer = mk("g", {}, g);
  const mail = [];
  for (let i = 0; i < N; i++) { const el = mk("g", {}, layer); mail.push({ i, el, s: solid(el), v: mk("path", { class: "nf lo" }, el) }); }
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const filed = [0, 0, 0];
    let moving = -1, left = 0, into = -1;
    mail.forEach((m) => {
      const order = N - 1 - m.i, s = 0.06 + order * (0.64 / N), u = ss(s, s + 0.15, q), f = order % 3;
      const [fx, fy] = FOLD[f], z0 = 3 + m.i * ET;
      const x = lerp(TX, fx, u), y = lerp(TY, fy, u), z = lerp(z0, FZ + 1, u) + arc * Math.sin(Math.PI * u);
      if (u >= 1) { filed[f]++; m.el.style.display = "none"; return; }
      m.el.style.display = "";
      left++;
      if (u > 0) { moving = m.i; if (u > 0.8) into = f; }
      const hx = 15 - 3 * u, hy = 12 - 2 * u;
      box(m.s, x - hx, y - hy, x + hx, y + hy, z, z + ET - 0.6, 2, 0.8);
      const zt = z + ET - 0.6;
      m.v.setAttribute("d", open([P(x - hx + 2, y - hy + 1, zt), P(x + 2, y, zt), P(x - hx + 2, y + hy - 1, zt)]));
    });
    const top = moving >= 0 ? moving : left ? N - 1 - (N - left) : -1;
    mail.forEach((m) => { const lit = m.i === top; m.s.sil.classList.toggle("hi", lit); m.v.setAttribute("class", lit ? "nf hi" : "nf lo"); });
    folders.forEach((f, k) => {
      if (filed[k] !== f.n) {
        f.n = filed[k];
        const d = [];
        for (let j = 0; j < f.n; j++) d.push(seg(P(f.x - 10, f.y - 4 + j * 6, FZ), P(f.x + 10, f.y - 4 + j * 6, FZ)));
        f.sheets.setAttribute("d", d.join(""));
      }
      f.s.sil.classList.toggle("hi", into === k);
    });
    const empty = left === 0 && q > 0.86;
    tray.sil.classList.toggle("hi", empty);
    zero.style.display = empty ? "" : "none";
    read.textContent = empty ? "inbox zero" : left === N ? N + " unread" : left + " left";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { arc = clamp(v, 14, 34); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "inbox-zero-scroll", means: "A tray stacked with envelopes that sort themselves into three file boxes one by one as you scroll, until the inbox is empty and lights.", rules: [1, 3, 5, 8], scroll: true, range: [16, 24, 34], mount });
})();
