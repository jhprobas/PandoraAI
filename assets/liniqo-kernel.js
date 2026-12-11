/* Liniqo Live kernel, self-hosted for the Pandora site. Claude artifacts block scripts from liniqo.com, so the
   figures (fetched through the Liniqo MCP on the site owner's licence: for their products and clients, not for
   resale) run on this small local kernel that provides the HL helpers they expect: an orthographic camera at
   45 degrees azimuth / 30 degrees elevation, rounded-rect rings, slabs, springs, tweens, a pointer and a scroll
   reader. Figures: liniqo-laptop.js, liniqo-city.js, liniqo-vault.js, liniqo-model.js (scroll figures for the Pandora Model cards). */
(function(){
"use strict";
if(window.HL) return;
var LAST=[200,168], NS="http://www.w3.org/2000/svg", RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var clamp=function(x,a,b){return Math.max(a,Math.min(b,x));};
var rad=function(d){return d*Math.PI/180;};
var lerp=function(a,b,t){return a+(b-a)*t;};
var f=function(n){return Math.round(n*100)/100;};
function Cam(az,sinEl,lw){var a=rad(az),e=Math.asin(sinEl);return {ca:Math.cos(a),sa:Math.sin(a),se:Math.sin(e),ce:Math.cos(e),k:1,S:1,ox:0,oy:0,lw:lw||1.5};}
function raw(C,x,y,z){return [(x*C.ca-y*C.sa),((x*C.sa+y*C.ca)*C.se-z*C.ce)];}
function fit(C,pts,W,H){var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;pts.forEach(function(p){var q=raw(C,p[0],p[1],p[2]);x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);});
  var pad=8,k=Math.min((W-2*pad)/(x1-x0),(H-2*pad)/(y1-y0));C.k=k;C.S=k;C.ox=W/2-k*(x0+x1)/2;C.oy=H/2-k*(y0+y1)/2;C.W=W;C.H=H;LAST=[W,H];}
function proj(C){return function(x,y,z){var q=raw(C,x,y,z);return [C.ox+C.k*q[0],C.oy+C.k*q[1]];};}
function unproj(C,sx,sy,z){var a=(sx-C.ox)/C.k,b=((sy-C.oy)/C.k+z*C.ce)/C.se;return [a*C.ca+b*C.sa,-a*C.sa+b*C.ca];}
function facing(C){var v=[C.sa*C.ce,C.ca*C.ce,C.se];return function(n){return n[0]*v[0]+n[1]*v[1]+n[2]*v[2]>0;};}
function rrect(x0,y0,x1,y1,rx,ry){var o=[],N=6;ry=ry==null?rx:ry;rx=Math.max(0,Math.min(rx,(x1-x0)/2));ry=Math.max(0,Math.min(ry,(y1-y0)/2));
  var cs=[[x1-rx,y0+ry,-90],[x1-rx,y1-ry,0],[x0+rx,y1-ry,90],[x0+rx,y0+ry,180]];
  cs.forEach(function(c){for(var i=0;i<=N;i++){var t=rad(c[2]+90*i/N);o.push({u:c[0]+rx*Math.cos(t),v:c[1]+ry*Math.sin(t)});}});o.box=true;return o;}
function circ(r,n){n=n||24;var o=[];for(var i=0;i<n;i++){var t=i/n*Math.PI*2;o.push({u:r*Math.cos(t),v:r*Math.sin(t)});}return o;}
function rings(x0,y0,x1,y1,r,ins){return [rrect(x0,y0,x1,y1,r,r),rrect(x0+ins,y0+ins,x1-ins,y1-ins,Math.max(0,r-ins),Math.max(0,r-ins))];}
function ringAt(P,ring,z){return ring.map(function(r){return P(r.u,r.v,z);});}
function hull(P){P=P.slice().sort(function(a,b){return a[0]-b[0]||a[1]-b[1];});if(P.length<3)return P;
  var cr=function(o,a,b){return (a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);},lo=[],up=[];
  P.forEach(function(p){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p);});
  for(var i=P.length-1;i>=0;i--){var p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p);}
  up.pop();lo.pop();return lo.concat(up);}
function open(pts){return pts.map(function(p,i){return (i?"L":"M")+f(p[0])+" "+f(p[1]);}).join("");}
function poly(pts){return pts&&pts.length?open(pts)+"Z":"";}
function seg(a,b){return "M"+f(a[0])+" "+f(a[1])+"L"+f(b[0])+" "+f(b[1]);}
function fillet(pts,rs,n){n=n||3;var o=[],L=pts.length;for(var i=0;i<L;i++){var p=pts[i],a=pts[(i+L-1)%L],b=pts[(i+1)%L],r=(rs&&rs[i])||0;
  var da=Math.hypot(a[0]-p[0],a[1]-p[1]),db=Math.hypot(b[0]-p[0],b[1]-p[1]);if(!r||!da||!db){o.push(p);continue;}r=Math.min(r,da/2,db/2);
  var p1=[p[0]+(a[0]-p[0])*r/da,p[1]+(a[1]-p[1])*r/da],p2=[p[0]+(b[0]-p[0])*r/db,p[1]+(b[1]-p[1])*r/db];
  for(var j=0;j<=n;j++){var t=j/n,u=1-t;o.push([u*u*p1[0]+2*u*t*p[0]+t*t*p2[0],u*u*p1[1]+2*u*t*p[1]+t*t*p2[1]]);}}return o;}
/* a slab: its silhouette, the top outline, an inner bevel ring, and the vertical edge nearest the viewer */
function prism(P,front,outer,inner,z0,z1){
  if(Math.abs(z1-z0)<0.01){var flat=outer.map(function(r){return P(r.u,r.v,z1);});return {sil:poly(flat),crease:inner?poly(inner.map(function(r){return P(r.u,r.v,z1);})):""};}
  var top=outer.map(function(r){return P(r.u,r.v,z1);}),bot=outer.map(function(r){return P(r.u,r.v,z0);});
  var lines=poly(top)+(inner?poly(inner.map(function(r){return P(r.u,r.v,z1);})):"");
  if(outer.box){var bi=0;for(var i=1;i<top.length;i++)if(top[i][1]>top[bi][1])bi=i;lines+=seg(top[bi],bot[bi]);}
  return {sil:poly(hull(top.concat(bot))),crease:lines};}
function mk(tag,at,parent){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e;}
function place(c,p){c.setAttribute("cx",f(p[0]));c.setAttribute("cy",f(p[1]));}
function solid(parent){var g=mk("g",{},parent),sl=mk("path",{class:"sil"},g),l=mk("path",{class:"nf"},g);return {g:g,sil:sl,line:l,cr:l};}
function run(ring,front){return ring.slice();}
function put(o,pr){o.sil.setAttribute("d",pr.sil||"");o.line.setAttribute("d",pr.crease||pr.lines||"");}
function spring(x,o){o=o||{};return {x:x,v:0,t:x,k:o.k||70,c:o.c||16,eps:o.eps||0.002};}
function stepS(s,dt){if(RM){s.x=s.t;s.v=0;return false;}var a=s.k*(s.t-s.x)-s.c*s.v;s.v+=a*dt;s.x+=s.v*dt;
  if(Math.abs(s.t-s.x)<s.eps&&Math.abs(s.v)<s.eps){s.x=s.t;s.v=0;return false;}return true;}
var ease=function(t){return 1-Math.pow(1-t,3);};
function tween(v,dur){return {a:v,b:v,t0:0,dur:dur||420};}
function tval(tw,now){if(RM)return tw.b;var t=clamp((now-tw.t0)/tw.dur,0,1);return tw.a+(tw.b-tw.a)*ease(t);}
function tdone(tw,now){return RM||now>=tw.t0+tw.dur;}
function tset(tw,to,now,delay){tw.a=tval(tw,now);tw.b=to;tw.t0=now+(delay||0);}
function register(stage,fn){var raf=0,last=0,dead=false;function tick(now){var dt=Math.min(0.05,(now-last)/1000||0.016);last=now;raf=0;if(fn(dt,now)&&!dead)raf=requestAnimationFrame(tick);}
  return {wake:function(){if(!raf&&!dead){last=performance.now();raf=requestAnimationFrame(tick);}},unregister:function(){dead=true;cancelAnimationFrame(raf);}};}
function disposer(){var a=[];return {add:function(fn){a.push(fn);},dispose:function(){a.splice(0).reverse().forEach(function(fn){try{fn();}catch(e){}});}};}
function pointer(stage,h){var svg=stage.querySelector("svg");function at(e){var m=svg.getScreenCTM();if(!m)return null;var p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;p=p.matrixTransform(m.inverse());return [p.x,p.y];}
  var mv=function(e){var p=at(e);if(p&&h.move)h.move(p);},lv=function(){if(h.leave)h.leave();};
  stage.addEventListener("pointermove",mv);stage.addEventListener("pointerleave",lv);
  return function(){stage.removeEventListener("pointermove",mv);stage.removeEventListener("pointerleave",lv);};}
/* scroll progress: 0 entering at the bottom, 1 leaving at the top. Inside a sideways-scrolling section the card also
   has to travel in from the right: progress is the lesser of how far it has come up and how far it has come across. */
function scrollReader(el){var hs=el.closest("[data-hscroll]");return function(cb){var t=0;function u(){t=0;var r=el.getBoundingClientRect(),vh=innerHeight,vw=innerWidth,p;
  if(hs){var pv=clamp((vh-r.top)/(vh*0.7),0,1),ph=clamp((vw-r.left)/(vw*0.65),0,1);p=Math.min(pv,ph);}else p=clamp((vh-r.top)/(vh+r.height),0,1);cb(p);}
  function q(){if(!t)t=requestAnimationFrame(u);if(hs)setTimeout(function(){requestAnimationFrame(u);},60);}addEventListener("scroll",q,{passive:true});addEventListener("resize",q);u();
  return function(){removeEventListener("scroll",q);removeEventListener("resize",q);};};}
window.HL={Cam:Cam,clamp:clamp,facing:facing,fit:fit,prism:prism,proj:proj,unproj:unproj,rings:rings,rrect:rrect,ringAt:ringAt,circ:circ,hull:hull,poly:poly,open:open,seg:seg,rad:rad,lerp:lerp,fillet:fillet,
  spring:spring,stepS:stepS,tween:tween,tset:tset,tval:tval,tdone:tdone,mk:mk,place:place,put:put,register:register,disposer:disposer,solid:solid,pointer:pointer,run:run};
var DEFS={};
function mountAll(){document.querySelectorAll("[data-liniqo]").forEach(function(el){var d=DEFS[el.dataset.liniqo];if(!d||el.__liniqo)return;
  el.classList.add("lq");if(el.dataset.accent)el.style.setProperty("--lq-accent",el.dataset.accent);
  var svg=mk("svg",{viewBox:"0 0 200 168","aria-hidden":"true"},el),read=document.createElement("span");read.className="lq-read";read.setAttribute("aria-live","polite");el.appendChild(read);
  try{el.__liniqo=d.mount({stage:el,svg:svg,read:read,scroll:scrollReader(el)},d.range?d.range[1]:100);svg.setAttribute("viewBox","0 0 "+LAST[0]+" "+LAST[1]);}catch(e){console.error("liniqo",d.name,e);}});}
window.hairline=function(d){DEFS[d.name]=d;if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountAll);else mountAll();};
})();
