/* Who it's for page: the hero audience band drives the Ask Pandora card; stage flow; card bars grow in view. */
(function(){
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function inview(el,fn,th){if(!el)return;if(!('IntersectionObserver' in window)){fn(true);return;}new IntersectionObserver(function(e){fn(e[0].isIntersecting);},{threshold:th||.3}).observe(el);}

/* hero: three audiences, cycling every 7s; a click picks one and holds it; hover pauses */
var band=document.querySelector('[data-aud]'),ask=document.querySelector('[data-ask]');
if(band){
  var li=[].slice.call(band.children),ps=ask?[].slice.call(ask.querySelectorAll('.pane')):[],num=ask&&ask.querySelector('[data-n]'),cur=0,t=0,held=false,vis=false,D=7000;
  band.style.setProperty('--dur',D+'ms');
  function pick(i,hold){cur=i;li.forEach(function(x,j){x.classList.remove('on','hold');x.querySelector('button').setAttribute('aria-pressed',j===i?'true':'false');});
    void band.offsetWidth;li[i].classList.add('on');if(hold||RM)li[i].classList.add('hold');
    ps.forEach(function(p,j){p.classList.toggle('on',j===i);});if(num)num.textContent=i+1;}
  function loop(){clearTimeout(t);if(held||RM||!vis)return;t=setTimeout(function(){pick((cur+1)%li.length);loop();},D);}
  li.forEach(function(x,i){x.querySelector('button').addEventListener('click',function(){held=true;clearTimeout(t);pick(i,true);});});
  band.addEventListener('mouseenter',function(){if(!held){clearTimeout(t);li[cur].classList.add('hold');}});
  band.addEventListener('mouseleave',function(){if(!held){pick(cur);loop();}});
  pick(0);inview(band,function(v){vis=v;if(v)loop();else clearTimeout(t);},.2);
}

/* stage flow: steps light in turn with a blue line along the top; hover jumps to a step */
[].forEach.call(document.querySelectorAll('[data-steps]'),function(st){var s=[].slice.call(st.children),i=-1,tt=0;
  function set(n){s.forEach(function(x,j){x.classList.toggle('on',j===n);});st.style.setProperty('--sp',((n+1)/s.length).toFixed(3));}
  s.forEach(function(x,j){x.addEventListener('mouseenter',function(){clearTimeout(tt);set(j);});});
  if(RM)set(s.length-1);else inview(st,function(v){clearTimeout(tt);if(!v)return;(function step(){i=(i+1)%s.length;set(i);tt=setTimeout(step,i===s.length-1?3200:1800);})();},.4);});

/* hero ID figure, driven by scroll: the scan line sweeps the face, rows light as it passes, the coin walks the floor */
(function(){var k=document.querySelector('[data-kyc]');if(!k)return;
  var scan=k.querySelector('[data-scan]'),coin=k.querySelector('[data-coin]'),rows=[].slice.call(k.querySelectorAll('[data-row]')),ph=[].slice.call(k.querySelectorAll('[data-photo]'));
  var hero=k.closest('section')||k,t=0,x=0,raf=0,S0=-150,S1=150;
  function target(){var r=hero.getBoundingClientRect();return Math.max(0,Math.min(1,-r.top/Math.max(320,r.height*.62)));}
  function draw(p){var dy=S0+(S1-S0)*Math.min(1,p/.8);scan.setAttribute('transform','translate(0 '+dy.toFixed(1)+')');
    var at=433.15+dy;rows.forEach(function(r){r.classList.toggle('on',at>+r.getAttribute('data-row'));});ph.forEach(function(e){e.classList.toggle('on',at>395);});
    var a=Math.min(1,p/.5),b=Math.max(0,Math.min(1,(p-.5)/.45)),hop=-14*Math.sin(Math.PI*a)-14*Math.sin(Math.PI*b);
    var cx=-96+96*a+96*b,cy=-48+48*a-48*b+hop;coin.setAttribute('transform','translate('+cx.toFixed(1)+' '+cy.toFixed(1)+')');
    k.classList.toggle('ok',p>.8);}
  function tick(){x+=(t-x)*(RM?1:.14);draw(x);raf=Math.abs(t-x)>.0005?requestAnimationFrame(tick):0;}
  function on(){t=target();if(!raf)raf=requestAnimationFrame(tick);}
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);x=t=target();draw(x);
})();

/* High earners growth chart, played by scroll like the Liniqo figures: p is 0 as it enters at the bottom, 1 as it leaves at the top */
(function(){var sv=document.querySelector('[data-grow]');if(!sv)return;
  var ps=[].slice.call(sv.querySelectorAll('#illustration>g>path')),bars=[],man=ps.slice(11),i;
  function parse(d){return d.match(/-?[\d.]+/g).map(Number);}
  for(i=0;i<5;i++){var b=ps[1+2*i],r=ps[2+2*i],n=parse(b.getAttribute('d')),ys=n.filter(function(v,k){return k%2;}),mn=Math.min.apply(0,ys),mx=Math.max.apply(0,ys),mid=(mn+mx)/2;
    var top=[],k;for(k=0;k<n.length;k+=2)top.push(n[k+1]<mid);
    bars.push({b:b,r:r,n:n,top:top,rn:parse(r.getAttribute('d')),H:(mx-mn)-(i?0:0)-48,acc:b.classList.contains('s-accent')});b.setAttribute('data-bar','');if(i==4)b.classList.replace('s-accent','s-graphite');}
  var g=document.createElementNS('http://www.w3.org/2000/svg','g');man[0].parentNode.insertBefore(g,man[0]);man.forEach(function(m){g.appendChild(m);});
  var ex=sv.querySelector('[data-extra]'),cs=ex?[].slice.call(ex.querySelectorAll('[data-c]')):[],tr=ex&&ex.querySelector('[data-trend]'),th=ex&&ex.querySelector('[data-trend-h]'),fl=ex&&ex.querySelector('[data-float]'),bc=ex&&ex.querySelector('[data-case]');
  g.setAttribute('fill','none');g.setAttribute('stroke-linejoin','round');g.setAttribute('stroke-linecap','round');
  if(ex){if(bc)g.appendChild(bc);ex.parentNode.appendChild(g);}
  function path(n,dy,mask){var o='',k;for(k=0;k<n.length;k+=2)o+=(k?' L':'M')+n[k]+','+(n[k+1]+(mask?(mask[k/2]?dy:0):dy)).toFixed(1);return o;}
  function ss(a,b,x){var t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);}
  function draw(p){var lastDy=0;bars.forEach(function(B,j){var u=ss(.06+j*.1,.22+j*.1,p),dy=(1-u)*B.H;
      B.b.setAttribute('d',path(B.n,dy,B.top)+' Z');B.r.setAttribute('d',path(B.rn,dy));B.b.classList.toggle('lit',j===4?u>.98:(u>0&&u<1));if(j===4)lastDy=dy;});
    var m=ss(.58,.72,p),hop=-40*Math.sin(Math.PI*m);g.setAttribute('transform','translate(0 '+(lastDy+hop-(1-m)*0).toFixed(1)+')');g.style.opacity=m>.01?1:0;
    cs.forEach(function(c){var st=+c.parentNode.getAttribute('data-stack'),i=+c.getAttribute('data-c');c.classList.toggle('off',p<.06+st*.06+i*.045);});
    if(tr){var d=ss(.22,.62,p);tr.style.strokeDashoffset=(1-d).toFixed(3);th.style.opacity=d>.98?1:0;}
    if(fl)fl.style.opacity=ss(.6,.74,p).toFixed(2);}
  var t=0,x=0,raf=0;function target(){var r=sv.getBoundingClientRect();return Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)));}
  function tick(){x+=(t-x)*(RM?1:.12);draw(x);raf=Math.abs(t-x)>.0005?requestAnimationFrame(tick):0;}
  function on(){t=target();if(!raf)raf=requestAnimationFrame(tick);}
  addEventListener('scroll',on,{passive:true});addEventListener('resize',on);x=t=target();draw(x);
})();

/* app cards: bars grow when the card comes into view */
[].forEach.call(document.querySelectorAll('.wf-ui'),function(c){inview(c,function(v){if(v)c.classList.add('go');},.3);});
})();
