/* Liniqo Live scroll figure "team-building-scroll" for the Why Pandora section (licensed to the site owner via the
   Liniqo MCP; for their products and clients). Needs liniqo-kernel.js. */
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
