/* Marketplace barge offering: the money bars grow in view; barges light as they go on hire; the five steps light in turn. */
(function(){
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function inview(el,fn,th){if(!el)return;if(!('IntersectionObserver' in window)){fn(true);return;}new IntersectionObserver(function(e){fn(e[0].isIntersecting);},{threshold:th||.3}).observe(el);}
[].forEach.call(document.querySelectorAll('[data-wf]'),function(wf){inview(wf,function(v){if(v)wf.classList.add('go');});});
/* fleet, played by scroll (JH, 5 Dec): barges sail in one by one, then go on hire in turn; the yearly figure counts up
   with the barges on hire ($180 x 365 = $65,700 each, $1.31M for all 20) and the label counts them. Scrolling back reverses it. */
var fl=document.querySelector('[data-fleet]');
if(fl){var b=[].slice.call(fl.children),box=fl.closest('.mk-bg-b')||fl,big=box.querySelectorAll('.mk-bg-row .big')[1],lab=box.querySelector('.mk-lab'),cnt=null,t=0,x=0,raf=0,last=-1;
  if(lab){lab.insertAdjacentHTML('beforeend',' · <b data-on>0</b> on hire');cnt=lab.querySelector('[data-on]');}
  function ss(a,c,v){var u=Math.max(0,Math.min(1,(v-a)/(c-a)));return u*u*(3-2*u);}
  function money(n){var v=n*65700;return v>=1e6?'$'+(v/1e6).toFixed(2)+'M':v?'$'+Math.round(v/1e3)+'K':'$0';}
  function draw(p){var on=0;b.forEach(function(e,i){var s=ss(.02+i*.018,.12+i*.018,p);e.style.opacity=s.toFixed(3);e.style.transform='translateX('+((1-s)*-28).toFixed(1)+'px)';
      var lit=p>.42+i*.022;e.classList.toggle('on',lit);if(lit)on++;});
    if(on!==last){last=on;if(big)big.textContent=money(on);if(cnt)cnt.textContent=on;}
    fl.style.setProperty('--wv',(p*-8).toFixed(1)+'px');}
  function target(){var r=fl.getBoundingClientRect();return Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight*.9)));}
  function tick(){x+=(t-x)*(RM?1:.14);draw(x);raf=Math.abs(t-x)>.0005?requestAnimationFrame(tick):0;}
  function onS(){t=target();if(!raf)raf=requestAnimationFrame(tick);}
  addEventListener('scroll',onS,{passive:true});addEventListener('resize',onS);x=t=target();draw(x);}
[].forEach.call(document.querySelectorAll('[data-steps]'),function(st){var s=[].slice.call(st.children),i=-1,tt=0;
  function set(n){s.forEach(function(x,j){x.classList.toggle('on',j===n);});st.style.setProperty('--sp',((n+1)/s.length).toFixed(3));}
  s.forEach(function(x,j){x.addEventListener('mouseenter',function(){clearTimeout(tt);set(j);});});
  if(RM)set(s.length-1);else inview(st,function(v){clearTimeout(tt);if(!v)return;(function step(){i=(i+1)%s.length;set(i);tt=setTimeout(step,i===s.length-1?3200:1700);})();},.4);});
/* solar: the sun crosses the 20-year line; panels light as it passes */
var tl=document.querySelector('[data-tl2]'),pn=document.querySelector('[data-panels]');
if(tl){var ps=pn?[].slice.call(pn.children):[],t0=0,raf=0,vis=false,D=9000;
  function draw(p){tl.style.setProperty('--sp',p.toFixed(4));ps.forEach(function(x,i){x.classList.toggle('on',p>=(i+.5)/ps.length);});}
  if(RM)draw(1);else{inview(tl,function(v){vis=v;if(v&&!raf){t0=0;raf=requestAnimationFrame(f);}},.3);
  function f(now){raf=0;if(!vis)return;if(!t0)t0=now;var p=((now-t0)%(D+1600))/D;draw(Math.min(1,p));raf=requestAnimationFrame(f);}}}
/* hero finder: tabs switch the list and light the matching dots on the ring; it cycles until someone picks */
var fd=document.querySelector('[data-finder]');
if(fd){var bs=[].slice.call(fd.querySelectorAll('.tabs button')),ls=[].slice.call(fd.querySelectorAll('.fl')),ds=[].slice.call(fd.querySelectorAll('[data-d]')),cur=0,tf=0,user=false;
  function pick(i){cur=i;var m=bs[i].getAttribute('data-m').split(',');bs.forEach(function(b,j){b.classList.toggle('on',j===i);b.setAttribute('aria-pressed',j===i?'true':'false');});ls.forEach(function(l,j){l.classList.toggle('on',j===i);});ds.forEach(function(d){d.classList.toggle('on',m.indexOf(d.getAttribute('data-d'))>-1);});}
  pick(0);
  bs.forEach(function(b,i){b.addEventListener('click',function(){user=true;clearTimeout(tf);pick(i);});});
  if(!RM)inview(fd,function(v){clearTimeout(tf);if(!v||user)return;(function step(){tf=setTimeout(function(){if(user)return;pick((cur+1)%bs.length);step();},4200);})();},.4);}
})();