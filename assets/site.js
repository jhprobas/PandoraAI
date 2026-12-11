/* REVIEW HELPER (design review only, remove before the WordPress launch): when the page reloads after an update,
   reopen the page and scroll position you were on instead of Home. Clicking Home in the menu still goes Home. */
(function(){try{
  var K='pa-review-last',S='pa-review-y',here=(location.pathname.split('/').pop()||'index.html'),
      ref=document.referrer||'',nav=sessionStorage.getItem('pa-nav'),internal=!!nav||(!!ref&&ref.indexOf(location.origin==='null'?'file://':location.origin)===0),
      last=JSON.parse(localStorage.getItem(K)||'null'),fresh=last&&Date.now()-last.t<30*60*1000;
  sessionStorage.removeItem('pa-nav');
  /* a click on any link to another page of the site marks the next load as a real visit, so it is never redirected */
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;var h=a.getAttribute('href')||'';if(/^(#|mailto:|tel:|https?:)/.test(h))return;sessionStorage.setItem('pa-nav','1');},true);
  if(!internal&&fresh){
    if(last.p!==here&&here==='index.html'){sessionStorage.setItem(S,String(last.y||0));location.replace(last.p);return;}
    if(last.p===here)sessionStorage.setItem(S,String(last.y||0));
  }
  var y=sessionStorage.getItem(S);
  if(y!==null){sessionStorage.removeItem(S);if('scrollRestoration' in history)history.scrollRestoration='manual';
    var go=function(){scrollTo(0,+y);};addEventListener('load',function(){go();setTimeout(go,400);setTimeout(go,1200);});}
  var save=function(){localStorage.setItem(K,JSON.stringify({p:here,y:Math.round(scrollY),t:Date.now()}));},q=0;
  addEventListener('scroll',function(){if(q)return;q=setTimeout(function(){q=0;save();},300);},{passive:true});
  addEventListener('pagehide',save);save();
}catch(e){}})();
/* Pandora AI website v4: behaviour. Plain JS so it ports to WordPress. Everything still works with motion off. */
(function(){
  var root = document.documentElement; root.classList.add('js');
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s, c){ return (c||document).querySelector(s); }, $$ = function(s, c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); };
  function money(v){ return '$' + Math.round(v).toLocaleString('en-US'); }

  /* menu */
  document.addEventListener('click', function(e){ var b = e.target.closest('[data-menu]'); if (!b) return; var m = $('#mnav'), o = m.hasAttribute('hidden'); o ? m.removeAttribute('hidden') : m.setAttribute('hidden',''); b.setAttribute('aria-expanded', o); });

  /* headline words rise */
  $$('[data-words]').forEach(function(el){
    var d = 0, nodes = Array.prototype.slice.call(el.childNodes); el.textContent = '';
    nodes.forEach(function(n){ var cls = n.nodeType === 1 ? n.className : ''; n.textContent.split(/(\s+)/).forEach(function(w){ if (!w) return; if (/^\s+$/.test(w)){ el.appendChild(document.createTextNode(' ')); return; } var o = document.createElement('span'); o.className = 'w'; var s = document.createElement('span'); s.textContent = w; if (cls) s.className = cls; s.style.setProperty('--d', d++); o.appendChild(s); el.appendChild(o); }); });
  });

  /* line drawings: measure each stroke so it can draw itself */
  $$('.draw .ln').forEach(function(p){ try { var l = Math.ceil(p.getTotalLength ? p.getTotalLength() : 600); p.style.setProperty('--len', l); } catch(e){} });

  /* in view */
  var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting){ e.target.classList.add('inview'); e.target.dispatchEvent(new CustomEvent('inview')); io.unobserve(e.target); } }); }, {threshold:.22, rootMargin:'0px 0px -6% 0px'});
  $$('.rv,[data-words],.draw,.rv-seg,.qtr,[data-iv]').forEach(function(el){ io.observe(el); });

  /* count up */
  $$('[data-count]').forEach(function(el){
    var to = +el.getAttribute('data-count'), pre = el.getAttribute('data-pre')||'', suf = el.getAttribute('data-suf')||'', fmt = function(v){ return pre + Math.round(v).toLocaleString('en-US') + suf; };
    if (RM){ el.textContent = fmt(to); return; }
    el.textContent = fmt(0);
    var o = new IntersectionObserver(function(es){ if (!es[0].isIntersecting) return; o.disconnect(); var t0 = performance.now(); (function f(t){ var p = Math.min(1,(t-t0)/1400); p = 1-Math.pow(1-p,3); el.textContent = fmt(to*p); if (p<1) requestAnimationFrame(f); })(t0); }, {threshold:.6});
    o.observe(el);
  });

  /* hero: the app tilts toward the pointer; floating cards drift with it */
  $$('[data-tilt]').forEach(function(st){
    var app = $('.app', st), fl = $$('.float', st);
    if (RM) return;
    st.addEventListener('pointermove', function(e){ var r = st.getBoundingClientRect(), x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5; app.style.transform = 'rotateY(' + (x*7) + 'deg) rotateX(' + (-y*6) + 'deg)'; fl.forEach(function(f,i){ var k = (i+1)*10; f.style.transform = 'translate(' + (x*k) + 'px,' + (y*k) + 'px)'; }); });
    st.addEventListener('pointerleave', function(){ app.style.transform = ''; fl.forEach(function(f){ f.style.transform = ''; }); });
  });

  /* app tabs in the hero: switching entity changes the numbers */
  $$('[data-ent-tabs]').forEach(function(box){
    var bs = $$('button', box);
    bs.forEach(function(b){ b.addEventListener('click', function(){ bs.forEach(function(x){ x.setAttribute('aria-selected', x === b); }); var t = b.getAttribute('data-show'); $$('[data-ent]').forEach(function(c){ c.style.opacity = (t === 'all' || c.getAttribute('data-ent') === t) ? 1 : .35; }); }); });
  });

  /* sticky story: the step on the left follows the panel on the right */
  $$('[data-story]').forEach(function(s){
    var steps = $$('.stp', s), pnls = $$('.pnl', s);
    function set(i){ steps.forEach(function(x,j){ x.classList.toggle('on', i===j); }); }
    set(0);
    steps.forEach(function(x,i){ x.addEventListener('click', function(){ pnls[i].scrollIntoView({behavior: RM?'auto':'smooth', block:'center'}); }); });
    function onScroll(){
      var mid = innerHeight/2, best = 0;
      pnls.forEach(function(p,i){ var r = p.getBoundingClientRect(); if (r.top < mid) best = i; var pr = Math.max(0, Math.min(1, (mid - r.top)/r.height)); var bar = $('.bar i', steps[i]); if (bar) bar.style.width = (pr*100) + '%'; });
      set(best);
    }
    addEventListener('scroll', onScroll, {passive:true}); onScroll();
  });

  /* chat: suggested replies answer in the app's voice */
  var ANSW = {
    'How did we get this?': 'Your 2026 income so far, minus what you have already paid, split across the remaining quarter. Your advisor checked it on Nov 12.',
    'How to pay': 'Pay through IRS Direct Pay by Jan 15, 2027. I can add a reminder for Jan 8 and send your advisor the confirmation.',
    'Remind me later': 'Done. I will remind you on Jan 8 and again on Jan 14.',
    'Can I lower it?': 'Yes. A Solo 401(k) contribution before Dec 31 could lower it by about $4,700. Want me to add it to your plan?',
    'What should I do first?': 'Upload your W-2 from Acme when it arrives in late January. Everything else for 2026 is on track.',
    'Talk to my advisor': 'I have asked Troy. Your team replies within 24 to 48 hours, usually sooner.'
  };
  function chatBind(box){
    var list = $('.chat-b', box);
    $$('.sugg button', box).forEach(function(b){ b.addEventListener('click', function(){
      var q = b.textContent.trim(), sg = b.closest('.sugg');
      var me = document.createElement('div'); me.className = 'msg me'; me.innerHTML = '<div class="bb"></div>'; $('.bb', me).textContent = q; list.insertBefore(me, sg);
      var ty = document.createElement('div'); ty.className = 'msg'; ty.innerHTML = '<pandora-mascot face="happy" size="28"></pandora-mascot><div class="bb"><span class="typing"><i></i><i></i><i></i></span></div>'; list.insertBefore(ty, sg);
      sg.style.display = 'none'; list.scrollTop = list.scrollHeight;
      setTimeout(function(){ $('.bb', ty).textContent = ANSW[q] || 'Let me check that with your advisor.'; sg.style.display = ''; list.scrollTop = list.scrollHeight; }, RM ? 0 : 900);
    }); });
  }
  $$('[data-chat]').forEach(chatBind);

  /* strategies: tick to add, total updates */
  $$('[data-strats]').forEach(function(box){
    var rows = $$('.st-row', box), sum = $('[data-sum]', box), base = +box.getAttribute('data-base'), proj = $('[data-proj]', box);
    function upd(){ var s = 0; rows.forEach(function(r){ if (r.getAttribute('aria-pressed') === 'true') s += +r.getAttribute('data-v'); }); sum.textContent = '−' + money(s); if (proj) proj.textContent = money(base - s); }
    rows.forEach(function(r){ r.addEventListener('click', function(){ r.setAttribute('aria-pressed', r.getAttribute('aria-pressed') !== 'true'); upd(); }); });
    upd();
    box.addEventListener('inview', function(){ rows.forEach(function(r,i){ if (i < 3) setTimeout(function(){ r.setAttribute('aria-pressed','true'); upd(); }, RM ? 0 : 400 + i*450); }); });
  });

  /* documents: upload what's still needed; the file bar fills in */
  $$('[data-docs]').forEach(function(box){
    var ticks = $$('.ticks i', box), cnt = $('[data-left]', box), left = 3, pct = $('[data-pct]', box);
    var plan = []; for (var i=0;i<16;i++) plan.push('var(--ok)'); for (i=0;i<3;i++) plan.push('var(--fix)'); for (i=0;i<6;i++) plan.push('var(--sign)'); for (i=0;i<4;i++) plan.push('var(--proc)'); for (i=0;i<11;i++) plan.push('var(--n100)');
    function paint(n){ ticks.forEach(function(t,i){ t.style.background = i < n ? plan[i] : 'var(--n100)'; }); }
    box.addEventListener('inview', function(){ if (RM){ paint(29); return; } var k = 0; (function f(){ paint(++k); if (k < 29) setTimeout(f, 30); })(); });
    $$('.up', box).forEach(function(b){ b.addEventListener('click', function(){ if (b.classList.contains('done')) return; b.classList.add('done'); b.textContent = 'Uploaded'; left--; cnt.textContent = left; plan[29 + (2-left)] = 'var(--proc)'; paint(29 + (3-left)); if (pct) pct.textContent = Math.min(100, 52 + (3-left)*16) + '%'; }); });
  });

  /* pinned sideways scroll (the Pandora Model) */
  $$('[data-hscroll]').forEach(function(sec){
    var pin = $('.hs-pin', sec), track = $('.hs-track', sec), bar = $('.hs-prog i', sec), cur = $('[data-cur]', sec), cards = $$('.mcard', sec);
    function layout(){ if (innerWidth < 900){ sec.style.height = ''; return; } var extra = track.scrollWidth - pin.clientWidth; sec.style.height = (pin.offsetHeight + Math.max(0, extra)) + 'px'; }
    function onScroll(){
      if (innerWidth < 900) return;
      var r = sec.getBoundingClientRect(), extra = track.scrollWidth - pin.clientWidth, p = Math.max(0, Math.min(1, -r.top / Math.max(1, (sec.offsetHeight - pin.offsetHeight))));
      track.style.transform = 'translateX(' + (-extra*p) + 'px)';
      if (bar) bar.style.width = (p*100) + '%';
      if (cur) cur.textContent = String(Math.min(cards.length, 1 + Math.round(p*(cards.length-1)))).padStart(2,'0');
      cards.forEach(function(c){ var cr = c.getBoundingClientRect(); if (cr.left < innerWidth*0.85) c.classList.add('inview'); });
    }
    layout(); addEventListener('resize', function(){ layout(); onScroll(); }); addEventListener('scroll', onScroll, {passive:true}); onScroll();
  });

  /* statement: words turn from grey to ink as you scroll */
  $$('[data-scrub]').forEach(function(el){
    var hl = (el.getAttribute('data-hl')||'').split('|'), words = el.textContent.trim().split(/\s+/); el.textContent = '';
    var spans = words.map(function(w){ var s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.appendChild(s); el.appendChild(document.createTextNode(' ')); return s; });
    var acc = 0; spans.forEach(function(s){ hl.forEach(function(h){ if (h && h.split(' ').indexOf(s.textContent.replace(/[.,]/g,'')) > -1) s.classList.add('hl'); }); });
    function f(){ var r = el.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight*0.85 - r.top)/(innerHeight*0.55 + r.height*0.4))); var n = Math.round(p*spans.length); spans.forEach(function(s,i){ s.classList.toggle('on', i < n || RM); }); }
    addEventListener('scroll', f, {passive:true}); f();
  });

  /* quarter bars: hover shows the quarter in the caption */
  $$('[data-qtr]').forEach(function(box){
    var cap = $('[data-qcap]', box), def = cap ? cap.textContent : '';
    $$('.q', box).forEach(function(q){ q.addEventListener('mouseenter', function(){ if (cap) cap.textContent = q.getAttribute('data-note'); }); q.addEventListener('mouseleave', function(){ if (cap) cap.textContent = def; }); });
  });

  /* assistant: nudge, then the chat panel */
  var asst = $('.asst'), panel = $('.panel');
  if (asst && panel){
    var nudge = $('.nudge', asst), btn = $('button.m', asst);
    var shown = false; function maybe(){ if (!shown && scrollY > innerHeight*0.9 && panel.hasAttribute('hidden')){ shown = true; nudge.removeAttribute('hidden'); } } addEventListener('scroll', maybe, {passive:true});
    nudge.addEventListener('click', open); btn.addEventListener('click', open);
    function open(){ nudge.setAttribute('hidden',''); panel.removeAttribute('hidden'); asst.style.visibility = 'hidden'; var f = $('.sugg button', panel); if (f) f.focus(); }
    $('.x', panel).addEventListener('click', function(){ panel.setAttribute('hidden',''); asst.style.visibility = ''; btn.focus(); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !panel.hasAttribute('hidden')){ panel.setAttribute('hidden',''); asst.style.visibility = ''; } });
  }

  /* CTA dots: answers arriving, a quiet pulse */
  $$('canvas[data-pulse]').forEach(function(cv){
    var ctx = cv.getContext('2d'), W, H, vis = false, raf = 0;
    function size(){ var r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio||1); W = r.width; H = r.height; cv.width = W*d; cv.height = H*d; ctx.setTransform(d,0,0,d,0,0); draw(performance.now()); }
    function draw(t){ ctx.clearRect(0,0,W,H); var g = 18, cx = W*0.78, cy = H*0.5, ph = RM ? .3 : (t*0.00035)%1; for (var x=g/2;x<W;x+=g) for (var y=g/2;y<H;y+=g){ var d = Math.hypot(x-cx,y-cy)/(Math.max(W,H)*0.7), w = ((d-ph)%0.25+0.25)%0.25, lit = Math.max(0, 1-w*12); ctx.globalAlpha = .18 + lit*.6; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x,y,1.1+lit*1.4,0,6.283); ctx.fill(); } }
    function loop(t){ draw(t); raf = vis && !RM ? requestAnimationFrame(loop) : 0; }
    size(); addEventListener('resize', size);
    new IntersectionObserver(function(es){ vis = es[0].isIntersecting; if (vis && !raf && !RM) raf = requestAnimationFrame(loop); }).observe(cv);
  });
})();
/* footer wordmark as a particle field (vanilla port of the Motion Brew "particle card" idea):
   the text is rasterised into a coverage mask + blurred halo, sampled into a grid of cells; each cell is a
   mono glyph, a solid block or a scan dash, chosen by rings that spread from the centre; cells spring home
   on first view, part around the cursor into a clear pool with a lobed rim, and ride click ripples. */
(function(){
  const el=document.querySelector('[data-wm]'); if(!el) return;
  const cv=el.querySelector('canvas'), txt=el.dataset.wm, CELL=4, GLY='01+*/<>=#%';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W=0,H=0,PADY=0,dpr=1,P=[],cx=0,cy=0,maxd=1,raf=0,vis=false,assembled=false,t0=performance.now();
  const mouse={x:-1e4,y:-1e4,sx:-1e4,sy:-1e4,on:false}, rip=[];
  const ctx=cv.getContext('2d');
  function build(){
    W=el.clientWidth; if(W<40) return false;
    const fam=getComputedStyle(document.body).fontFamily;
    const m0=document.createElement('canvas').getContext('2d');
    m0.font='600 100px '+fam; try{m0.letterSpacing='-6px'}catch(e){}
    const m=m0.measureText(txt), k=W/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight);
    const F=100*k, asc=m.actualBoundingBoxAscent*k; PADY=CELL*6; H=Math.round(asc)+PADY;
    dpr=Math.min(window.devicePixelRatio||1,3);
    cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr); cv.style.height=H+'px'; cv.style.marginTop=(-PADY)+'px';
    const cols=Math.ceil(W/CELL), rows=Math.ceil(H/CELL);
    const mk=(blur)=>{const c=document.createElement('canvas');c.width=cols;c.height=rows;const g=c.getContext('2d');
      if(blur) g.filter='blur('+blur+'px)';
      g.font='600 '+(F/CELL)+'px '+fam; try{g.letterSpacing=(-.06*F/CELL)+'px'}catch(e){}
      g.fillStyle='#000'; g.fillText(txt,m.actualBoundingBoxLeft*k/CELL,(asc+PADY)/CELL);
      return g.getImageData(0,0,cols,rows).data;};
    const cov=mk(0), halo=mk(2.2);
    cx=W/2; cy=H*.66; maxd=Math.hypot(W/2,H);
    const old=P; P=[];
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const i=(r*cols+c)*4+3, a=cov[i]/255, h=halo[i]/255;
      if(a<.5) continue;
      const hx=c*CELL, hy=r*CELL, sc=assembled?0:1;
      P.push({hx,hy,x:hx+(Math.random()-.5)*W*.5*sc,y:hy+(Math.random()-.5)*H*2*sc,vx:0,vy:0,a,h,j:Math.random(),g:GLY[(c*7+r*13)%GLY.length],d:Math.hypot(hx-cx,hy-cy)/maxd});
    }
    return true;
  }
  function frame(now){
    const t=(now-t0)/1000;
    mouse.sx+=(mouse.x-mouse.sx)*.12; mouse.sy+=(mouse.y-mouse.sy)*.12;
    const mvx=mouse.x-mouse.sx, mvy=mouse.y-mouse.sy; mouse.v=(mouse.v||0)*.9+Math.hypot(mvx,mvy)*.1;
    const R=mouse.on?Math.min(80,H*.6):0, boost=1+Math.min(mouse.v/18,1.6);
    for(let i=rip.length-1;i>=0;i--) if(t-rip[i].t>2.4) rip.splice(i,1);
    ctx.setTransform(dpr,0,0,dpr,0,0); ctx.clearRect(0,0,W,H);
    ctx.font='500 '+(CELL*1.5)+'px "Geist Mono",ui-monospace,monospace'; ctx.textBaseline='top';
    const ink=getComputedStyle(el).getPropertyValue('--wm-ink').trim()||'17,19,24';
    const base='rgba('+ink+',.42)', iv=ink.split(',').map(Number), BR=[0,51,230];
    for(const p of P){
      let tx=p.hx, ty=p.hy, heat=0;
      if(R){const dx=p.hx-mouse.sx, dy=p.hy-mouse.sy, d=Math.hypot(dx,dy)||1;
        if(d<R*1.6) heat=1-d/(R*1.6);
        if(d<R){let s=1-d/R; s*=s; const f=s*R*(.5+p.j*.9)*boost, an=Math.atan2(dy,dx)+(p.j-.5)*1.2;
          tx+=Math.cos(an)*f; ty+=Math.sin(an)*f;}}
      for(const q of rip){const dx=p.hx-q.x, dy=p.hy-q.y, d=Math.hypot(dx,dy)||1, rad=(t-q.t)*360, w=d-rad;
        if(Math.abs(w)<48){const fall=Math.cos(w/48*Math.PI/2)*(1-(t-q.t)/2.4), amp=fall*18*(q.a||1); tx+=dx/d*amp; ty+=dy/d*amp; heat=Math.max(heat,fall*(q.a||1)*.9);}}
      p.ht=(p.ht||0); p.ht+=(heat-p.ht)*(heat>p.ht?.3:.06);
      p.vx+=(tx-p.x)*.06; p.vy+=(ty-p.y)*.06; p.vx*=.82; p.vy*=.82; p.x+=p.vx; p.y+=p.vy;
      const off=Math.hypot(p.x-p.hx,p.y-p.hy); ctx.globalAlpha=off>1?Math.max(.25,1-off/90):1;
      if(p.ht>.02){const k=Math.min(1,p.ht*1.4);ctx.fillStyle='rgba('+Math.round(iv[0]+(BR[0]-iv[0])*k)+','+Math.round(iv[1]+(BR[1]-iv[1])*k)+','+Math.round(iv[2]+(BR[2]-iv[2])*k)+','+(.42+.5*k).toFixed(3)+')';}else ctx.fillStyle=base;
      ctx.fillRect(Math.round(p.x),Math.round(p.y),CELL-1,CELL-1);
    }
    if(vis&&!reduce) raf=requestAnimationFrame(frame);
  }
  function still(){assembled=true; build(); for(const p of P){p.x=p.hx;p.y=p.hy;} frame(t0+4000);}
  function start(){if(raf||reduce) return; raf=requestAnimationFrame(frame);}
  function stop(){cancelAnimationFrame(raf); raf=0;}
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{
    if(reduce){still(); new ResizeObserver(still).observe(el); return;}
    build();
    new IntersectionObserver(es=>{vis=es[0].isIntersecting; if(vis){if(!assembled){assembled=true;t0=performance.now();} start();} else stop();},{threshold:0}).observe(el);
    let rw=W; new ResizeObserver(()=>{if(el.clientWidth!==rw){rw=el.clientWidth;build();}}).observe(el);
  });
  const pos=e=>{const r=cv.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top];};
  let lx=-1e4,ly=-1e4;
  el.addEventListener('pointermove',e=>{const [x,y]=pos(e); if(!mouse.on){mouse.sx=x;mouse.sy=y;} mouse.x=x;mouse.y=y;mouse.on=true;
    if(!reduce&&Math.hypot(x-lx,y-ly)>36){lx=x;ly=y; rip.push({x,y,t:(performance.now()-t0)/1000,a:.55}); if(rip.length>12) rip.shift();}});
  el.addEventListener('pointerleave',()=>{mouse.on=false;});
  el.addEventListener('pointerdown',e=>{if(reduce) return; const [x,y]=pos(e); rip.push({x,y,t:(performance.now()-t0)/1000}); if(rip.length>12) rip.shift(); start();});
})();
/* hero gradient text: one continuous gradient across all .grad words, so the colours flow word to word */
(function(){
  function fit(){
    document.querySelectorAll('h1').forEach(function(h){
      var ws=[].slice.call(h.querySelectorAll('.grad')); if(!ws.length) return;
      var tot=0; ws.forEach(function(w){tot+=w.offsetWidth;});
      var gw=Math.max(tot,1)*2, x=0;
      ws.forEach(function(w){w.style.setProperty('--gw',gw+'px'); w.style.setProperty('--gx',(-x)+'px'); x+=w.offsetWidth;});
    });
  }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(fit);
  window.addEventListener('resize',fit);
})();
