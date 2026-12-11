/* Liniqo Live "hospital-signpost" for the 404 page (licensed to the site owner via the Liniqo MCP; for their products and clients). Source as given. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, circ, rrect, hull, poly, seg, rad, unproj, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const N = 4, ZC = [92, 77, 62, 47], BL = 44, BH = 11, R0 = 3.4, HOME = 0;
const REST = [-30, 75, 165, 20];
const wrap = (a) => ((((a + 180) % 360) + 360) % 360) - 180;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let follow = value;
  const C = Cam(45, 0.5, 1.78);
  const ext = [];
  for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; ext.push([Math.cos(a) * 46, Math.sin(a) * 46, 98], [Math.cos(a) * 46, Math.sin(a) * 46, 40]); }
  fit(C, ext.concat([[0, 0, 0], [-20, -20, 0], [20, 20, 0], [0, 0, 106]]), 200, 162);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const gl = [];
  for (const t of [-30, 0, 30]) gl.push(seg(P(t, -56, 0), P(t, 56, 0)), seg(P(-56, t, 0), P(56, t, 0)));
  gl.push(poly(circ(BL, 40).map((q) => P(q.u, q.v, 0))));
  mk("path", { d: gl.join(""), class: "nf dash" }, g);

  const foot = solid(g);
  put(foot, prism(P, front, circ(13, 32), circ(11.5, 32), 0, 3));
  const layer = mk("g", {}, g);
  const post = mk("g", {}, layer);
  put(solid(post), prism(P, front, circ(R0, 18), null, 3, 102));
  put(solid(post), prism(P, front, circ(4.4, 18), circ(3.2, 18), 102, 105));

  const blades = ZC.map((z, i) => {
    const grp = mk("g", {}, layer);
    return { i, z, g: grp, sil: mk("path", { class: "sil" }, grp), cr: mk("path", { class: "nf lo" }, grp), dot: mk("circle", { r: 1.3, class: "dot off" }, grp), sp: spring(REST[i], { eps: 0.05 }), drawn: NaN, d: 0 };
  });
  const OUT = rrect(R0 - 0.5, -BH / 2, BL, BH / 2, 3, 4), IN = rrect(R0 + 3, -BH / 2 + 2.2, BL - 3, BH / 2 - 2.2, 1.6, 4);

  function draw(b) {
    const a = b.sp.x;
    if (a === b.drawn) return;
    b.drawn = a;
    const c = Math.cos(rad(a)), s = Math.sin(rad(a));
    const pt = (u, v, w) => P(u * c - w * s, u * s + w * c, b.z + v);
    b.sil.setAttribute("d", poly(hull(OUT.map((q) => pt(q.u, q.v, -1.1)).concat(OUT.map((q) => pt(q.u, q.v, 1.1))))));
    const side = c - s > 0 ? 1.1 : -1.1;
    b.cr.setAttribute("d", poly(IN.map((q) => pt(q.u, q.v, side))) + seg(pt(R0 + 6, 0, side), pt(BL - 10, 0, side)));
    const e = pt(BL - 5, 0, side);
    b.dot.setAttribute("cx", e[0]); b.dot.setAttribute("cy", e[1]);
    b.d = (BL / 2) * (c + s);
  }
  let cur = [];
  const L = register(stage, (dt) => {
    let m = false;
    for (const b of blades) { if (stepS(b.sp, dt)) m = true; draw(b); }
    const items = blades.map((b) => ({ g: b.g, d: b.d })).concat([{ g: post, d: 0 }]).sort((p, q) => p.d - q.d);
    if (items.some((it, k) => it.g !== cur[k])) { items.forEach((it) => layer.appendChild(it.g)); cur = items.map((it) => it.g); }
    return m;
  });
  bag.add(L.unregister);

  let over = null;
  function retarget() {
    let sel = HOME;
    if (over) {
      const psi = (Math.atan2(over[1], over[0]) * 180) / Math.PI;
      let bd = Infinity;
      blades.forEach((b) => { const d = Math.abs(wrap(psi - REST[b.i])); if (d < bd) { bd = d; sel = b.i; } });
      for (const b of blades) {
        const k = b.i === sel ? 1 : follow ** Math.abs(b.i - sel);
        b.sp.t = REST[b.i] + wrap(psi - REST[b.i]) * k;
      }
    } else for (const b of blades) b.sp.t = REST[b.i];
    blades.forEach((b) => { b.sil.classList.toggle("hi", b.i === sel); b.dot.setAttribute("class", b.i === sel ? "dot" : "dot off"); });
    read.textContent = over ? `way ${sel + 1}` : "rest";
    L.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { const w = unproj(C, p[0], p[1], 0); over = Math.hypot(w[0], w[1]) > 4 ? w : over; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { follow = clamp(v, 0, 0.8); retarget(); }, destroy: bag.dispose };
}

hairline({
  name: "hospital-signpost",
  means: "A wayfinding post: the blade nearest the pointer's way swings round to point at it, the others turn part way.",
  rules: [1, 3, 4, 5],
  range: [0.1, 0.35, 0.6],
  tour: [[300, 250], [100, 250], [200, 300], null],
  mount,
});
})();
