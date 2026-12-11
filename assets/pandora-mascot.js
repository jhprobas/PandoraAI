/*!
 * <pandora-mascot> : the Pandora advisor mascot as a plain web component.
 * For the PandoraTax.AI website (WordPress). No build step, no framework.
 *
 * Face engine: MD's mascot.js (eye model ported from bloub, MIT, (c) 2026 Jeremy Perret),
 * inlined below unchanged in shape and values. Behaviour matches the app preview:
 * blink every 2 to 4.5s, idle drift, pointer follow, 0.45s morph, excited hops, happy sways.
 *
 * Usage:
 *   <script src="/wp-content/themes/pandora/js/pandora-mascot.js" defer></script>
 *   <pandora-mascot face="happy" size="80" follow></pandora-mascot>
 *   <pandora-mascot face="proud" notify size="64"></pandora-mascot>
 *
 * Attributes:
 *   face    neutral | happy (default) | excited | proud | surprised | confused
 *   notify  adds the bite and the Rich Blue dot
 *   follow  eyes follow the pointer
 *   size    height in px (use a space token: 24, 64, 80, 96, 160)
 *   still   no motion at all (static face)
 *   react   "view" : plays the face once when it scrolls into view (from neutral)
 *   outline line version: the body drawn as an outline, eyes solid (for small icon use)
 *
 * JS:  el.face = 'excited'   (or el.setAttribute('face','excited'))
 *
 * Colour: the body takes currentColor (ink on light, white on dark). The dot uses
 * --pt-color-action-primary. Never recolour the body blue.
 * Reduced motion: shows the face still (no drift, hops, follow or blink).
 * Off screen: the animation pauses.
 */
(() => {
  if (customElements.get('pandora-mascot')) return

  // ---------- engine (from mascot.js) ----------
  const VB_W = 216.39, VB_H = 229.75
  const BODY = 'M216.39,132.45c0,37.79-21.54,70.54-53,86.66-.05.03-.09.05-.14.07-14.12,6.53-29.79,10.29-46.31,10.54-.63.02-1.27.03-1.91.03-63.53,0-115.03-51.5-115.03-115.03S46.83,4.5,106.26.02c3.97-.29,7.11,3.32,6.3,7.22l-4.32,20.81c-.79,3.82,2.21,7.4,6.1,7.21q2.36-.12,4.75-.12C172.83,35.14,216.39,78.71,216.39,132.45Z'
  const BODY_NOTIF = 'M216.39,132.45c0,37.79-21.54,70.54-53,86.66-.05.03-.09.05-.14.07-14.12,6.53-29.79,10.29-46.31,10.54-.63.02-1.27.03-1.91.03-63.53,0-115.03-51.5-115.03-115.03S46.83,4.5,106.26.02c3.97-.29,7.11,3.32,6.3,7.22l-4.32,20.81c-.79,3.82,2.21,7.4,6.1,7.21,1.58-.07,3.16-.11,4.75-.11,7.07,0,13.96.75,20.6,2.18,1.31.29,1.98,1.72,1.36,2.91-2.76,5.27-4.32,11.26-4.32,17.61,0,20.99,17.08,38.07,38.08,38.07,10.27,0,19.6-4.09,26.45-10.72.96-.93,2.52-.69,3.16.48C212.05,99.56,216.39,115.5,216.39,132.45Z'
  const DOT = { cx: 174.81, cy: 57.84, r: 25.07 }
  const HEAD = { x: 114, y: 128, r: 96 }
  const eye = (w, h, tilt = 0, open = 1) => ({ w, h, tilt, open })
  const pair = (w, h, tilt = 0, open = 1) => [eye(w, h, tilt, open), eye(w, h, -tilt, open)]
  const EXPRESSIONS = {
    neutral:   { gaze: { yaw: 4, pitch: 6, roll: -4 }, split: 15.5, eyes: pair(0.186, 0.412) },
    surprised: { gaze: { yaw: 3, pitch: -3, roll: 0 }, split: 19, eyes: pair(0.45, 0.47) },
    excited:   { gaze: { yaw: 6, pitch: -14, roll: 0 }, split: 19.5, eyes: pair(0.4, 0.56, -10) },
    happy:     { gaze: { yaw: 4, pitch: 4, roll: 0 }, split: 17.5, eyes: pair(0.3, 0.2, 22) },
    proud:     { gaze: { yaw: -8, pitch: 20, roll: -8 }, split: 16, eyes: pair(0.32, 0.15, 10) },
    confused:  { gaze: { yaw: -14, pitch: 3, roll: 8 }, split: 16.5, eyes: [eye(0.2, 0.44, -18), eye(0.28, 0.17, 14)] }
  }
  const deg = (d) => (d * Math.PI) / 180
  const r2 = (v) => Math.round(v * 100) / 100
  const lerp = (a, b, t) => a + (b - a) * t
  function spin(u, v, a) {
    const c = Math.cos(a), s = Math.sin(a)
    return [[u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s],
            [v[0] * c - u[0] * s, v[1] * c - u[1] * s, v[2] * c - u[2] * s]]
  }
  function eyePoses(gaze, R, split) {
    let f = [0, 0, 1], right = [1, 0, 0], down = [0, 1, 0]
    ;[f, right] = spin(f, right, deg(gaze.yaw))
    ;[down, f] = spin(down, f, deg(gaze.pitch))
    ;[right, down] = spin(right, down, deg(gaze.roll))
    const build = (side) => {
      const [ef, er] = spin(f, right, deg(split * side))
      return { x: ef[0] * R, y: ef[1] * R, a: er[0], b: er[1], c: down[0], d: down[1], depth: ef[2] }
    }
    return [build(-1), build(1)]
  }
  function capsulePath(w, h) {
    const hw = Math.max(w, 0.01) / 2, hh = Math.max(h, 0.01) / 2, r = Math.min(hw, hh)
    return `M${r2(-hw)} ${r2(-hh + r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(-hw + r)} ${r2(-hh)}L${r2(hw - r)} ${r2(-hh)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(hw)} ${r2(-hh + r)}L${r2(hw)} ${r2(hh - r)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(hw - r)} ${r2(hh)}L${r2(-hw + r)} ${r2(hh)}A${r2(r)} ${r2(r)} 0 0 1 ${r2(-hw)} ${r2(hh - r)}Z`
  }
  function blend(a, b, t) {
    const le = (x, y) => ({ w: lerp(x.w, y.w, t), h: lerp(x.h, y.h, t), tilt: lerp(x.tilt, y.tilt, t), open: lerp(x.open, y.open, t) })
    return {
      gaze: { yaw: lerp(a.gaze.yaw, b.gaze.yaw, t), pitch: lerp(a.gaze.pitch, b.gaze.pitch, t), roll: lerp(a.gaze.roll, b.gaze.roll, t) },
      split: lerp(a.split, b.split, t),
      eyes: [le(a.eyes[0], b.eyes[0]), le(a.eyes[1], b.eyes[1])]
    }
  }
  function eyes(expr, { lid = 1, dYaw = 0, dPitch = 0 } = {}) {
    const g = { yaw: expr.gaze.yaw + dYaw, pitch: expr.gaze.pitch + dPitch, roll: expr.gaze.roll }
    return eyePoses(g, HEAD.r, expr.split).flatMap((e, i) => {
      if (e.depth <= 0.02) return []
      const cfg = expr.eyes[i]
      const phi = deg(cfg.tilt), cp = Math.cos(phi), sp = Math.sin(phi)
      const ax = e.a * cp + e.c * sp, ay = e.b * cp + e.d * sp
      const cx = -e.a * sp + e.c * cp, cy = -e.b * sp + e.d * cp
      const k = 0.06 + 0.94 * Math.min(1, Math.max(0, Math.min(lid, cfg.open)))
      return [{ d: capsulePath(cfg.w * HEAD.r, cfg.h * HEAD.r),
        transform: `matrix(${r2(ax)},${r2(ay * k)},${r2(cx)},${r2(cy * k)},${r2(HEAD.x + e.x)},${r2(HEAD.y + e.y)})` }]
    })
  }

  // ---------- shared helpers ----------
  const noise = (t, p, s) => { const a = (t / p) * Math.PI * 2; return 0.55 * Math.sin(a + s) + 0.3 * Math.sin(2 * a + s * 1.7 + 1.1) + 0.15 * Math.sin(3 * a + s * 2.3 + 2.4) }
  const ease = (t) => 1 - (1 - t) ** 5
  const MORPH = 0.45
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let pointer = null
  addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY } }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => { pointer = null })
  let uid = 0

  class PandoraMascot extends HTMLElement {
    static get observedAttributes() { return ['face', 'notify', 'size'] }
    constructor() {
      super()
      this.id_ = 'pm' + (++uid)
      this.seed = Math.random() * 100
      const root = this.attachShadow({ mode: 'open' })
      root.innerHTML = `<style>
        :host{display:inline-block;line-height:0;color:inherit;vertical-align:middle}
        svg{height:var(--pm-size,80px);width:auto;overflow:visible;display:block}
        .ol,.olh{display:none}
        :host([outline]) .rig>rect{display:none}
        :host([outline]) .ol,:host([outline]) .olh{display:inline}
      </style>
      <svg viewBox="0 0 ${VB_W} ${VB_H}" aria-hidden="true" focusable="false">
        <defs><mask id="${this.id_}" maskUnits="userSpaceOnUse" x="0" y="0" width="${VB_W}" height="${VB_H}">
          <path class="body" fill="#fff"/><g class="holes"></g></mask></defs>
        <g class="rig"><rect width="${VB_W}" height="${VB_H}" fill="currentColor" mask="url(#${this.id_})"/>
          <path class="ol" fill="none" stroke="currentColor" stroke-width="var(--pm-stroke,14)" stroke-linejoin="round"/><g class="olh" fill="currentColor"></g>
          <circle class="dot" fill="var(--pt-color-action-primary, #0033e6)"/></g>
      </svg>`
      this.svg = root.querySelector('svg')
      this.bodyEl = root.querySelector('.body')
      this.holesEl = root.querySelector('.holes')
      this.dotEl = root.querySelector('.dot')
      this.rigEl = root.querySelector('.rig')
      this.olEl = root.querySelector('.ol')
      this.olhEl = root.querySelector('.olh')
      const start = EXPRESSIONS[this.getAttribute('face')] || EXPRESSIONS.happy
      this.from = this.to = this.cur = start
      this.toName = this.getAttribute('face') || 'happy'
      this.t0 = -10
      this.look = { yaw: 0, pitch: 0 }; this.follow = 0
      this.moveW = { excited: 0, happy: 0 }
      this.nextBlink = 1.4 + Math.random() * 2; this.blinkAt = -10
      this.last = 0; this.visible = true
      this.frame = this.frame.bind(this)
    }
    get face() { return this.toName }
    set face(v) { this.setAttribute('face', v) }
    connectedCallback() {
      this.applySize()
      this.drawStatic()
      this.io = new IntersectionObserver(([e]) => {
        this.visible = e.isIntersecting
        if (this.visible && this.getAttribute('react') === 'view' && !this.played) {
          this.played = true
          const target = this.getAttribute('face') || 'happy'
          this.from = this.cur = EXPRESSIONS.neutral; this.to = EXPRESSIONS[target]; this.toName = target; this.t0 = performance.now() / 1000
        }
        if (this.visible) this.kick()
      })
      this.io.observe(this)
      reduce.addEventListener?.('change', () => this.kick())
    }
    disconnectedCallback() { this.io?.disconnect(); cancelAnimationFrame(this.raf); this.raf = 0 }
    attributeChangedCallback(name, _o, v) {
      if (name === 'size') return this.applySize()
      if (name === 'face' && EXPRESSIONS[v] && v !== this.toName) {
        this.from = this.cur; this.to = EXPRESSIONS[v]; this.toName = v; this.t0 = performance.now() / 1000
      }
      this.kick()
    }
    applySize() { const s = parseFloat(this.getAttribute('size')); if (s) this.style.setProperty('--pm-size', s + 'px') }
    get isStill() { return this.hasAttribute('still') || reduce.matches }
    drawStatic() {
      const n = this.hasAttribute('notify')
      this.bodyEl.setAttribute('d', n ? BODY_NOTIF : BODY); this.olEl.setAttribute('d', n ? BODY_NOTIF : BODY)
      this.dotEl.setAttribute('cx', DOT.cx); this.dotEl.setAttribute('cy', DOT.cy); this.dotEl.setAttribute('r', n ? DOT.r : 0)
      this.cur = this.to
      this.holesEl.innerHTML = eyes(this.to).map((e) => `<path fill="#000" d="${e.d}" transform="${e.transform}"/>`).join('')
      this.olhEl.innerHTML = this.holesEl.innerHTML.replace(/fill="#000"/g, '')
      this.rigEl.removeAttribute('transform')
    }
    kick() {
      if (this.isStill) { cancelAnimationFrame(this.raf); this.raf = 0; return this.drawStatic() }
      if (!this.raf && this.visible) this.raf = requestAnimationFrame(this.frame)
    }
    frame(ms) {
      this.raf = 0
      if (!this.visible || this.isStill) return this.drawStatic()
      const t = ms / 1000 + this.seed
      const now = ms / 1000
      const dt = Math.min(0.05, now - this.last || 0); this.last = now
      const k = 1 - Math.exp(-dt * 10)
      // pointer aim
      let aim = { yaw: 0, pitch: 0 }, followAim = 0
      if (this.hasAttribute('follow') && pointer) {
        const r = this.svg.getBoundingClientRect(), Z = 48
        if (pointer.x >= r.left - Z && pointer.x <= r.right + Z && pointer.y >= r.top - Z && pointer.y <= r.bottom + Z) {
          const cx = r.left + (HEAD.x / VB_W) * r.width, cy = r.top + (HEAD.y / VB_H) * r.height
          const dx = (pointer.x - cx) / Math.max(r.width, 120), dy = (pointer.y - cy) / Math.max(r.height, 120)
          aim = { yaw: 32 * Math.tanh(dx * 1.6), pitch: -26 * Math.tanh(dy * 1.6) }; followAim = 1
        }
      }
      this.look.yaw += (aim.yaw * followAim - this.look.yaw) * k
      this.look.pitch += (aim.pitch * followAim - this.look.pitch) * k
      this.follow += (followAim - this.follow) * k
      this.cur = blend(this.from, this.to, ease(Math.min(1, (now - this.t0) / MORPH)))
      // blink every 2 to 4.5s, 180ms
      if (now >= this.nextBlink) { this.blinkAt = now; this.nextBlink = now + 2 + Math.random() * 2.5 }
      const bk = (now - this.blinkAt) / 0.18
      const lid = bk >= 0 && bk <= 1 ? (bk < 0.45 ? 1 - bk / 0.45 : (bk - 0.45) / 0.55) : 1
      const wander = 1 - 0.75 * this.follow
      const live = {
        lid,
        dYaw: (noise(t, 11.3, 0.4) * 5.5 + noise(t, 3.7, 2.1) * 1.6) * wander + this.look.yaw - this.cur.gaze.yaw * 0.6 * this.follow,
        dPitch: (noise(t, 9.1, 1.3) * 4.2 + noise(t, 4.3, 0.7) * 1.3) * wander + this.look.pitch - this.cur.gaze.pitch * 0.6 * this.follow
      }
      // body motion for 3s after a change to excited or happy
      const active = now - this.t0 < 3
      for (const m of ['excited', 'happy']) this.moveW[m] += (((this.toName === m && active) ? 1 : 0) - this.moveW[m]) * (1 - Math.exp(-dt * 6))
      const ex = this.moveW.excited, hp = this.moveW.happy
      const hop = Math.abs(Math.sin(t * Math.PI * 2.4)), land = Math.max(0, 1 - hop * 4)
      const ty = -hop * 9 * ex - Math.abs(Math.sin(t * Math.PI * 1.6)) * 3 * hp
      const rot = Math.sin(t * Math.PI * 4.8) * 3.5 * ex + Math.sin(t * Math.PI * 1.6) * 4 * hp
      const sx = 1 + land * 0.06 * ex, sy = 1 - land * 0.06 * ex
      this.rigEl.setAttribute('transform', `translate(108.2 229.75) translate(0 ${ty.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(-108.2 -229.75)`)
      const n = this.hasAttribute('notify')
      this.bodyEl.setAttribute('d', n ? BODY_NOTIF : BODY); this.olEl.setAttribute('d', n ? BODY_NOTIF : BODY)
      this.dotEl.setAttribute('cx', DOT.cx); this.dotEl.setAttribute('cy', DOT.cy); this.dotEl.setAttribute('r', n ? DOT.r : 0)
      this.holesEl.innerHTML = eyes(this.cur, live).map((e) => `<path fill="#000" d="${e.d}" transform="${e.transform}"/>`).join('')
      if (this.hasAttribute('outline')) this.olhEl.innerHTML = this.holesEl.innerHTML.replace(/fill="#000"/g, '')
      this.raf = requestAnimationFrame(this.frame)
    }
  }
  customElements.define('pandora-mascot', PandoraMascot)
})()
