/* Pricing + About (8 Dec 2026). Hero bands, the $0 meter, the quote builder, the hourly-vs-flat chart, the chess board. */
(function(){
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function inView(el,fn,th){if(!('IntersectionObserver' in window)){fn();return}
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){fn();io.disconnect()}})},{threshold:th||.35});io.observe(el)}

  // hero bands: a thin blue line moves through the cells; hover holds a cell
  document.querySelectorAll('[data-cycle]').forEach(function(ol){
    var li=[].slice.call(ol.children),i=0,t,dur=6000;ol.style.setProperty('--dur',dur+'ms');
    function set(n){li.forEach(function(x,k){x.classList.toggle('on',k===n);x.classList.remove('hold')});i=n}
    function next(){clearTimeout(t);if(RM){li[i].classList.add('hold');return}t=setTimeout(function(){set((i+1)%li.length);next()},dur)}
    li.forEach(function(x,k){x.addEventListener('mouseenter',function(){clearTimeout(t);set(k);x.classList.add('hold')});x.addEventListener('mouseleave',function(){x.classList.remove('hold');set(k);next()})});
    set(0);next();
  });

  // the meter: a year of questions, calls and messages ticks by; the extra cost stays $0
  var m=document.querySelector('[data-meter]');
  if(m){var cs=[].slice.call(m.querySelectorAll('[data-to]')),mo=m.querySelector('[data-mo]'),bar=m.querySelector('.bar i'),
     M=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    function draw(p){cs.forEach(function(c){c.textContent=Math.round(+c.dataset.to*p)});mo.textContent=M[Math.min(11,Math.floor(p*12))];bar.style.setProperty('--p',(p*100)+'%')}
    if(RM)draw(1);else{draw(0);inView(m,function(){var t0=null,D=4200;
      function f(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/D);draw(p);if(p<1)requestAnimationFrame(f)}setTimeout(function(){requestAnimationFrame(f)},500)},.2)}}

  // the quote builder: who you are, steppers, and how complex your situation is (the fee itself is shown in the app)
  var q=document.querySelector('[data-quote]');
  if(q){var seg=[].slice.call(q.querySelectorAll('.seg i')),lab=q.querySelector('[data-cx]'),L=['Simple','Simple','Moderate','Involved','Complex','Complex'];
    function score(){var s=0;q.querySelectorAll('.who [aria-pressed=true]').forEach(function(){s+=1});
      q.querySelectorAll('output').forEach(function(o){s+=+o.value*+o.dataset.w});var n=Math.max(1,Math.min(5,Math.round(s/2)));
      seg.forEach(function(x,k){x.classList.toggle('on',k<n)});lab.textContent=L[n]}
    q.querySelectorAll('.who button').forEach(function(b){b.addEventListener('click',function(){var on=b.getAttribute('aria-pressed')==='true';
      if(on&&q.querySelectorAll('.who [aria-pressed=true]').length===1)return;b.setAttribute('aria-pressed',on?'false':'true');score()})});
    q.querySelectorAll('.st').forEach(function(st){var o=st.querySelector('output');st.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){
      var v=Math.max(+o.dataset.min,Math.min(+o.dataset.max,+o.value+(+b.dataset.d)));o.value=v;o.textContent=v;score()})})});
    score()}

  // five steps: each lights in turn along a line; hovering a step jumps to it
  document.querySelectorAll('[data-steps5]').forEach(function(ol){
    var li=[].slice.call(ol.children),i=0,t,ct=document.querySelector('[data-step-n]');
    function set(n){i=n;li.forEach(function(x,k){x.classList.toggle('on',k===n);x.classList.toggle('done',k<n)});ol.style.setProperty('--sp',n/(li.length-1));if(ct)ct.textContent=n+1}
    function run(){clearTimeout(t);t=setTimeout(function(){set((i+1)%li.length);run()},2600)}
    li.forEach(function(x,k){x.addEventListener('mouseenter',function(){clearTimeout(t);set(k)});x.addEventListener('mouseleave',run)});
    if(RM){set(li.length-1)}else{set(0);inView(ol,run)}
  });

  // the chart draws itself when it comes into view; question dots appear as the hourly line passes them
  var ch=document.querySelector('[data-chart]');
  if(ch){ch.querySelectorAll('.hr,.ff').forEach(function(p){p.style.setProperty('--L',Math.ceil(p.getTotalLength()))});
    var dots=[].slice.call(ch.querySelectorAll('.q'));
    function go(){ch.classList.add('go');dots.forEach(function(d){setTimeout(function(){d.style.opacity=1},RM?0:+d.dataset.t*2400)})}
    if(RM)go();else inView(ch,go,.4)}

  // About: the squares light one by one toward the king, then start again
  var b=document.querySelector('[data-chess]');
  if(b&&!RM){var sq=[].slice.call(b.querySelectorAll('[data-sq]')).sort(function(a,c){return +a.dataset.sq-+c.dataset.sq}),k=0;
    setInterval(function(){if(k===sq.length){sq.forEach(function(s){s.classList.remove('on')});k=0;return}sq[k++].classList.add('on')},700)}
})();
/* Pricing hero v2: the year fills with questions and calls; a thin line walks the months; every month stays $0 extra */
(function(){
  var y=document.querySelector('[data-year]');if(!y)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var li=[].slice.call(y.querySelectorAll('li')),cap=y.querySelector('[data-cap]'),i=0,t;
  var N={Jan:'January',Feb:'February',Mar:'March',Apr:'April',May:'May',Jun:'June',Jul:'July',Aug:'August',Sep:'September',Oct:'October',Nov:'November',Dec:'December'};
  function set(n){i=n;li.forEach(function(x,k){x.classList.toggle('on',k===n)});var d=li[n].dataset,c=+d.c;
    cap.textContent=N[d.m]+' · '+d.q+' questions'+(c?', '+c+(c>1?' calls':' call'):'')+' · $0 extra'}
  function run(){clearTimeout(t);if(RM)return;t=setTimeout(function(){set((i+1)%li.length);run()},1600)}
  li.forEach(function(x,k){x.addEventListener('mouseenter',function(){clearTimeout(t);set(k)});x.addEventListener('mouseleave',run)});
  function go(){y.classList.add('go');set(0);run()}
  if(RM||!('IntersectionObserver' in window)){go();return}
  var io=new IntersectionObserver(function(es){if(es[0].isIntersecting){io.disconnect();setTimeout(go,300)}},{threshold:.25});io.observe(y);
})();
/* About: the thread lights row by row once in view, then holds */
(function(){
  var d=document.querySelector('[data-duo]');if(!d)return;
  var li=[].slice.call(d.querySelectorAll('li')),ol=d.querySelector('ol');
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function upto(n){li.forEach(function(x,k){x.classList.toggle('on',k<=n)});ol.style.setProperty('--sp',(n+1)/li.length)}
  if(RM||!('IntersectionObserver' in window)){upto(li.length-1);return}
  var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var n=0;upto(0);
    var t=setInterval(function(){n++;upto(n);if(n>=li.length-1)clearInterval(t)},900)},{threshold:.3});io.observe(d);
  li.forEach(function(x,k){x.addEventListener('mouseenter',function(){if(x.classList.contains('on'))return;upto(k)})});
})();
/* Pricing quote: an example fee that follows the options. Example rates only, to be confirmed with The Pandora Group. */
(function(){
  var q=document.querySelector('[data-quote]');if(!q)return;
  var out=q.querySelector('[data-fee]'),lines=q.querySelector('[data-lines]'),bx=out&&out.parentNode;if(!out)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R={base:2400,own:1200,inv:600,biz:1500,prop:450,state:350};
  var cur=0,raf;
  function fmt(n){return '$'+Math.round(n).toLocaleString('en-US')}
  function calc(){
    var on=function(k){var b=q.querySelector('.who [data-k="'+k+'"]');return b&&b.getAttribute('aria-pressed')==='true'};
    var o=q.querySelectorAll('output'),biz=+o[0].value,prop=+o[1].value,st=+o[2].value;
    var L=[['Strategy, calls and filing',R.base]];
    if(on('own'))L.push(['Business owner planning',R.own]);
    if(on('inv'))L.push(['Investment planning',R.inv]);
    if(biz)L.push([biz+(biz>1?' businesses':' business'),biz*R.biz]);
    if(prop)L.push([prop+(prop>1?' properties':' property'),prop*R.prop]);
    if(st>1)L.push([(st-1)+' more state'+(st>2?'s':''),(st-1)*R.state]);
    var t=L.reduce(function(a,x){return a+x[1]},0);
    lines.innerHTML=L.map(function(x){return '<li><span>'+x[0]+'</span><b>'+fmt(x[1])+'</b></li>'}).join('');
    go(t)}
  function go(t){cancelAnimationFrame(raf);var a=cur,t0=null,D=RM?0:450;bx.classList.add('bump');
    function f(ts){if(!t0)t0=ts;var p=D?Math.min(1,(ts-t0)/D):1,e=1-Math.pow(1-p,3);cur=a+(t-a)*e;out.textContent=fmt(cur);
      if(p<1)raf=requestAnimationFrame(f);else{cur=t;setTimeout(function(){bx.classList.remove('bump')},250)}}
    raf=requestAnimationFrame(f)}
  q.addEventListener('click',function(e){if(e.target.closest('button'))setTimeout(calc,0)});
  calc();
})();
/* Get a quote: the five-step track fills in turn, then holds */
(function(){
  var t=document.querySelector('[data-trk]');if(!t)return;
  var li=[].slice.call(t.children),RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function upto(n){li.forEach(function(x,k){x.classList.toggle('on',k<=n)});t.style.setProperty('--tp',n/(li.length-1))}
  if(RM||!('IntersectionObserver' in window)){upto(li.length-1);return}
  upto(0);var io=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;io.disconnect();var n=0;
    var h=setInterval(function(){n++;upto(n);if(n>=li.length-1)clearInterval(h)},700)},{threshold:.5});io.observe(t);
})();
/* quote card: a small pop on the number you change */
(function(){var q=document.querySelector('.pg-q2');if(!q)return;
  q.querySelectorAll('.st').forEach(function(st){var o=st.querySelector('output');st.addEventListener('click',function(){o.classList.remove('pop');void o.offsetWidth;o.classList.add('pop')})})})();
/* About team: hovering an advisor plays their short clip */
(function(){
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  document.querySelectorAll('.pg-team2 .tm').forEach(function(t){var v=t.querySelector('video');if(!v)return;
    t.addEventListener('mouseenter',function(){v.preload='auto';var p=v.play();if(p&&p.then)p.then(function(){t.classList.add('play')}).catch(function(){});});
    t.addEventListener('mouseleave',function(){t.classList.remove('play');setTimeout(function(){v.pause()},400)});});
})();
/* Pricing intake: situations + counts -> your structure, the returns it means, and an EXAMPLE fee (rates to confirm with The Pandora Group) */
(function(){
  var q=document.querySelector('[data-intake]');if(!q)return;
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var R={base:1800,w2:0,self:1200,part:1500,corp:2000,rent:450,inv:400,state:350};
  var out=q.querySelector('[data-fee]'),bx=out.parentNode,lines=q.querySelector('[data-lines]'),str=q.querySelector('[data-str]'),rets=q.querySelector('[data-rets]'),cur=0,raf;
  function fmt(n){return '$'+Math.round(n).toLocaleString('en-US')}
  function pl(n,a,b){return n+' '+(n===1?a:b)}
  function get(k){var s=q.querySelector('.sit[data-k="'+k+'"]');if(!s||!s.classList.contains('on'))return 0;var o=s.querySelector('output');return o?+o.value:1}
  function calc(){
    var w2=get('w2'),se=get('self'),pa=get('part'),co=get('corp'),re=get('rent'),iv=get('inv'),stt=get('state'),ot=get('other'),otx=(q.querySelector('[data-oth]').value||'').trim();
    var S=[];if(w2)S.push('W-2 employee');if(se)S.push(se>1?pl(se,'business','self-employed businesses'):'Self-employed');if(pa)S.push(pl(pa,'partnership','partnerships'));
    if(co)S.push(pl(co,'company','companies'));if(re)S.push(pl(re,'rental','rentals'));if(iv)S.push('Investments');if(stt)S.push(pl(stt,'more state','more states'));if(ot)S.push(otx?otx:'Custom option');
    str.textContent=S.length?S.join(' · '):'Pick at least one';
    var F=['1040'];if(se)F.push(se>1?'Schedule C ×'+se:'Schedule C');if(pa)F.push(pa>1?'1065 ×'+pa:'1065','K-1s');if(co)F.push(co>1?'1120-S/1120 ×'+co:'1120-S/1120');if(re)F.push('Schedule E');if(iv)F.push('Schedule D');if(stt)F.push(pl(stt,'state return','state returns'));if(ot)F.push('Reviewed by your team');
    rets.innerHTML=F.map(function(f){return '<span>'+f+'</span>'}).join('');
    var L=[['Strategy, calls and your 1040',R.base]];
    if(se)L.push([pl(se,'business (Schedule C)','businesses (Schedule C)'),se*R.self]);if(pa)L.push([pl(pa,'partnership','partnerships'),pa*R.part]);
    if(co)L.push([pl(co,'company','companies'),co*R.corp]);if(re)L.push([pl(re,'rental','rentals'),re*R.rent]);if(iv)L.push(['Investments',R.inv]);if(stt)L.push([pl(stt,'more state','more states'),stt*R.state]);if(ot)L.push([otx||'Custom option','Quoted by your team']);
    var esc=function(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]})};
    lines.innerHTML=L.map(function(x){return '<li><span>'+esc(x[0])+'</span><b>'+(typeof x[1]==='number'?fmt(x[1]):x[1])+'</b></li>'}).join('');
    
    var tot=L.reduce(function(a,x){return a+(typeof x[1]==='number'?x[1]:0)},0);
    var su=q.querySelector('[data-su]');if(su)su.href=(su.dataset.base||(su.dataset.base=su.getAttribute('href').split('#')[0]))+'#q='+encodeURIComponent(JSON.stringify({s:str.textContent,f:tot,c:ot?1:0}));
    go(tot)}
  function go(t){cancelAnimationFrame(raf);var a=cur,t0=null,D=RM?0:450;bx.classList.add('bump');
    function f(ts){if(!t0)t0=ts;var p=D?Math.min(1,(ts-t0)/D):1,e=1-Math.pow(1-p,3);cur=a+(t-a)*e;out.textContent=fmt(cur);
      if(p<1)raf=requestAnimationFrame(f);else{cur=t;setTimeout(function(){bx.classList.remove('bump')},250)}}
    raf=requestAnimationFrame(f)}
  var oi=q.querySelector('[data-oth]');oi.addEventListener('input',calc);
  q.querySelectorAll('.sit').forEach(function(s){
    s.querySelector('.tg').addEventListener('click',function(){var on=!s.classList.contains('on');
      if(!on&&q.querySelectorAll('.sit.on').length===1)return;s.classList.toggle('on',on);this.setAttribute('aria-pressed',on);calc();if(on&&s.dataset.k==='other')setTimeout(function(){oi.focus()},50)});
    var o=s.querySelector('output');if(!o)return;
    s.querySelectorAll('.st button').forEach(function(b){b.addEventListener('click',function(){var v=Math.max(+o.dataset.min,Math.min(+o.dataset.max,+o.value+(+b.dataset.d)));o.value=v;o.textContent=v;o.classList.remove('pop');void o.offsetWidth;o.classList.add('pop');calc()})})});
  calc();
})();
/* Sign in: Client Portal / Advisor switch swaps the panel and the brand side together; #advisor opens on Advisor */
(function(){
  var s=document.querySelector('[data-si]');if(!s)return;
  function set(k){s.dataset.si=k;s.querySelectorAll('.si-sw button').forEach(function(b){b.setAttribute('aria-selected',b.dataset.to===k)});
    s.querySelectorAll('[data-p]').forEach(function(p){p.hidden=p.dataset.p!==k});s.querySelectorAll('[data-b]').forEach(function(p){p.hidden=p.dataset.b!==k})}
  s.querySelectorAll('.si-sw button').forEach(function(b){b.addEventListener('click',function(){set(b.dataset.to);try{history.replaceState(null,'',b.dataset.to==='advisor'?'#advisor':location.pathname)}catch(e){}})});
  if(location.hash==='#advisor')set('advisor');
})();

/* Sign up: show the quote passed from Pricing (#q=...), or a prompt to get one */
(function(){
  var c=document.querySelector('[data-suq]');if(!c)return;var d=null;
  try{var m=location.hash.match(/^#q=(.+)$/);if(m)d=JSON.parse(decodeURIComponent(m[1]))}catch(e){}
  if(location.hash==='#advisor')return;
  if(!d||!d.s){c.classList.add('none');c.querySelector('[data-sun]').hidden=false;var w=document.querySelector('[data-suc]');if(w)w.lastChild.textContent=w.dataset.suc;return}
  c.querySelector('[data-sus]').textContent=String(d.s).slice(0,160);
  c.querySelector('[data-suf]').textContent='$'+Math.round(+d.f||0).toLocaleString('en-US')+(d.c?'+':'');
})();
/* ===== AUTH v2 (9 Dec). Figures get an "lq-go" event (see liniqo-auth.js); sent again once the kernel has mounted them. */
(function(){
  function fig(id){return document.querySelector('[data-liniqo="'+id+'"]')}
  function sender(id){var el=fig(id),last=null;function f(v){last=v;if(el)el.dispatchEvent(new CustomEvent('lq-go',{detail:v}))}
    addEventListener('load',function(){setTimeout(function(){if(last!==null)f(last)},120)});return f}
  // Sign in: the door rows send their badge to the reader
  var dr=document.querySelector('[data-doors]');
  if(dr){var go=sender('sso-door-badges'),rows=dr.querySelectorAll('.au-door'),pin=-1;
    rows.forEach(function(r){var n=+r.dataset.door;r.addEventListener('mouseenter',function(){go(n)});r.addEventListener('focus',function(){go(n)})});
    dr.addEventListener('mouseleave',function(){go(pin)});
    if(location.hash==='#advisor'){pin=2;rows[1].classList.add('on');go(2)}}
  // Click: the badge goes in and the door opens, then it opens the address. While the address is still a placeholder (#...), say so.
  if(dr){var msg=document.querySelector('[data-aumsg]'),rw=dr.querySelectorAll('.au-door'),gd=sender('sso-door-badges');
    rw.forEach(function(r){r.addEventListener('click',function(e){var h=r.getAttribute('href')||'',n=+r.dataset.door,t=r.querySelector('b').textContent;e.preventDefault();
      rw.forEach(function(x){x.classList.toggle('go',x===r);x.classList.toggle('on',x===r)});gd(n);
      if(msg)msg.innerHTML='Opening the <b>'+t+'</b>…';
      setTimeout(function(){if(h.charAt(0)==='#'){r.classList.remove('go');if(msg)msg.innerHTML='The <b>'+t+'</b> link goes live at launch.'}else location.href=h},1100)})})}
  // Sign up: the three steps in the ruled band drive the account figure; the band's own cycle plays it
  var sb=document.querySelector('[data-sustep]');
  if(sb){var gs=sender('signup-to-value-scroll'),Q=[.42,.64,1],lis=sb.querySelectorAll('li'),hov=false;
    function cur(){for(var i=0;i<lis.length;i++)if(lis[i].classList.contains('on'))return i;return 0}
    lis.forEach(function(li,i){li.addEventListener('mouseenter',function(){hov=true;gs(Q[i])});
      new MutationObserver(function(){if(!hov&&li.classList.contains('on'))gs(Q[i])}).observe(li,{attributes:true,attributeFilter:['class']})});
    sb.addEventListener('mouseleave',function(){hov=false;gs(Q[cur()])});
    setTimeout(function(){gs(Q[cur()])},500);
    var cg=document.querySelector('[data-acgo]');if(cg&&/^#q=/.test(location.hash))cg.href=cg.getAttribute('href').split('#')[0]+location.hash}
  // Create account
  var ac=document.querySelector('[data-ac]');if(!ac)return;
  ac.querySelectorAll('[data-carry]').forEach(function(a){if(/^#q=/.test(location.hash))a.href=a.getAttribute('href').split('#')[0]+location.hash});
  var gf=sender('signup-form-block'),gm=sender('newsletter-mailbox'),f=ac.querySelector('[data-acf]'),err=ac.querySelector('[data-acerr]');
  try{var m=location.hash.match(/^#q=(.+)$/),d=m&&JSON.parse(decodeURIComponent(m[1]));
    if(d&&d.s){var ql=ac.querySelector('[data-acq]');ql.hidden=false;ql.querySelector('[data-acqs]').textContent=String(d.s).slice(0,120);
      ql.querySelector('[data-acqf]').textContent='$'+Math.round(+d.f||0).toLocaleString('en-US')+(d.c?'+':'')+' a year'}}catch(e){}
  f.querySelectorAll('[data-k]').forEach(function(el){var k=+el.dataset.k;
    el.addEventListener('focus',function(){gf(k)});el.addEventListener('mouseenter',function(){if(k===3)gf(3)});
    el.addEventListener('blur',function(){setTimeout(function(){if(!f.contains(document.activeElement))gf(-1)},50)});
    el.addEventListener('input',function(){el.classList.remove('bad')})});
  var pw=f.querySelector('[name=password]'),meter=f.querySelector('[data-pwm]');
  pw.addEventListener('input',function(){var v=pw.value,s=0;if(v.length>=8)s++;if(/\d/.test(v))s++;if(/[A-Z]/.test(v)||/[^\w]/.test(v))s++;meter.dataset.s=v?Math.max(1,s):0});
  f.querySelector('[data-pwt]').addEventListener('click',function(){var h=pw.type==='password';pw.type=h?'text':'password';this.textContent=h?'Hide':'Show';this.setAttribute('aria-label',h?'Hide password':'Show password')});
  function state(s){ac.dataset.ac=s;ac.querySelectorAll('[data-acp]').forEach(function(p){p.hidden=p.dataset.acp!==s});
    ac.querySelectorAll('[data-acfig]').forEach(function(p){p.hidden=p.dataset.acfig!==s});
    var t=ac.querySelectorAll('.ac-trk li');t[0].className=s==='verify'?'done':'on';t[1].className=s==='verify'?'on':'';
    if(s==='verify')setTimeout(function(){gm(1)},350);else gm(0);
    try{scrollTo({top:0,behavior:'smooth'})}catch(e){}}
  f.addEventListener('submit',function(e){e.preventDefault();var bad=[],n=f.name.value.trim(),em=f.email.value.trim();
    if(!n)bad.push([f.name,'Add your full name.']);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em))bad.push([f.email,'Check your email address.']);
    if(pw.value.length<8)bad.push([pw,'Use 8 characters or more for your password.']);if(!f.terms.checked)bad.push([f.terms,'Please agree to the Terms to continue.']);
    f.querySelectorAll('.bad').forEach(function(x){x.classList.remove('bad')});
    if(bad.length){bad.forEach(function(b){if(b[0].type!=='checkbox')b[0].classList.add('bad')});err.textContent=bad[0][1];err.hidden=false;bad[0][0].focus();return}
    err.hidden=true;ac.querySelector('[data-acmail]').textContent=em;state('verify')});
  ac.querySelector('[data-acback]').addEventListener('click',function(){state('form');setTimeout(function(){f.email.focus()},300)});
  var re=ac.querySelector('[data-acre]');re.addEventListener('click',function(){var n=30;re.disabled=true;
    (function tick(){re.textContent=n?'Sent. Resend in '+n+'s':'Resend email';if(n--)setTimeout(tick,1000);else re.disabled=false})()});
})();
/* ===== FLOW SCREENS (9 Dec): portal / advisor / invite / agreement / team */
(function(){
  var fl=document.querySelector('[data-fl]');if(!fl)return;var key=fl.dataset.fl;
  function send(id){var el=document.querySelector('[data-liniqo="'+id+'"]'),last=null;function f(v){last=v;if(el)el.dispatchEvent(new CustomEvent('lq-go',{detail:v}))}
    addEventListener('load',function(){setTimeout(function(){if(last!==null)f(last)},150)});return f}
  var TR={invite:{form:0,code:1,done:2}};
  function state(s){fl.querySelectorAll('[data-acp]').forEach(function(p){p.hidden=p.dataset.acp!==s});
    var fm={door:['form','done'],key:['code']};fl.querySelectorAll('[data-acfig]').forEach(function(f){var l=fm[f.dataset.acfig];if(l)f.hidden=l.indexOf(s)<0});
    var t=TR[key];if(t){fl.querySelectorAll('.ac-trk li').forEach(function(li,i){li.className=i<t[s]?'done':i===t[s]?'on':''})}
    if(key==='team'&&s==='done'||key==='agreement'&&s==='done'){var ls=fl.querySelectorAll('.ac-trk li');ls[ls.length-(key==='team'?1:2)].className='done'}
    var p=fl.querySelector('[data-acp="'+s+'"] input:not([readonly])');if(p&&s!=='form')setTimeout(function(){p.focus()},350);
    try{scrollTo({top:0,behavior:'smooth'})}catch(e){}}
  function err(form,m){var e=form.parentNode.querySelector('[data-acerr]')||form.querySelector('[data-acerr]');if(!e)return;if(m){e.textContent=m;e.hidden=false}else e.hidden=true}
  function busy(b,t){b.disabled=true;b.dataset.t=b.innerHTML;b.innerHTML=t}
  var em=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // the quote, carried from Pricing in the address (#q=...)
  var Q=null;try{var m=location.hash.match(/^#q=(.+)$/);if(m)Q=JSON.parse(decodeURIComponent(m[1]))}catch(e){}
  if(Q&&Q.s){fl.querySelectorAll('[data-qs]').forEach(function(x){x.textContent=String(Q.s).slice(0,120)});fl.querySelectorAll('[data-qf]').forEach(function(x){x.textContent='$'+Math.round(+Q.f||0).toLocaleString('en-US')+(Q.c?'+':'')})}
  fl.querySelectorAll('[data-carry]').forEach(function(a){if(/^#q=/.test(location.hash))a.href=a.getAttribute('href').split('#')[0]+location.hash});
  fl.querySelectorAll('[data-to]').forEach(function(b){b.addEventListener('click',function(){state(b.dataset.to)})});
  fl.querySelectorAll('[data-pwt]').forEach(function(b){var i=b.parentNode.querySelector('input');b.addEventListener('click',function(){var h=i.type==='password';i.type=h?'text':'password';b.textContent=h?'Hide':'Show'})});
  fl.querySelectorAll('[data-pwm]').forEach(function(mt){var i=mt.parentNode.querySelector('input[type=password],input[name=password]');i.addEventListener('input',function(){var v=i.value,s=0;if(v.length>=8)s++;if(/\d/.test(v))s++;if(/[A-Z]/.test(v)||/[^\w]/.test(v))s++;mt.dataset.s=v?Math.max(1,s):0})});
  fl.querySelectorAll('input').forEach(function(i){i.addEventListener('input',function(){i.classList.remove('bad')})});
  // the apps themselves open here once their addresses are set
  fl.querySelectorAll('[data-app]').forEach(function(a){a.addEventListener('click',function(e){if((a.getAttribute('href')||'').charAt(0)!=='#')return;e.preventDefault();
    var g=a.closest('.ac-p').querySelector('[data-aumsg]');if(g)g.innerHTML='The <b>'+a.dataset.app+'</b> opens here once its address is set.'})});
  // six code boxes: type, move on, backspace back, paste all
  function otp(box){var ins=box.querySelectorAll('input');ins.forEach(function(i,k){i.addEventListener('input',function(){i.value=i.value.replace(/\D/g,'').slice(-1);if(i.value&&ins[k+1])ins[k+1].focus()});
    i.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!i.value&&ins[k-1])ins[k-1].focus()});
    i.addEventListener('paste',function(e){var t=(e.clipboardData||window.clipboardData).getData('text').replace(/\D/g,'').slice(0,6);if(!t)return;e.preventDefault();ins.forEach(function(x,j){x.value=t[j]||''});(ins[Math.min(t.length,5)]).focus()})});
    return function(){return Array.prototype.map.call(ins,function(x){return x.value}).join('')}}
  var codeBox=fl.querySelector('[data-otp]'),code=codeBox?otp(codeBox):null;
  function codeForm(onOk){var f=fl.querySelector('[data-flc]');if(!f)return;f.addEventListener('submit',function(e){e.preventDefault();
    if(code().length<6){err(f,'Type all 6 digits of the code.');codeBox.querySelector('input').focus();return}err(f);var b=f.querySelector('.ac-go');busy(b,'Checking…');setTimeout(function(){b.disabled=false;b.innerHTML=b.dataset.t;onOk()},900)})}

  if(key==='portal'){var gk=send('key-unlock-scroll'),f=fl.querySelector('[data-flf]');
    function lvl(){var an=fl.querySelector('[data-ann]');if(an)an.hidden=true;gk((em.test(f.email.value.trim())?.22:0)+(f.password.value?.2:0))}
    f.email.addEventListener('input',lvl);f.password.addEventListener('input',lvl);
    f.addEventListener('submit',function(e){e.preventDefault();var bad=!em.test(f.email.value.trim())?[f.email,'Check your email address.']:!f.password.value?[f.password,'Enter your password.']:null;
      if(bad){bad[0].classList.add('bad');bad[0].focus();err(f,bad[1]);return}err(f);var b=f.querySelector('.ac-go');busy(b,'Signing in…');gk(1);
      setTimeout(function(){b.disabled=false;b.innerHTML=b.dataset.t;var an=fl.querySelector('[data-ann]');if(an)an.hidden=false},1500)});
    var r=fl.querySelector('[data-flr]');r.addEventListener('submit',function(e){e.preventDefault();if(!em.test(r.email.value.trim())){r.email.classList.add('bad');err(r,'Check your email address.');return}err(r);fl.querySelector('[data-rsent]').hidden=false});
    fl.querySelectorAll('[data-to="form"]').forEach(function(b){b.addEventListener('click',function(){gk(0)})})}

  if(key==='advisor'){var tf=send('two-factor'),f2=fl.querySelector('[data-flf]');
    f2.addEventListener('submit',function(e){e.preventDefault();var bad=!em.test(f2.email.value.trim())?[f2.email,'Check your work email.']:!f2.password.value?[f2.password,'Enter your password.']:null;
      if(bad){bad[0].classList.add('bad');bad[0].focus();err(f2,bad[1]);return}err(f2);state('code');tf(0)});
    fl.querySelector('.ac-wide').addEventListener('click',function(e){e.preventDefault();state('code');tf(0)});
    fl.querySelector('[data-key]').addEventListener('click',function(){fl.querySelector('[data-codehint]').textContent='Touch your security key, or type the code it shows.';tf(1)});
    codeForm(function(){state('done');tf(-1)});fl.querySelectorAll('[data-to="form"]').forEach(function(b){b.addEventListener('click',function(){tf(-1)})})}

  if(key==='invite'){var dr=send('sso-door-badges'),tk=send('two-factor'),fi=fl.querySelector('[data-fli]');
    // a sample QR pattern (not a real code)
    var q=fl.querySelector('[data-qr]'),n=21,c='',seed=7;function rnd(){seed=(seed*9301+49297)%233280;return seed/233280}
    function fin(x,y){return x<7&&y<7||x>=n-7&&y<7||x<7&&y>=n-7}
    for(var y=0;y<n;y++)for(var x=0;x<n;x++){var on;if(fin(x,y)){var a=x%(n-7),b=y%(n-7);a=x>=n-7?x-(n-7):x;b=y>=n-7?y-(n-7):y;on=a===0||a===6||b===0||b===6||(a>1&&a<5&&b>1&&b<5)}else on=rnd()>.52;if(on)c+='<rect x="'+x+'" y="'+y+'" width="1" height="1"/>'}
    q.innerHTML='<svg viewBox="-1 -1 23 23" aria-hidden="true">'+c+'</svg>';
    function accept(){dr(1);setTimeout(function(){state('code');tk(0)},900)}
    fi.addEventListener('submit',function(e){e.preventDefault();var bad=!fi.name.value.trim()?[fi.name,'Add your full name.']:fi.password.value.length<8?[fi.password,'Use 8 characters or more for your password.']:null;
      if(bad){bad[0].classList.add('bad');bad[0].focus();err(fi,bad[1]);return}err(fi);busy(fi.querySelector('.ac-go'),'Accepting…');accept()});
    fl.querySelector('[data-inv-sso]').addEventListener('click',function(e){e.preventDefault();accept()});
    fl.querySelector('[data-key]').addEventListener('click',function(){tk(1)});
    codeForm(function(){state('done');dr(-1);setTimeout(function(){dr(1)},250)})}

  if(key==='agreement'){var gd=send('doc-approval-scroll'),fa=fl.querySelector('[data-fla]'),lv=0;function up(v){if(v>lv){lv=v;gd(v)}}
    var d=new Date(),ds=d.toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});fl.querySelector('[data-sigdate]').textContent=ds;
    fl.querySelector('[data-agread]').addEventListener('toggle',function(){if(this.open)up(.2)});
    var sg=fl.querySelector('[data-sig]');fa.sig.addEventListener('input',function(){var v=fa.sig.value.trim();sg.textContent=v||'Your signature';sg.classList.toggle('on',!!v);if(v.length>2)up(.45)});
    fa.agree.addEventListener('change',function(){if(fa.agree.checked)up(.66)});
    fa.addEventListener('submit',function(e){e.preventDefault();var bad=fa.sig.value.trim().length<3?[fa.sig,'Type your full name to sign.']:!fa.agree.checked?[fa.agree,'Please confirm you agree to the terms.']:null;
      if(bad){if(bad[0].type!=='checkbox')bad[0].classList.add('bad');bad[0].focus();err(fa,bad[1]);return}err(fa);var b=fa.querySelector('.ac-go');busy(b,'Signing…');up(1);
      setTimeout(function(){b.disabled=false;b.innerHTML=b.dataset.t;state('done')},1800)})}

  if(key==='team'){var vc=send('video-call-grid'),pick={};
    fl.querySelectorAll('[data-tm] li').forEach(function(li){li.addEventListener('mouseenter',function(){vc(+li.dataset.tile)})});
    fl.querySelector('[data-tm]').addEventListener('mouseleave',function(){vc(-1)});
    var dd=fl.querySelector('[data-days]'),t=new Date(),k=0,h='';while(k<5){t.setDate(t.getDate()+1);var w=t.getDay();if(w===0||w===6)continue;
      h+='<button type="button" data-d="'+t.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})+'"><small>'+t.toLocaleDateString('en-US',{weekday:'short'})+'</small>'+t.getDate()+'</button>';k++}
    dd.innerHTML=h;
    function chips(box,name){box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){box.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});pick[name]=b.dataset.d||b.textContent;vc(0);err(fl.querySelector('[data-book]'))})})}
    chips(dd,'d');chips(fl.querySelector('[data-times]'),'t');
    fl.querySelector('[data-book]').addEventListener('click',function(){var b=this,e=fl.querySelector('[data-acerr]');if(!pick.d||!pick.t){e.textContent=!pick.d?'Pick a day for your call.':'Pick a time for your call.';e.hidden=false;return}e.hidden=true;
      busy(b,'Booking…');setTimeout(function(){fl.querySelector('[data-when]').textContent=pick.d+' at '+pick.t;state('done');vc(4)},900)})}
})();

/* ===== CONTACT (11 Dec) ===== */
(function(){var f=document.querySelector('[data-ctf]');if(!f)return;
  var fig=document.querySelector('[data-liniqo="contact-desk"]'),last=-1;
  function ring(v){last=v;if(fig)fig.dispatchEvent(new CustomEvent('lq-go',{detail:v}))}
  addEventListener('load',function(){setTimeout(function(){if(last!==-1)ring(last)},150)});
  var ways=document.querySelector('[data-ctways]');
  if(ways){var cells=ways.querySelectorAll('.cell');
    cells.forEach(function(c,i){c.addEventListener('mouseenter',function(){ring(i)});c.addEventListener('focus',function(){ring(i)});
      c.addEventListener('click',function(){var p=c.dataset.pick;if(p){var r=f.querySelector('input[name="by"][value="'+p+'"]');if(r){r.checked=true;sync()}}})});
    ways.addEventListener('mouseleave',function(){ring(-1)});ways.addEventListener('focusout',function(){ring(-1)});}
  var ph=f.querySelector('.ct-ph');function sync(){var on=f.querySelector('input[name="by"]:checked').value==='call';ph.hidden=!on}
  f.querySelectorAll('input[name="by"]').forEach(function(r){r.addEventListener('change',sync)});sync();
  var err=f.querySelector('[data-cterr]');
  function bad(el,m){el.classList.add('bad');err.textContent=m;err.hidden=false;el.focus()}
  f.addEventListener('input',function(e){e.target.classList&&e.target.classList.remove('bad');err.hidden=true});
  f.addEventListener('submit',function(e){e.preventDefault();var n=f.name,m=f.email,t=f.msg;
    [n,m,t].forEach(function(x){x.classList.remove('bad')});
    if(!n.value.trim())return bad(n,'Please add your name.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.value.trim()))return bad(m,'Please add a valid email.');
    if(!t.value.trim())return bad(t,'Please add a short message.');
    var ok=document.querySelector('[data-ctok]');ok.querySelector('[data-ctname]').textContent=n.value.trim().split(/\s+/)[0];
    ok.querySelector('[data-ctto]').textContent=f.by.value==='call'&&f.phone.value.trim()?f.phone.value.trim():m.value.trim();
    var body={source:'pandora-website/contact',who:f.who.value,name:n.value.trim(),email:m.value.trim(),replyBy:f.by.value,phone:f.phone.value.trim(),message:t.value.trim()};
    var btn=f.querySelector('button[type=submit]');
    function done(){f.hidden=true;ok.hidden=false;ring(0);ok.scrollIntoView({block:'center',behavior:'smooth'});}
    /* CONTACT_ENDPOINT: the UBIX.AI intake address John's team uses. Empty until John/MD give it; then messages are POSTed as JSON. */
    var EP=(window.CONTACT_ENDPOINT||'').trim();
    if(!EP){done();return}
    btn.disabled=true;
    fetch(EP,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}).then(function(r){if(!r.ok)throw 0;done()}).catch(function(){btn.disabled=false;err.textContent='Sorry, that did not send. Please try again.';err.hidden=false});});
})();

/* ===== LEGAL pages (11 Dec): contents highlight + the Terms figure follows the reading ===== */
(function(){var doc=document.querySelector('[data-lg]');if(!doc)return;
  var links=[].slice.call(document.querySelectorAll('[data-lgt] a')),secs=links.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))});
  function on(i){links.forEach(function(a,k){a.classList.toggle('on',k===i)})}
  if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)on(secs.indexOf(e.target))})},{rootMargin:'-20% 0px -65% 0px'});secs.forEach(function(s){s&&io.observe(s)});}
  on(0);
  var fig=document.querySelector('[data-lgfig]'),el=fig&&fig.querySelector('[data-liniqo]'),last=null;
  if(el&&fig.dataset.lgfig==='read'){
    function send(v){last=v;el.dispatchEvent(new CustomEvent('lq-go',{detail:v}))}
    function prog(){var r=doc.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.5-r.top)/Math.max(1,r.height-innerHeight*.3)));send(+p.toFixed(3))}
    addEventListener('scroll',prog,{passive:true});addEventListener('load',function(){setTimeout(function(){prog()},150)});prog();}
})();

/* 12 Dec: on Invite the site assistant's own bubble carries the invite message, as in the app (above the avatar, with a close button) */
(function(){
  if(!document.querySelector('.fl[data-fl="invite"]'))return;
  var a=document.querySelector('.asst'),n=a&&a.querySelector('.nudge');if(!n)return;
  a.classList.add('asst-v');
  n.textContent='Hi, the Pandora Group invited you as a Tax advisor. Your invite is valid for 7 days.';
  var x=document.createElement('button');x.type='button';x.className='nx';x.setAttribute('aria-label','Dismiss');x.innerHTML='&times;';
  x.addEventListener('click',function(e){e.stopPropagation();n.setAttribute('hidden','')});n.appendChild(x);
  setTimeout(function(){n.removeAttribute('hidden')},700);
})();
