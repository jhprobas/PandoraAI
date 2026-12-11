/* Marketplace page (WordPress: enqueue on the Marketplace page only). Hooks: [data-mk], [data-cmp], [data-yr], .mk-a, .mk-steps */
(function(){
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function seen(el, cb, t){ if (!el) return; if (!('IntersectionObserver' in window)) return cb(); new IntersectionObserver(function(e, o){ if (e[0].isIntersecting){ cb(); o.disconnect(); } }, { threshold: t || .3 }).observe(el); }
  // animate visuals when they come into view
  [].forEach.call(document.querySelectorAll('.mk-a, .mk-st, [data-yr]'), function(el){ seen(el, function(){ el.classList.add('inview'); }, .35); });

  // hero: pick a product, see its effect on every goal
  var mk = document.querySelector('[data-mk]');
  if (mk){
    var goals = [].slice.call(mk.querySelectorAll('.mk-g')), prods = [].slice.call(mk.querySelectorAll('.mk-p'));
    var base = goals.map(function(g){ return +g.querySelector('[data-v]').textContent; });
    function count(el, to){ var from = +el.textContent; if (RM || from === to){ el.textContent = to; return; } var t0 = performance.now(); (function f(t){ var k = Math.min(1, (t - t0) / 700); el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(f); })(t0); }
    function pick(p){
      prods.forEach(function(q){ var on = q === p; q.classList.toggle('on', on); q.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      var after = p.getAttribute('data-after').split(',').map(Number);
      goals.forEach(function(g, i){ g.querySelector('u').style.setProperty('--p', after[i]); g.classList.toggle('up', after[i] > base[i]); count(g.querySelector('[data-v]'), after[i]); });
    }
    prods.forEach(function(p){ p.addEventListener('click', function(){ pick(p); }); });
    // start at "today", then show the first product once the panel is seen
    goals.forEach(function(g, i){ g.querySelector('u').style.setProperty('--p', base[i]); });
    seen(mk, function(){ setTimeout(function(){ pick(prods[0]); }, RM ? 0 : 900); }, .4);
  }

  // compare: tabs
  var cmp = document.querySelector('[data-cmp]');
  if (cmp){
    var tabs = [].slice.call(cmp.querySelectorAll('[role=tab]'));
    function show(k){ tabs.forEach(function(t){ t.setAttribute('aria-selected', t.dataset.k === k ? 'true' : 'false'); }); [].forEach.call(cmp.querySelectorAll('.mk-tb'), function(p){ p.classList.toggle('on', p.dataset.t === k); }); }
    tabs.forEach(function(t, i){
      t.addEventListener('click', function(){ show(t.dataset.k); });
      t.addEventListener('keydown', function(e){ var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); show(n.dataset.k); });
    });
  }

  // year: hover or focus a month to read its move
  var yr = document.querySelector('[data-yr]');
  if (yr){
    var bars = [].slice.call(yr.querySelectorAll('.mk-yb')), m = yr.querySelector('[data-ym]'), v = yr.querySelector('[data-yv]'), k = yr.querySelector('[data-yk]');
    function sel(b){ bars.forEach(function(x){ x.classList.toggle('on', x === b); }); m.textContent = b.dataset.m; v.textContent = b.dataset.mv; k.textContent = b.dataset.kept; }
    bars.forEach(function(b){ ['mouseenter', 'focus', 'click'].forEach(function(ev){ b.addEventListener(ev, function(){ sel(b); }); }); });
    sel(bars[bars.length - 1]);
  }
})();
