/* Liniqo Live figure for the About page (licensed to the site owner via the Liniqo MCP; for their products and clients):
   customer-journey, in "Now with Pandora AI". Source unchanged. Needs liniqo-kernel.js. */
(function(){
const {
  Cam, clamp, facing, fit, hull, open, prism, proj, rings, rrect, circ, ringAt, poly, seg, run, unproj,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const PTS = [[0, 0], [62, 0], [62, 52], [124, 52], [124, 104]], NAMES = ["aware", "visit", "trial", "buy", "loyal"], HOME = 1;
const PW = 12, PADR = 12, BZ = 4;
const at = (R, cx, cy, n = 24) => circ(R, n).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));

function mount({ stage, svg, read, scroll }, value) {
  const bag = disposer();
  let hop = value;
  const C = Cam(45, 0.5, 1.32);
  const X0 = -22, Y0 = -36, X1 = 162, Y1 = 122;
  fit(C, [[X0, Y0, 0], [X1, Y1, 0], [X1, Y0, 0], [X0, Y1, 0], [0, 0, 50], [X0 - 18, Y1 + 18, 0], [X1 + 18, Y0 - 18, 0]], 200, 170);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const fl = [], X = 18;
  for (const t of [X0, 62, X1]) fl.push(seg(P(t, Y0 - X, 0), P(t, Y1 + X, 0)));
  for (const t of [Y0, 52, Y1]) fl.push(seg(P(X0 - X, t, 0), P(X1 + X, t, 0)));
  mk("path", { d: fl.join(""), class: "nf dash" }, g);
  const [br, bi] = rings(X0, Y0, X1, Y1, 9, 2);
  put(solid(g), prism(P, front, br, bi, 0, BZ));

  for (let k = 0; k < 4; k++) {
    const [a, b] = [PTS[k], PTS[k + 1]];
    const [r, i] = rings(Math.min(a[0], b[0]) - PW / 2, Math.min(a[1], b[1]) - PW / 2, Math.max(a[0], b[0]) + PW / 2, Math.max(a[1], b[1]) + PW / 2, PW / 2, 1);
    const st = solid(g); st.g.classList.add("soft"); put(st, prism(P, front, r, i, BZ, BZ + 1.2));   // Pandora: path in the light line colour
  }
  const items = [];
  PTS.forEach(([x, y], k) => {
    const pg = mk("g", {}, null);
    const pd = solid(pg); pd.g.classList.add("soft"); put(pd, prism(P, front, at(PADR, x, y), at(PADR - 1.6, x, y), BZ + 1.2, BZ + 2.6));
    if (k === HOME) mk("path", { d: poly(ringAt(P, at(9, x, y), BZ + 2.6)), class: "nf dash" }, pg);
    items.push({ d: x + y, g: pg });
  });
  const kiosks = PTS.map(([x, y], k) => {
    const kx = x + 10, ky = y - 26, body = rings(kx, ky, kx + 16, ky + 16, 2, 0.8), kg = mk("g", {}, null);
    put(solid(kg), prism(P, front, body[0], body[1], BZ, BZ + 15));
    mk("path", { d: poly([P(kx + 5, ky + 16, BZ), P(kx + 11, ky + 16, BZ), P(kx + 11, ky + 16, BZ + 11), P(kx + 5, ky + 16, BZ + 11)]), class: "nf lo" }, kg);
    mk("path", { d: poly(ringAt(P, rrect(kx, ky, kx + 16, ky + 16, 2, 3), BZ + 15)), class: "nf dash" }, kg);
    const roof = solid(kg), rf = rrect(kx - 3, ky - 3, kx + 19, ky + 19, 2, 3), rt = rrect(kx + 6, ky + 6, kx + 10, ky + 10, 1.5, 3), rc = rrect(kx - 2, ky - 2, kx + 18, ky + 18, 2, 3);
    const drawRoof = (z) => put(roof, { sil: poly(hull(ringAt(P, rf, BZ + 15 + z).concat(ringAt(P, rt, BZ + 29 + z)))), crease: open(ringAt(P, run(rc, front), BZ + 16 + z)) });
    drawRoof(0);
    items.push({ d: kx + ky + 16, g: kg });
    return { k, x, y, roof, drawRoof, tw: tween(0, 420), rd: 0 };
  });
  items.sort((p, q) => p.d - q.d).forEach((it) => g.appendChild(it.g));
  const pg = mk("g", {}, g), pawn = solid(pg), head = solid(pg), dot = mk("circle", { r: 1.4, class: "dot" }, pg);
  let slot = null;

  const tw = tween(HOME);
  let drawn = NaN;
  function draw(t) {
    if (t === drawn) return;
    drawn = t;
    const k = clamp(Math.floor(t), 0, 3), f = t - k, [a, b] = [PTS[k], PTS[k + 1]];
    const x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, z = BZ + 2.6 + hop * Math.abs(Math.sin(Math.PI * t));
    const before = items.filter((it) => it.d < x + y + 0.5).pop();
    if (before !== slot) { slot = before; if (before) before.g.after(pg); else g.insertBefore(pg, items[0].g); }
    put(pawn, { sil: poly(hull(ringAt(P, at(9, x, y, 20), z).concat(ringAt(P, at(4, x, y, 16), z + 20)))), crease: open(ringAt(P, run(at(8, x, y, 20), front), z + 2)) });
    put(head, prism(P, front, at(6.6, x, y, 20), null, z + 20, z + 29));
    place(dot, P(x, y, z + 29));
  }

  const L = register(stage, (_dt, now) => {
    draw(tval(tw, now));
    let m = !tdone(tw, now);
    for (const kk of kiosks) { const z = tval(kk.tw, now); if (z !== kk.rd) { kk.rd = z; kk.drawRoof(z); } if (!tdone(kk.tw, now)) m = true; }
    return m;
  });
  bag.add(L.unregister);

  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, BZ);
    if (x < X0 || x > X1 || y < Y0 || y > Y1) return -1;
    let best = -1, bd = Infinity;
    PTS.forEach(([px, py], k) => { const d = Math.hypot(x - px - 6, y - py + 6); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  let act = -2;
  function setActive(a) {
    if (a === act) return;
    act = a;
    const s = a < 0 ? HOME : a;
    tset(tw, s, performance.now(), 0);
    kiosks.forEach((kk) => { kk.roof.sil.classList.toggle("hi", kk.k === s); tset(kk.tw, a >= 0 && kk.k <= a ? 16 * (1 - (a - kk.k) * 0.2) : 0, performance.now(), Math.abs(kk.k - s) * 35); });
    read.textContent = a < 0 ? "rest" : NAMES[a];
    L.wake();
  }
  setActive(-1);

  // Pandora (9 Dec): scrolling walks the pawn from the first station to the last, lifting each roof it reaches;
  // the pointer can still send it to any station, and it goes back to the scroll position when the pointer leaves
  let over = false, sk = 0;
  bag.add(scroll((p) => { sk = clamp(Math.floor(((p - 0.12) / 0.4) * PTS.length), 0, PTS.length - 1); if (!over) setActive(sk); }));
  bag.add(pointer(stage, { move: (p) => { const h = hit(p); over = h >= 0; setActive(over ? h : sk); }, leave: () => { over = false; setActive(sk); } }));
  bag.add(() => svg.replaceChildren());
  return { set: (v) => { hop = clamp(v, 0, 26); drawn = NaN; L.wake(); }, destroy: bag.dispose };
}

hairline({ name: "customer-journey", means: "A path past five stations: the pawn walks to the station nearest the pointer, lifting the roofs it has passed.", rules: [1, 4, 5, 8], scroll: true, range: [6, 14, 24], tour: [[250, 150], [300, 200], [130, 130], null], mount });
})();
