/* Liniqo Live scroll figures for How it works (licensed to the site owner via the Liniqo MCP; for their products and
   clients): file-sync-scroll (Bring your world in), team-building-scroll (Meet your team), agent-task-scroll (Let Pandora
   work). Needs liniqo-kernel.js. */

/* ---------- file-sync-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, lerp, fillet,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const X0 = -72, X1 = 60, Y0 = -48, Y1 = 42, ZP = -5, LX = -44, LY = 16, KX = 0, KY = -30, PX = 40, PY = 14;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let high = value;
  const C = Cam(45, 0.5, 2.09);
  fit(C, [[X0, Y0, ZP], [X1, Y1, ZP], [X1, Y0, ZP], [X0, Y1, ZP], [KX - 40, KY, 90], [KX + 40, KY - 16, 90]], 200, 159);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 8;
  for (const t of [Y0, Y1]) fl.push(seg(P(X0 - X, t, ZP), P(X1 + X, t, ZP)));
  for (const t of [X0, X1]) fl.push(seg(P(t, Y0 - X, ZP), P(t, Y1 + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  box(solid(g), LX - 22, LY - 14, LX + 22, LY + 16, 0, 3, 3, 1.2);
  const kb = [];
  for (let r = 0; r < 3; r++) kb.push(seg(P(LX - 16, LY - 6 + r * 4, 3), P(LX + 16, LY - 6 + r * 4, 3)));
  mk("path", { d: kb.join("") + poly([P(LX - 7, LY + 7, 3), P(LX + 7, LY + 7, 3), P(LX + 7, LY + 13, 3), P(LX - 7, LY + 13, 3)]), class: "nf lo" }, g);
  box(solid(g), LX - 21, LY - 17, LX + 21, LY - 14, 3, 32, 1.4, 0.6);
  const SY = LY - 14;
  const slots = [-12, 0, 12].map((dx) => mk("path", { d: poly(fillet([P(LX + dx - 4, SY, 11), P(LX + dx + 4, SY, 11), P(LX + dx + 4, SY, 24), P(LX + dx - 4, SY, 24)], [1, 1, 1, 1])), class: "nf lo" }, g));
  const phone = solid(g);
  box(phone, PX - 15, PY - 24, PX + 15, PY + 24, 0, 4, 6, 1.8);
  const glass = mk("path", { d: poly(rrect(PX - 11.5, PY - 19, PX + 11.5, PY + 19, 4, 4).map((p) => P(p.u, p.v, 4))), class: "nf lo" }, g);
  const files = [0, 1, 2].map(() => { const el = mk("g", {}, g); return { el, s: solid(el), m: mk("path", { class: "nf lo" }, el) }; });
  const cloud = mk("g", {}, g), cbase = solid(cloud);
  const PUFFS = [[-20, -4, 11], [18, -6, 12], [0, -6, 15], [-8, 8, 10], [12, 7, 10]];
  const puffs = PUFFS.map(() => mk("ellipse", { class: "sil" }, cloud));
  const drop = mk("path", { class: "nf dash" }, g);
  g.insertBefore(drop, files[0].el);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const cz = high;
    put(cbase, prism(P, front, rrect(KX - 34, KY - 15, KX + 34, KY + 15, 15, 8), null, cz, cz + 6));
    PUFFS.forEach(([dx, dy, r], k) => {
      const c = P(KX + dx, KY + dy, cz + 6 + Math.max(r * 0.3, (r - (15 - dy) * 0.354) / 0.866));
      puffs[k].setAttribute("cx", c[0].toFixed(2)); puffs[k].setAttribute("cy", c[1].toFixed(2));
      puffs[k].setAttribute("rx", (r * C.S).toFixed(2)); puffs[k].setAttribute("ry", (r * C.S).toFixed(2));
    });
    drop.setAttribute("d", seg(P(KX, KY, 0), P(KX, KY, cz)));
    let landed = 0, held = false, moving = -1;
    files.forEach((f, k) => {
      const s = 0.08 + 0.22 * k, u1 = ss(s, s + 0.12, q), u2 = ss(s + 0.13, s + 0.26, q);
      const a = [LX + (k - 1) * 12, SY + 4, 12], m = [KX, KY, cz + 4], b = [PX, PY + 2, 4 + k * 2.2];
      let x, y, z;
      if (u2 > 0) { x = lerp(m[0], b[0], u2); y = lerp(m[1], b[1], u2); z = lerp(m[2], b[2], u2) + 10 * Math.sin(Math.PI * u2); }
      else { x = lerp(a[0], m[0], u1); y = lerp(a[1], m[1], u1); z = lerp(a[2], m[2], u1) + 8 * Math.sin(Math.PI * u1); }
      const inCloud = (u1 > 0.9 && u2 < 0.1);
      f.el.style.display = u1 > 0 && !inCloud ? "" : "none";
      box(f.s, x - 5, y - 7, x + 5, y + 7, z, z + 1.6, 1.4, 0.5);
      const zt = z + 1.6;
      f.m.setAttribute("d", open([P(x + 1, y - 7, zt), P(x + 1, y - 3, zt), P(x + 5, y - 3, zt)]) + seg(P(x - 3, y, zt), P(x + 3, y, zt)) + seg(P(x - 3, y + 3, zt), P(x + 2, y + 3, zt)));
      if (u2 >= 1) landed++;
      if (inCloud) held = true;
      if (u1 > 0 && u2 < 1 && !inCloud) moving = k;
      f.s.sil.classList.toggle("hi", u1 > 0 && u2 < 1 && !inCloud);
      slots[k].setAttribute("class", u1 > 0 ? "nf dash" : k === 0 && q < 0.08 ? "nf hi" : "nf lo");
    });
    puffs.forEach((e) => e.setAttribute("class", held ? "sil hi" : "sil"));
    cbase.sil.classList.toggle("hi", held);
    const synced = landed === 3 && q > 0.86;
    glass.setAttribute("class", synced ? "nf hi" : "nf lo");
    phone.sil.classList.toggle("hi", synced);
    read.textContent = synced ? "synced" : held ? "in the cloud" : moving >= 0 ? "file " + (moving + 1) + "/3" : landed ? landed + "/3 on phone" : "local";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { high = clamp(v, 56, 76); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "file-sync-scroll", means: "Three files that lift off a laptop's screen as you scroll, rise through a cloud and drop onto a phone, whose screen lights once all three have synced.", rules: [1, 3, 5, 8], scroll: true, range: [58, 66, 74], mount });
})();

/* ---------- team-building-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rrect, rings, poly, seg, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const BX = 50, BY = -52, BZ = 58, DESK = [[-26, -16], [22, -16], [-26, 20], [22, 20]], QX = [-82, -82, -82, -82], QY = [-30, -12, 6, 24];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x = 0, y = 0, n = 10) => rrect(x - r, y - r, x + r, y + r, r, n);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hop = value;
  const C = Cam(45, 0.5, 2.17);
  fit(C, [[-BX, BY, 0], [BX, BY, 0], [-90, 40, 0], [40, 40, 0], [-BX, BY, BZ], [BX, BY, BZ], [-82, -30, 30]], 192, 157);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  mk("path", { d: seg(P(-96, -40, 0), P(-96, 40, 0)) + seg(P(-BX - 10, BY - 6, 0), P(BX + 10, BY - 6, 0)) + seg(P(48, -30, 0), P(48, 40, 0)), class: "nf dash" }, g);
  for (const x of [-BX + 8, BX - 8]) box(solid(g), x - 4, BY - 5, x + 4, BY + 7, 0, 4, 2, 0.8);
  const board = solid(g);
  box(board, -BX, BY - 1.5, BX, BY + 1.5, 2, BZ, 3, 0.8);
  const face = (x0, z0, x1, z1) => poly(rrect(x0, z0, x1, z1, 1.6, 3).map((s) => P(s.u, BY + 1.5, s.v)));
  const slots = [0, 1, 2, 3].map((k) => { const x = -36 + k * 24; return { x, out: mk("path", { d: face(x - 9, 14, x + 9, 46), class: "nf dash" }, g), card: mk("path", { class: "nf lo" }, g), d: mk("circle", { r: 2, class: "dot off" }, g) }; });
  slots.forEach((s) => place(s.d, P(s.x, BY + 1.5, 51)));
  const order = [0, 1, 2, 3].sort((a, b) => DESK[a][0] + DESK[a][1] - DESK[b][0] - DESK[b][1]);
  const slotOf = [0, 2, 1, 3], grp = [];
  order.forEach((k) => {
    const [x, y] = DESK[k];
    box(solid(g), x - 15, y - 8, x - 12, y + 8, 0, 18, 1.2, 0.5);
    box(solid(g), x + 12, y - 8, x + 15, y + 8, 0, 18, 1.2, 0.5);
    box(solid(g), x - 17, y - 10, x + 17, y + 10, 18, 21, 2.4, 1);
    mk("path", { d: seg(P(x - 8, y - 4, 21), P(x + 6, y - 4, 21)), class: "nf lo" }, g);
    box(solid(g), x - 6, y + 13, x + 6, y + 23, 0, 9, 2.4, 1);
    grp[k] = mk("g", {}, g);
  });
  const ppl = DESK.map((d, k) => { const el = mk("g", {}, grp[k]); return { el, b: solid(el), h: mk("ellipse", { rx: 5 * C.S, ry: 5 * C.S, class: "sil" }, el) }; });
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let seated = 0, fly = -1;
    ppl.forEach((pp, k) => {
      const s = 0.06 + k * 0.19, u = ss(s, s + 0.14, q), [dx, dy] = DESK[k];
      const x = lerp(QX[k], dx, u), y = lerp(QY[k], dy + 18, u), z = lerp(0, 9, u) + hop * Math.sin(Math.PI * u);
      put(pp.b, prism(P, front, disc(5.5, x, y), disc(4.3, x, y), z, z + 16));
      const c = P(x, y, z + 22); pp.h.setAttribute("cx", c[0]); pp.h.setAttribute("cy", c[1]);
      if (u > 0 && u < 1) fly = k;
      const sl = slots[slotOf[k]];
      sl.card.setAttribute("d", u >= 1 ? face(sl.x - 7, 16, sl.x + 7, 44) + seg(P(sl.x - 4, BY + 1.5, 38), P(sl.x + 4, BY + 1.5, 38)) : "");
      sl.d.setAttribute("class", u >= 1 ? "dot m" : "dot off");
      if (u >= 1) seated++;
    });
    const all = seated === 4 && q > 0.86, cur = fly >= 0 ? fly : seated < 4 ? seated : -1;
    ppl.forEach((pp, k) => { const on = !all && k === cur; pp.b.sil.classList.toggle("hi", on); pp.h.setAttribute("class", on ? "hi" : "sil"); });
    board.sil.classList.toggle("hi", all);
    read.textContent = all ? "team of 4" : fly >= 0 ? "joining" : seated + "/4 seated";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hop = clamp(v, 14, 34); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "team-building-scroll", means: "Empty desks that fill one by one as you scroll, each person hopping to a chair and adding a card to the project board until it lights.", rules: [1, 3, 5, 8], scroll: true, range: [14, 24, 34], mount });
})();

/* ---------- agent-task-scroll ---------- */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, poly, open, seg, rad, lerp,
  spring, stepS, mk, place, put, register, disposer, solid,
} = HL;
const R = 54, ZP = -5, KX = -6, KY = -8, KZ = 36, KR = 14, OR = 24;
const PADS = [[-58, -14], [-44, 24], [-8, -58]];
const CX0 = 14, CX1 = 58, CY0 = 14, CY1 = 48, ROWS = [22, 31, 40];
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const disc = (r, x = 0, y = 0, n = 12) => rrect(x - r, y - r, x + r, y + r, r, n);
function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hop = value;
  const C = Cam(45, 0.5, 2.46);
  fit(C, [[-R, -R, ZP], [R, R, ZP], [R, -R, ZP], [-R, R, ZP], [KX, KY, KZ + KR + 4]], 200, 191);
  const P = proj(C), front = facing(C);
  const box = (el, x0, y0, x1, y1, z0, z1, r = 2.5, b = 1) => put(el, prism(P, front, ...rings(x0, y0, x1, y1, r, b), z0, z1));
  const g = mk("g", {}, svg);
  const fl = [], X = 4;
  for (const t of [-R, 0, R]) fl.push(seg(P(-R - X, t, ZP), P(R + X, t, ZP)), seg(P(t, -R - X, ZP), P(t, R + X, ZP)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  for (const [x, y] of PADS) put(solid(g), prism(P, front, disc(12, x, y), disc(10.8, x, y), 0, 2));
  const tools = PADS.map(() => { const el = mk("g", {}, g); return { el, s: solid(el), m: mk("path", { class: "nf lo" }, el) }; });
  function tool(k, x, y, z) {
    const t = tools[k];
    if (k === 0) { box(t.s, x - 8, y - 8, x + 8, y + 8, z, z + 14, 2.4, 1); t.m.setAttribute("d", seg(P(x - 4, y, z + 14), P(x + 4, y, z + 14))); }
    else if (k === 1) { put(t.s, prism(P, front, disc(7, x, y, 8), disc(5.8, x, y, 8), z, z + 18)); t.m.setAttribute("d", poly(rrect(x - 2.6, y - 2.6, x + 2.6, y + 2.6, 2.6, 4).map((q) => P(q.u, q.v, z + 18)))); }
    else { box(t.s, x - 13, y - 4.5, x + 13, y + 4.5, z, z + 7, 2, 0.8); t.m.setAttribute("d", [-8, -3, 2, 7].map((d) => seg(P(x + d, y + 4.5, z + 7), P(x + d, y + 4.5, z + 3.5))).join("")); }
  }
  put(solid(g), prism(P, front, disc(16, KX, KY, 14), disc(14.6, KX, KY, 14), 0, 5));
  put(solid(g), prism(P, front, disc(4, KX, KY, 8), disc(3, KX, KY, 8), 5, KZ - KR + 1));
  const arcPts = (a0, a1) => { const o = []; for (let a = a0; a <= a1; a += 6) o.push(P(KX + OR * Math.cos(rad(a)), KY + OR * Math.sin(rad(a)), KZ)); return o; };
  mk("path", { d: open(arcPts(135, 315)), class: "nf dash" }, g);
  const c = P(KX, KY, KZ);
  const sphere = mk("ellipse", { cx: c[0], cy: c[1], rx: KR * C.S, ry: KR * C.S, class: "sil" }, g);
  const eqp = [];
  for (let a = -45; a <= 135; a += 6) eqp.push(P(KX + KR * Math.cos(rad(a)), KY + KR * Math.sin(rad(a)), KZ));
  mk("path", { d: open(eqp), class: "nf lo" }, g);
  const eye = mk("circle", { r: 2.6, class: "dot" }, g);
  place(eye, P(KX + KR * 0.62, KY + KR * 0.62, KZ + 3));
  const orbit = mk("path", { d: open(arcPts(-45, 135)), class: "nf lo" }, g);
  const card = solid(g);
  box(card, CX0, CY0, CX1, CY1, 0, 4, 4, 1.4);
  const boxes = ROWS.map((y) => mk("path", { d: poly(rrect(CX0 + 6, y - 3, CX0 + 12, y + 3, 1.5, 3).map((q) => P(q.u, q.v, 4))), class: "nf lo" }, g));
  mk("path", { d: ROWS.map((y, k) => seg(P(CX0 + 17, y, 4), P(CX1 - 8 - k * 6, y, 4))).join(""), class: "nf lo" }, g);
  const checks = ROWS.map((y) => { const d = mk("circle", { r: 1.9, class: "dot off" }, g); place(d, P(CX0 + 9, y, 4)); return d; });
  const spark = mk("circle", { r: 2.4, class: "dot" }, g);
  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN;
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    let done = 0, busy = -1, sparkOn = false, taking = false;
    PADS.forEach(([px, py], k) => {
      const s = 0.08 + 0.25 * k, u = ss(s, s + 0.14, q), v = ss(s + 0.14, s + 0.22, q);
      const x = lerp(px, KX, u), y = lerp(py, KY, u), z = lerp(2, KZ - 5, u) + hop * Math.sin(Math.PI * u);
      tools[k].el.style.display = u > 0.97 ? "none" : "";
      tool(k, x, y, z);
      tools[k].s.sil.classList.toggle("hi", u > 0 && u < 0.97);
      if (u > 0 && u < 1) busy = k;
      if (u > 0.85 && v < 0.35) taking = true;
      if (v > 0 && v < 1) { sparkOn = true; const a = P(KX, KY, KZ - KR), b = P(CX0 + 9, ROWS[k], 4); place(spark, [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]); }
      if (v >= 1) done++;
      checks[k].setAttribute("class", v >= 1 ? "dot m" : "dot off");
      boxes[k].setAttribute("class", v > 0.5 && v < 1 ? "nf hi" : "nf lo");
    });
    spark.style.display = sparkOn ? "" : "none";
    const fin = done === 3 && q > 0.86;
    sphere.setAttribute("class", taking ? "hi" : "sil");
    eye.setAttribute("class", busy < 0 && done === 0 ? "dot" : taking ? "dot" : "dot m");
    card.sil.classList.toggle("hi", fin);
    read.textContent = fin ? "task done" : busy >= 0 ? "tool " + (busy + 1) + "/3" : sparkOn ? "working" : done ? "step " + done + "/3" : "idle";
  }
  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hop = clamp(v, 10, 40); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}
hairline({ name: "agent-task-scroll", means: "An AI agent core that takes three tools from their pads one by one as you scroll, each one checking a row on a task card until the task is done.", rules: [1, 3, 5, 8], scroll: true, range: [12, 24, 36], mount });
})();
