/* Liniqo Live scroll figures for How it works, "A year with Pandora" (licensed to the site owner via the Liniqo MCP; for their products and clients): Q1 subscription-renew-scroll, Q2 data-to-dashboard-scroll, Q3 growth-stairs-scroll, Q4 plant-growth-scroll. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const R = 58, ZP = -5, RR = 50, TR = 8.5, MAXN = 12, PB = 18;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x = 0, y = 0, n = 10) => rrect(x - r, y - r, x + r, y + r, r, n);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let nm = value;
  const C = Cam(45, 0.5, 2.29);
  fit(C, [[-R, -R, ZP], [R, R, ZP], [R, -R, ZP], [-R, R, ZP], [-PB, -PB, 40]], 200, 150);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 4;
  for (const t of [-R, R]) fl.push(seg(P(t, -R - X, ZP), P(t, R + X, ZP)), seg(P(-R - X, t, ZP), P(R + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const track = [];
  for (let a = 0; a < 360; a += 5) track.push(P(RR * Math.cos(rad(a)), RR * Math.sin(rad(a)), 0));
  mk("path", { d: poly(track), class: "nf dash" }, g);
  const layer = mk("g", {}, g);
  const tiles = [];
  for (let k = 0; k < MAXN; k++) { const el = mk("g", {}, layer); tiles.push({ k, el, s: solid(el), led: mk("circle", { r: 1.9, class: "dot off" }, el) }); }
  const plan = mk("g", {}, layer), base = solid(plan), blk = solid(plan), bar = mk("path", { class: "nf lo" }, plan), fill = mk("path", { class: "nf hi" }, plan), cap = mk("circle", { r: 2.4, class: "dot off" }, plan);
  box(base, -PB - 4, -PB - 4, PB + 4, PB + 4, 0, 3, 4, 1.4);
  const pa = rad(45), px = (RR + 14) * Math.cos(pa), py = (RR + 14) * Math.sin(pa);
  const post = solid(g);
  box(post, px - 2.5, py - 2.5, px + 2.5, py + 2.5, 0, 14, 1.2, 0.5);
  mk("path", { d: seg(P(px - 4, py - 4, 14), P((RR + 6) * Math.cos(pa), (RR + 6) * Math.sin(pa), 14)), class: "nf sil" }, g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, order = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const n = Math.round(nm), step = 2 * Math.PI / n, turn = ss(0.06, 0.82, q) * 2 * Math.PI;
    const counted = Math.min(n, Math.floor(turn / step + 0.5) + (turn > 0.02 ? 1 : 0));
    const items = [];
    tiles.forEach((t) => {
      if (t.k >= n) { t.el.style.display = "none"; return; }
      t.el.style.display = "";
      const a = pa + t.k * step - turn, x = RR * Math.cos(a), y = RR * Math.sin(a);
      put(t.s, prism(P, front, disc(TR, x, y), disc(TR - 1.4, x, y), 0, 5));
      place(t.led, P(x, y, 5));
      const at = Math.abs(Math.atan2(Math.sin(a - pa), Math.cos(a - pa))) < step * 0.5;
      t.s.sil.classList.toggle("hi", at && q < 0.84);
      t.led.setAttribute("class", t.k < counted ? "dot m" : "dot off");
      items.push([x + y, t.el, "t" + t.k]);
    });
    const renew = ss(0.84, 0.94, q), lift = 3 + 6 * renew, done = renew > 0.5;
    box(blk, -PB, -PB, PB, PB, lift, lift + 24, 4, 1.6);
    const f = Math.min(1, counted / n);
    bar.setAttribute("d", seg(P(PB, -PB + 5, lift + 9), P(PB, PB - 5, lift + 9)));
    fill.setAttribute("d", f > 0 ? seg(P(PB, -PB + 5, lift + 9), P(PB, -PB + 5 + (2 * PB - 10) * f, lift + 9)) : "");
    fill.setAttribute("class", done ? "nf sil" : "nf hi");
    place(cap, P(0, 0, lift + 24));
    cap.setAttribute("class", done ? "dot" : "dot off");
    blk.sil.classList.toggle("hi", done);
    items.push([0, plan, "p"]);
    items.sort((a, b) => a[0] - b[0]);
    const o = items.map((i) => i[2]).join();
    if (o !== order) { order = o; items.forEach((i) => layer.appendChild(i[1])); }
    read.textContent = done ? "renewed" : "month " + Math.max(1, counted) + "/" + n;
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { nm = clamp(Math.round(v), 8, MAXN); drawn = NaN; order = ""; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "subscription-renew-scroll", means: "A ring of month tiles that turns past a pointer as you scroll, counting each month and filling a plan's term bar until the plan block lifts, renewed.", rules: [1, 3, 5, 8], scroll: true, range: [8, 10, 12], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, poly, open, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const X0 = -98, X1 = 72, Y0 = -40, Y1 = 40, ZP = -5, GX = -28, BX = 49, CS = 12, CH = 9;
const SLOT = [[0, 0], [1, 0], [2, 0], [3, 0], [1, 1], [2, 1], [3, 1], [2, 2], [3, 2], [3, 3]];
const HEAP = [[-82, -8, 1], [-82, 8, 1], [-70, -8, 1], [-70, 8, 1], [-88, -18, 0], [-88, 0, 0], [-88, 18, 0], [-70, -18, 0], [-70, 0, 0], [-70, 18, 0]];
const RAW = [[13, 9, 5], [8, 13, 9], [14, 8, 4], [9, 11, 12], [14, 12, 6], [10, 8, 13], [13, 14, 5], [8, 12, 11], [14, 9, 8], [9, 14, 4]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const by = (j) => 27 - 18 * j;
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hop = value;
  const C = Cam(45, 0.5, 2.07);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [BX, by(3), 4 + 4 * CH + 6], [GX, -14, 34]], 200, 161);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, 0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), -98, -28, -60, 28, 0, 2, 4, 1.2);
  box(solid(g), -56, -7, 12, 7, 0, 2, 3, 1);
  const board = solid(g);
  box(board, 28, -38, 70, 38, 0, 4, 5, 1.6);
  mk("path", { d: [0, 1, 2, 3].map((j) => poly([P(BX - 6, by(j) - 6, 4), P(BX + 6, by(j) - 6, 4), P(BX + 6, by(j) + 6, 4), P(BX - 6, by(j) + 6, 4)])).join("") + seg(P(33, -34, 4), P(33, 34, 4)), class: "nf dash" }, g);
  box(solid(g), GX - 2.5, -15, GX + 2.5, -10, 0, 28, 1.4, 0.7);
  const brush = mk("path", { class: "nf dash" }, g);
  brush.setAttribute("d", [-8, -4, 0, 4, 8].map((y) => seg(P(GX, y, 13), P(GX, y, 28))).join(""));
  const layer = mk("g", {}, g);
  box(solid(g), GX - 2.5, 10, GX + 2.5, 15, 0, 28, 1.4, 0.7);
  box(solid(g), GX - 3.5, -16, GX + 3.5, 16, 28, 33, 2, 0.8);
  const tops = [0, 1, 2, 3].map(() => mk("circle", { r: 2, class: "dot" }, g));
  const blocks = SLOT.map((s, i) => ({ i, el: solid(layer), key: 0 }));
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, order = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let landed = 0, moving = -1, clean = false;
    for (const b of blocks) {
      const i = b.i, [hx, hy, top] = HEAP[i], [w, d, h] = RAW[i], [j, lv] = SLOT[i];
      const u = clamp((q - 0.06 - (9 - (9 - i)) * 0.072) / 0.2, 0, 1);
      let x, y, z;
      const z0h = top ? 9 : 2;
      if (u < 0.22) { const k = ss(0, 0.22, u); x = lerp(hx, -52, k); y = lerp(hy, 0, k); z = lerp(z0h, 2, k) + 6 * Math.sin(Math.PI * k); }
      else if (u < 0.62) { const k = (u - 0.22) / 0.4; x = lerp(-52, 10, k); y = 0; z = 2; }
      else { const k = ss(0.62, 1, u); x = lerp(10, BX, k); y = lerp(0, by(j), k); z = lerp(2, 4 + lv * CH, k) + hop * Math.sin(Math.PI * k); }
      const isClean = x > GX;
      const hw = isClean ? CS / 2 : w / 2, hd = isClean ? CS / 2 : d / 2, hh = isClean ? CH : h;
      box(b.el, x - hw, y - hd, x + hw, y + hd, z, z + hh, isClean ? 1.6 : 3, 0.8);
      b.key = x + y + z * 0.4;
      if (u >= 1) landed++;
      if (u > 0 && u < 1) { moving = i; if (Math.abs(x - GX) < 8) clean = true; }
    }
    const k = blocks.slice().sort((a, b) => a.key - b.key);
    const o = k.map((b) => b.i).join();
    if (o !== order) { order = o; k.forEach((b) => layer.appendChild(b.el.g)); }
    const done = landed === blocks.length;
    const mark = moving >= 0 ? moving : landed === 0 ? 0 : -1;
    blocks.forEach((b) => b.el.sil.classList.toggle("hi", b.i === mark && !clean));
    brush.setAttribute("class", clean ? "nf hi" : "nf dash");
    board.sil.classList.toggle("hi", done);
    tops.forEach((t, j) => { t.style.display = done ? "" : "none"; place(t, P(BX, by(j), 4 + (j + 1) * CH)); });
    read.textContent = done ? "dashboard" : landed ? "bars " + landed + "/10" : moving >= 0 ? "cleaning" : "raw data";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hop = clamp(v, 6, 30); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "data-to-dashboard-scroll", means: "A heap of uneven raw data blocks that ride through a cleaning gate as you scroll, come out as even cubes and stack into the bars of a dashboard.", rules: [1, 3, 5, 8], scroll: true, range: [8, 18, 28], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const N = 5, W = 24, D = 17, Y0 = (N * D) / 2, BX = 36, BY = Y0 + 12, ZP = -6;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const yc = (k) => Y0 - (k + 0.5) * D;
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let rise = value;
  const C = Cam(45, 0.5, 1.9);
  fit(C, [[-BX, -BY, ZP], [BX, BY, ZP], [BX, -BY, ZP], [-BX, BY, ZP], [0, yc(N - 1), 10 + 15 * (N - 1) + 30]], 200, 165);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const fl = [], X = 22;
  for (const t of [-BX, BX]) fl.push(seg(P(t, -BY - X, ZP), P(t, BY + X, ZP)));
  for (const t of [-BY, BY]) fl.push(seg(P(-BX - X, t, ZP), P(BX + X, t, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [pr, pi] = rings(-BX, -BY, BX, BY, 8, 2);
  put(solid(g), prism(P, front, pr, pi, ZP, 0));
  const ft = [];
  for (let k = 0; k <= N; k++) ft.push(seg(P(-W - 6, Y0 - k * D, 0), P(W + 6, Y0 - k * D, 0)));
  mk("path", { d: ft.join(""), class: "nf dash" }, g);
  const steps = [];
  for (let k = N - 1; k >= 0; k--) {
    const [ring, inner] = rings(-W, Y0 - (k + 1) * D, W, Y0 - k * D, 1.6, 1);
    const el = solid(g), tick = mk("path", { class: "nf lo" }, el.g);
    steps[k] = { k, ring, inner, el, tick, h: 0 };
  }
  const foot = mk("ellipse", { class: "nf lo" }, g);
  const pole = mk("path", { class: "nf sil" }, g), flag = mk("path", { class: "hi" }, g);
  const knob = mk("circle", { r: 2, class: "dot" }, g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    for (const s of steps) {
      const s0 = 0.14 + s.k * 0.13, r = ss(s0, s0 + 0.16, q);
      s.h = lerp(4 + s.k * 4, 10 + s.k * rise, r);
      put(s.el, prism(P, front, s.ring, s.inner, 0, s.h));
      s.tick.setAttribute("d", seg(P(W, Y0 - s.k * D - 4, s.h - 4), P(W, Y0 - (s.k + 1) * D + 4, s.h - 4)));
    }
    let at = 0;
    for (let k = 1; k < N; k++) at += ss(0.29 + 0.13 * k, 0.36 + 0.13 * k, q);
    const k0 = Math.min(N - 2, Math.floor(at)), f = at - k0;
    const y = lerp(yc(k0), yc(k0 + 1), f), z = lerp(steps[k0].h, steps[k0 + 1].h, f) + 12 * Math.sin(Math.PI * f);
    const on = Math.round(at);
    steps.forEach((s) => s.el.sil.classList.toggle("hi", s.k === on));
    const zt = z + 30;
    pole.setAttribute("d", seg(P(0, y, z), P(0, y, zt)));
    flag.setAttribute("d", poly([P(0, y, zt), P(0, y, zt - 11), P(0, y - 15, zt - 5.5)]));
    place(knob, P(0, y, zt + 1.5));
    const c = P(0, y, z);
    foot.setAttribute("cx", c[0].toFixed(2)); foot.setAttribute("cy", c[1].toFixed(2));
    foot.setAttribute("rx", (5 * C.S * (1 - 0.6 * Math.sin(Math.PI * f))).toFixed(2));
    foot.setAttribute("ry", (2.5 * C.S * (1 - 0.6 * Math.sin(Math.PI * f))).toFixed(2));
    read.textContent = at > N - 1.02 ? "summit" : "step " + (on + 1);
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { rise = clamp(v, 8, 18); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "growth-stairs-scroll", means: "A low run of steps that rise in turn into a tall staircase as you scroll, with a flag hopping up after them to the top.", rules: [1, 3, 5, 8], scroll: true, range: [10, 15, 18], mount });
})();
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rrect, poly, open, seg, rad, lerp, hull, ringAt, run,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const RF = 17, RT = 24, PH = 30, SZ = 28, STK = [9, -10], TOPZ = 104, H = 70;
const LEAVES = [[0.2, 200], [0.32, 20], [0.44, 290], [0.56, 110], [0.68, 245], [0.78, 60], [0.86, 330]];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x = 0, y = 0, n = 14) => rrect(x - r, y - r, x + r, y + r, r, n);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let size = value;
  const C = Cam(45, 0.5, 2.94);
  fit(C, [[-RT - 4, -RT - 4, 0], [RT + 4, RT + 4, 0], [RT + 4, -RT - 4, 0], [-RT - 4, RT + 4, 0], [STK[0], STK[1], TOPZ], [-22, 22, 60], [22, -22, 60]], 200, 186);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  mk("path", { d: [-1, 1].map((s) => seg(P(-RT - 14, s * (RT + 8), 0), P(-RT + 2, s * (RT + 8), 0)) + seg(P(s * (RT + 8), -RT - 14, 0), P(s * (RT + 8), -RT + 2, 0))).join(""), class: "nf dash" }, g);
  const foot = disc(RF), top = disc(RT - 1);
  const pot = solid(g);
  put(pot, { sil: poly(hull(ringAt(P, foot, 0).concat(ringAt(P, top, PH)))), crease: "" });
  const rim = solid(g);
  put(rim, prism(P, front, disc(RT + 1.5), disc(RT - 2.2), PH, PH + 5));
  mk("path", { d: open(ringAt(P, run(disc(RT - 3), (s) => !front(s)), SZ + 4)), class: "nf lo" }, g);
  const seed = mk("ellipse", { rx: 3.4 * C.S, ry: 2 * C.S, class: "sil" }, g);
  seed.setAttribute("cx", P(-2, 3, SZ + 5)[0]); seed.setAttribute("cy", P(-2, 3, SZ + 5)[1]);
  const back = mk("g", {}, g);
  const stake = solid(g);
  put(stake, prism(P, front, disc(1.2, STK[0], STK[1], 6), disc(0.7, STK[0], STK[1], 6), SZ + 4, TOPZ));
  const ties = mk("path", { class: "nf lo" }, g);
  const stem = mk("path", { class: "sil" }, g), cl = (t) => [-3 + 4 * Math.sin(t / 13), 3 * Math.sin(t / 19), SZ + 5 + t];
  const fr = mk("g", {}, g);
  const leaves = LEAVES.map(([, a]) => { const toward = Math.cos(rad(a - 45)) > 0; const el = mk("path", { class: "sil" }, toward ? fr : back); const rib = mk("path", { class: "nf lo" }, toward ? fr : back); return { el, rib }; });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const gr = ss(0.06, 0.9, q), h = H * gr, z0 = SZ + 5;
    stem.style.display = h > 1 ? "" : "none";
    if (h > 1) { const l = [], r = [], w = 1.2 * C.S; for (let i = 0; i <= 16; i++) { const p = P(...cl(h * i / 16)); l.push([p[0] - w, p[1]]); r.unshift([p[0] + w, p[1]]); } stem.setAttribute("d", poly(l.concat(r))); }
    ties.setAttribute("d", [0.35, 0.6, 0.85].map((f) => { const z = z0 + H * f; return open([P(STK[0], STK[1], z), P(h >= H * f ? cl(H * f)[0] : STK[0] - 3, h >= H * f ? cl(H * f)[1] : STK[1] + 3, z)]); }).join(""));
    let newest = -1;
    LEAVES.forEach(([s, a], k) => {
      const u = ss(s, s + 0.12, q), L = size * u * (k === LEAVES.length - 1 ? 0.8 : 1), lf = leaves[k];
      lf.el.style.display = lf.rib.style.display = u > 0.02 ? "" : "none";
      if (u <= 0.02) return;
      const [bx, by, bz] = cl(H * (s - 0.06) / 0.84), dx = Math.cos(rad(a)), dy = Math.sin(rad(a));
      const at = (t, w) => P(bx + dx * L * t - dy * w, by + dy * L * t + dx * w, bz + L * 0.45 * t - L * 0.15 * t * t);
      const pts = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(at(t, 0.32 * L * Math.sin(Math.PI * t))); }
      for (let i = 7; i > 0; i--) { const t = i / 8; pts.push(at(t, -0.32 * L * Math.sin(Math.PI * t))); }
      lf.el.setAttribute("d", poly(pts));
      lf.rib.setAttribute("d", open([at(0.05, 0), at(0.8, 0)]));
      if (u < 1) newest = k;
    });
    const full = gr >= 1 && q > 0.95;
    leaves.forEach((lf, k) => lf.el.setAttribute("class", full || k === newest ? "hi" : "sil"));
    seed.setAttribute("class", h <= 1 ? "hi" : "sil");
    seed.style.display = h > 6 ? "none" : "";
    const n = LEAVES.filter(([s]) => q >= s + 0.12).length;
    read.textContent = full ? "in leaf" : h <= 1 ? "seed" : n ? n + " leaves" : "sprout";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { size = clamp(v, 18, 30); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "plant-growth-scroll", means: "A seed in a flared pot that sprouts as you scroll: the stem climbs a stake and leaves open one by one into a leafy plant.", rules: [1, 3, 5, 8], scroll: true, range: [18, 24, 30], mount });
})();
