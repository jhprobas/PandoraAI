/* Liniqo Live figure "laptop-open-scroll" (licensed to the site owner via the Liniqo MCP; for their products and clients). Needs liniqo-kernel.js. */
(function(){
/* ---- figure source: Liniqo "Laptop open" (laptop-open-scroll), unchanged ---- */
const {
  Cam: _Cam, clamp: _clamp, facing: _facing, fit: _fit, prism: _prism, proj: _proj, rings: _rings, rrect: _rrect, hull: _hull, poly: _poly, open: _open, seg: _seg, rad: _rad,
  spring: _spring, stepS: _stepS, mk: _mk, place: _place, put: _put, register: _register, disposer: _disposer, solid: _solid,
} = HL;
(function(Cam, clamp, facing, fit, prism, proj, rings, rrect, hull, poly, open, seg, rad, spring, stepS, mk, place, put, register, disposer, solid){
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const W = 120, D = 80, BT = 5, LT = 3, M = 14;
const BARS = [0.34, 0.52, 0.44, 0.68, 0.6, 0.86];
const LINE = [0.42, 0.6, 0.52, 0.78, 0.7, 0.98];

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let amax = value;
  const C = Cam(45, 0.5, 1.5);
  const tip = (a) => [-(D - 3) * Math.cos(rad(a)) * -1, BT + (D - 3) * Math.sin(rad(a))];
  const [ty, tz] = tip(118);
  fit(C, [[-M, -M, -4], [W + M, D + M, -4], [W + M, -M, -4], [-M, D + M, -4], [0, ty, tz], [W, ty, tz], [0, 0, BT + D]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 22;
  for (const t of [-M, W / 2, W + M]) fl.push(seg(P(t, -M - X, -4), P(t, D + M + X, -4)));
  for (const t of [-M, D / 2, D + M]) fl.push(seg(P(-M - X, t, -4), P(W + M + X, t, -4)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [mr, mi] = rings(-M, -M, W + M, D + M, 8, 2);
  put(solid(g), prism(P, front, mr, mi, -4, 0));

  const [br, bi] = rings(0, 0, W, D, 6, 1.6);
  put(solid(g), prism(P, front, br, bi, 0, BT));
  const keys = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 13; c++) {
    const x0 = 9 + c * 8, y0 = 9 + r * 7.2;
    keys.push(poly([P(x0, y0, BT), P(x0 + 6.4, y0, BT), P(x0 + 6.4, y0 + 5.6, BT), P(x0, y0 + 5.6, BT)]));
  }
  mk("path", { d: keys.join(""), class: "nf lo" }, g);
  mk("path", { d: poly(rrect(38, 50, 82, 72, 3, 3).map((q) => P(q.u, q.v, BT))), class: "nf lo" }, g);

  const lidRing = rrect(1, 1, W - 1, D - 3, 6, 4);
  const lid = mk("path", { class: "sil" }, g);
  const rim = mk("path", { class: "nf lo" }, g);
  const logo = mk("path", { class: "nf lo" }, g);
  const panel = mk("path", { class: "nf lo" }, g);
  const bars = mk("path", { class: "" }, g);
  const grid = mk("path", { class: "nf lo" }, g);
  const trend = mk("path", { class: "nf hi" }, g);
  const cam = mk("circle", { r: 1.2, class: "dot off" }, g);
  const head = mk("circle", { r: 2, class: "dot" }, g);

  const sp = spring(0, { k: 70, c: 16, eps: 0.002 });
  let drawn = NaN, said = "";
  function draw(q) {
    if (Math.abs(q - drawn) < 0.0008) return;
    drawn = q;
    const a = rad(amax * ss(0.12, 0.58, q)), ca = Math.cos(a), sa = Math.sin(a);
    const Lp = (u, v, t) => P(u, v * ca - t * sa, BT + v * sa + t * ca);
    lid.setAttribute("d", poly(hull(lidRing.map((r) => Lp(r.u, r.v, 0)).concat(lidRing.map((r) => Lp(r.u, r.v, LT))))));
    const inner = 0.61 * sa - 0.5 * ca > 0;
    rim.setAttribute("d", poly(lidRing.map((r) => Lp(r.u, r.v, inner ? 0 : LT))));
    logo.setAttribute("d", inner ? "" : poly(rrect(W / 2 - 7, D / 2 - 9, W / 2 + 7, D / 2 + 5, 7, 6).map((r) => Lp(r.u, r.v, LT + 0.1))));
    const on = ss(0.5, 0.6, q), grow = ss(0.58, 0.86, q);
    const S = (u, v) => Lp(u, v, -0.1);
    if (inner) {
      panel.setAttribute("d", poly(rrect(7, 8, W - 7, D - 10, 2, 2).map((r) => S(r.u, r.v))));
      panel.setAttribute("class", on > 0.5 ? "nf hi" : "nf lo");
      place(cam, S(W / 2, D - 6.5));
      cam.setAttribute("class", on > 0.5 ? "dot" : "dot off");
      const v0 = 16, top = 46;
      grid.setAttribute("d", on > 0.05 ? [v0, v0 + top / 2, v0 + top].map((v) => seg(S(14, v), S(W - 14, v))).join("") : "");
      const b = [];
      BARS.forEach((h, i) => {
        const u0 = 16 + i * 15, hh = Math.max(0.01, top * h * ss(i * 0.1, 0.5 + i * 0.1, grow));
        if (hh > 1.2) b.push(poly([S(u0, v0), S(u0 + 9, v0), S(u0 + 9, v0 + hh), S(u0, v0 + hh)]));
      });
      bars.setAttribute("d", b.join(""));
      bars.setAttribute("class", on > 0.5 ? "" : "lo");
      const pts = LINE.map((h, i) => S(20.5 + i * 15, v0 + top * h * 0.9 + 6)), n = (pts.length - 1) * grow;
      const shown = pts.slice(0, Math.floor(n) + 1);
      if (n < pts.length - 1) {
        const i = Math.floor(n), f = n - i;
        shown.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]);
      }
      trend.setAttribute("d", grow > 0.01 ? open(shown) : "");
      place(head, shown[shown.length - 1]);
      head.style.opacity = grow > 0.01 ? 1 : 0;
    } else {
      panel.setAttribute("d", ""); grid.setAttribute("d", ""); bars.setAttribute("d", ""); trend.setAttribute("d", "");
      cam.setAttribute("class", "dot off"); place(cam, [-10, -10]); head.style.opacity = 0;
    }
    lid.classList.toggle("hi", on > 0.5);
    const txt = a < 0.05 ? "closed" : on < 0.5 ? "opening" : grow < 0.98 ? "loading" : "live";
    if (txt !== said) { said = txt; read.textContent = txt; }
  }

  const L = register(stage, (dt) => { const m = stepS(sp, dt); draw(sp.x); return m; });
  bag.add(L.unregister);
  bag.add(scroll((p) => { sp.t = p; L.wake(); }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { amax = clamp(v, 95, 118); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({
  name: "laptop-open-scroll",
  means: "A closed laptop whose lid swings open as you scroll; the screen lights and a chart grows on it.",
  rules: [1, 3, 5, 8],
  scroll: true,
  range: [98, 106, 116],
  mount,
});
})(_Cam, _clamp, _facing, _fit, _prism, _proj, _rings, _rrect, _hull, _poly, _open, _seg, _rad, _spring, _stepS, _mk, _place, _put, _register, _disposer, _solid);

})();
