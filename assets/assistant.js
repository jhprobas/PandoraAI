/* Pandora AI assistant: Chat and Avatar modes, as in the app. The replies are a scripted preview. */
(function(){
  var pa = document.querySelector('.panel.pa'); if (!pa) return;
  var $ = function(s, r){ return (r || pa).querySelector(s); }, $$ = function(s, r){ return [].slice.call((r || pa).querySelectorAll(s)); };
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var logs = $$('.pa-log');            // [chat log, history log], kept in step
  var mascot = function(face){ return '<span class="av"><pandora-mascot face="' + (face || 'happy') + '" size="26"></pandora-mascot></span>'; };
  var esc = function(t){ return String(t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var SCRIPT = {
    'How did we get this?': { face: 'proud', a: 'It comes from your 2026 projection. Your income is running ahead of last year, so the safe-harbour estimate for Q4 is <b>$8,400</b>, after the <b>$24,100</b> you already paid in Q2 and Q3.', next: ['How to pay', 'Can I lower it?'] },
    'How to pay': { face: 'happy', a: 'You can pay it through IRS Direct Pay or EFTPS by <b>January 15, 2027</b>. Want me to set it up and remind you two days before?', next: ['Set it up', 'Remind me later'] },
    'Remind me later': { face: 'happy', a: 'Done. I’ll remind you on <b>January 5</b>, ten days before it’s due.', next: ['Can I lower it?'] },
    'Can I lower it?': { face: 'excited', a: 'Possibly. Opening and funding a <b>Solo 401(k)</b> by December 31 could cut it by about <b>$4,700</b>. Shall I ask your advisor to confirm?', next: ['Ask my advisor', 'How did we get this?'] },
    'Set it up': { face: 'proud', a: 'Scheduled for January 13 from your linked account, with a reminder on the 11th. You can change it any time in Signing.', next: ['Can I lower it?'] },
    'Ask my advisor': { face: 'happy', a: 'I’ve sent it to your advisory team with your numbers attached. They usually reply within 24 to 48 hours.', next: [] }
  };
  var FALLBACK = { face: 'happy', a: 'In the app I answer from your own documents and numbers. This is a preview, so try one of the suggestions, or ask your advisor any time.', next: ['How did we get this?', 'How to pay'] };

  function scrollDown(){ logs.forEach(function(l){ l.scrollTop = l.scrollHeight; }); }
  function addAll(html, cls){ logs.forEach(function(l){ var d = document.createElement('div'); d.className = 'pm ' + cls; d.innerHTML = html; l.appendChild(d); }); scrollDown(); }
  function clearSugg(){ $$('.pa-sugg').forEach(function(s){ s.remove(); }); }
  function addSugg(list){
    if (!list || !list.length) return;
    logs.forEach(function(l){ var d = document.createElement('div'); d.className = 'pa-sugg';
      list.forEach(function(t, i){ var b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (!i) b.className = 'p'; d.appendChild(b); });
      l.appendChild(d); });
    scrollDown();
  }
  var busy = false;
  function ask(text){
    if (busy || !text) return; busy = true;
    clearSugg();
    addAll('<div class="bb">' + esc(text) + '</div>', 'me');
    addAll(mascot('neutral') + '<div class="bb"><i></i><i></i><i></i></div>', 'ai typing');
    var r = SCRIPT[text] || FALLBACK;
    setTimeout(function(){
      $$('.pm.typing').forEach(function(t){ t.remove(); });
      addAll(mascot(r.face) + '<div class="bb">' + r.a + '</div>', 'ai');
      speak(r.a.replace(/<[^>]+>/g, ''));
      addSugg(r.next); busy = false;
    }, RM ? 200 : 1100);
  }
  pa.addEventListener('click', function(e){ var b = e.target.closest('.pa-sugg button'); if (b) ask(b.textContent); });

  // inputs (chat view and history drawer)
  $$('.pa-in').forEach(function(box){
    var ta = $('textarea', box), send = $('.send', box), mic = $('.mic', box);
    var sync = function(){ ta.style.height = 'auto'; ta.style.height = Math.min(96, ta.scrollHeight) + 'px'; box.classList.toggle('has', !!ta.value.trim()); };
    ta.addEventListener('input', sync);
    var go = function(){ var t = ta.value.trim(); if (!t) return; ta.value = ''; sync(); ask(t); };
    ta.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); go(); } });
    send.addEventListener('click', go);
    mic.addEventListener('click', function(){ mic.setAttribute('aria-pressed', mic.getAttribute('aria-pressed') === 'true' ? 'false' : 'true'); });
  });

  // modes
  var av = $('.pa-av'), cap = $('.pa-cap'), st = $('.pa-st span'), liveT, capT;
  // the advisor video: loaded on first call, plays once with sound when the call goes live, holds her last frame, rewinds when the call ends
  var vid = document.createElement('video');
  vid.src = 'assets/pandora-advisor.mp4'; vid.poster = 'assets/pandora-advisor-poster.jpg';
  vid.loop = false; vid.playsInline = true; vid.preload = 'none'; vid.setAttribute('aria-hidden', 'true');
  $('.pa-vid').appendChild(vid);
  function vPlay(){ vid.muted = false; var p = vid.play(); if (p && p.catch) p.catch(function(){ vid.muted = true; vid.play().catch(function(){}); }); }
  function vStop(){ vid.pause(); try { vid.currentTime = 0; } catch(e){} }
  function setMode(m){
    pa.setAttribute('data-mode', m);
    $$('.pa-seg button').forEach(function(b){ b.setAttribute('aria-selected', b.dataset.m === m ? 'true' : 'false'); });
    if (m === 'avatar'){
      av.classList.remove('live'); st.textContent = 'Connecting…'; clearTimeout(liveT); vid.preload = 'auto'; vid.load();
      liveT = setTimeout(function(){ av.classList.add('live'); vPlay(); st.textContent = 'Pandora is listening'; speak('Hi John, it’s Pandora. I have your documents and deadlines in front of me. What would you like to go over?'); }, RM ? 0 : 1400);
    } else { pa.removeAttribute('data-hist'); $('.hist').setAttribute('aria-pressed', 'false'); clearTimeout(liveT); av.classList.remove('live'); cap.classList.remove('on'); vStop(); }
  }
  function speak(t){ if (pa.getAttribute('data-mode') !== 'avatar' || !av.classList.contains('live')) return; cap.textContent = t; cap.classList.add('on'); clearTimeout(capT); capT = setTimeout(function(){ cap.classList.remove('on'); }, 5200); }
  $$('.pa-seg button').forEach(function(b){ b.addEventListener('click', function(){ setMode(b.dataset.m); }); });
  $('.hist').addEventListener('click', function(){ var on = !pa.hasAttribute('data-hist'); if (on) pa.setAttribute('data-hist', ''); else pa.removeAttribute('data-hist'); this.setAttribute('aria-pressed', on ? 'true' : 'false'); scrollDown(); });
  $('.pa-hist .pa-x').addEventListener('click', function(){ pa.removeAttribute('data-hist'); $('.hist').setAttribute('aria-pressed', 'false'); });
  $('.end').addEventListener('click', function(){ setMode('chat'); });
  $('.mute').addEventListener('click', function(){ var on = this.getAttribute('aria-pressed') !== 'true'; this.setAttribute('aria-pressed', on ? 'true' : 'false'); st.textContent = on ? 'Microphone off' : 'Pandora is listening'; });
  // closing the panel ends any call
  new MutationObserver(function(){ if (pa.hasAttribute('hidden')) setMode('chat'); }).observe(pa, { attributes: true, attributeFilter: ['hidden'] });
})();
