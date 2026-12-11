/* Liniqo Live "contact-desk" for the Contact page (licensed to the site owner via the Liniqo MCP; for their products and clients).
   Source as given, plus one hook: the figure's element gets an "lq-go" event (detail = bell index 0..2, -1 rest) so the page's
   three ways to reach us can ring their bell. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, ringAt, poly, open, hull, run, seg,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const CX = 150, CY = 38, CZ = 28, TZ = 3, N = 3, BR = 11;
const REST = [0, 2.5, 0], HOME = 1;
const disc = (cx, cy, r) => rrect(cx - r, cy - r, cx + r, cy + r, r, 5);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let jump = value, ext = -1;
  const C = Cam(45, 0.5, 1.78);
  fit(C, [[-4, -4, 0], [CX + 4, CY + 4, 0], [CX + 4, -4, 0], [-4, CY + 4, 0], [CX / 2, CY / 2, CZ + TZ + 46]], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);
  const top = CZ + TZ, xs = [28, 75, 122];

  const fl = [], X = 20;
  for (const t of [0, 51, 99, CX]) fl.push(seg(P(t, -X, 0), P(t, CY + X, 0)));
  for (const t of [0, CY / 2, CY]) fl.push(seg(P(-X, t, 0), P(CX + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(2, 2, CX - 2, CY - 4, 4, 1.2);
  put(solid(g), prism(P, front, br, bi, 0, CZ));
  mk("path", { d: [51, 99].map((x) => seg(P(x, CY - 4, 4), P(x, CY - 4, CZ - 4))).join("") + seg(P(6, CY - 4, 5), P(CX - 6, CY - 4, 5)), class: "nf lo" }, g);
  const [tr, ti] = rings(-2, -2, CX + 2, CY + 2, 5, 1.6);
  put(solid(g), prism(P, front, tr, ti, CZ, top));

  const bells = xs.map((x, k) => {
    const y = CY / 2;
    const [pr, pi] = rings(x - BR - 2, y - BR - 2, x + BR + 2, y + BR + 2, BR + 2, 1);
    put(solid(g), prism(P, front, pr, pi, top, top + 2));
    mk("path", { d: poly(ringAt(P, disc(x, y, BR), top + 2)), class: "nf dash" }, g);
    const grp = mk("g", {}, g), dome = solid(grp), stem = solid(grp), knob = mk("circle", { r: 1.6, class: "dot off" }, grp);
    return { k, x, y, dome, stem, knob, tw: tween(REST[k], 380), drawn: NaN };
  });

  function draw(b, z) {
    if (z === b.drawn) return;
    b.drawn = z;
    const z0 = top + 2 + z, foot = disc(b.x, b.y, BR), mid = disc(b.x, b.y, BR - 2), cap = disc(b.x, b.y, 4), capIn = disc(b.x, b.y, 3);
    b.dome.sil.setAttribute("d", poly(hull(ringAt(P, foot, z0).concat(ringAt(P, mid, z0 + 6), ringAt(P, cap, z0 + 10.5)))));
    b.dome.cr.setAttribute("d", open(ringAt(P, run(capIn, front), z0 + 10.5)) + open(ringAt(P, run(foot, front), z0 + 0.8)));
    const [sr, si] = rings(b.x - 1.2, b.y - 1.2, b.x + 1.2, b.y + 1.2, 1.2, 0.4);
    put(b.stem, prism(P, front, sr, si, z0 + 10.5, z0 + 14));
    place(b.knob, P(b.x, b.y, z0 + 14.5));
  }

  const L = register(stage, (_dt, now) => {
    let m = false;
    for (const b of bells) { draw(b, tval(b.tw, now)); if (!tdone(b.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);

  const centres = bells.map((b) => P(b.x, b.y, top + 6 + REST[b.k]));
  const half = Math.abs(centres[1][0] - centres[0][0]) / 2;
  function hit([sx, sy]) {
    let best = -1, bd = Infinity;
    centres.forEach((c, k) => { const dx = Math.abs(sx - c[0]); if (dx < half && Math.abs(sy - c[1]) < 50 && dx < bd) { bd = dx; best = k; } });
    return best;
  }

  let act = -2;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act >= 0 ? act : HOME;
    act = a;
    bells.forEach((b) => {
      const d = Math.abs(b.k - from), on = a < 0 ? b.k === HOME : b.k === a;
      tset(b.tw, a < 0 ? REST[b.k] : b.k === a ? jump : jump * (d === 1 ? 0.5 : 0.22), now, d * 35);
      b.dome.sil.classList.toggle("hi", on);
      b.knob.setAttribute("class", on ? "dot" : "dot off");
    });
    read.textContent = a < 0 ? "rest" : "desk " + (a + 1);
    L.wake();
  }
  setActive(-1);
  // Pandora: the page's three ways to reach us ring their bell (lq-go = bell index, -1 rest)
  const go = (e) => { ext = +e.detail; setActive(ext); };
  stage.addEventListener("lq-go", go); bag.add(() => stage.removeEventListener("lq-go", go));

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(ext) }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { jump = clamp(v, 0, 30); if (act >= 0) { const a = act; act = -2; setActive(a); } }, destroy: bag.dispose };
}

hairline({
  name: "contact-desk",
  means: "A reception counter with three service bells: the bell under the pointer jumps as if struck, its neighbours less.",
  rules: [1, 2, 4, 9],
  range: [12, 20, 28],
  tour: [[150, 120], [205, 140], [255, 165], null],
  mount,
});
})();
