/* Mini Radio v2 engine (spec Claude/specs/mini-radio-2026-10-21.md, v2 2026-10-29; Trello gamification HRlPCC2r, episodes dsbVN6AH).
   Byte-identical in english app/app/games/mini-radio/ and spanish app/app/games/mini-radio/. Plays ONE episode object built by
   episode.js (RadioEpisode.fromStory / fromAuthored). Runs inside the Game Theatre stage (kind 'radio') or any full-size box.

   Round: tune the dial (static fades as the needle nears the station, snap, ON AIR lamp, sting) -> predict (three show titles, not yet
   tappable) -> the passage in 2 parts (A1-A2) or 3 (B1-C1), each followed by "Which word did you hear?" (3 tiles) -> "Which show was it?"
   -> put three moments in order -> Off air: the host's sign-off, a read-along ("Listen with the words"), tappable lines.
   No timer, no lives, no score, and no number anywhere on screen. Replays are free and never a miss. Nothing can be failed:
   a wrong tile or title greys out, the last one is right by elimination; a replayed part marks its word with a dot; order cards lock.

   API
     MiniRadio.start({root, episode, lang:'en'|'es', ui:'en'|'tr'|'fa'|'es', host, art, replay, reduced, pace, onDone(stats), onLeave()}) -> game
     MiniRadio.loadArt(appRoot) -> Promise<art | null>   (art/manifest.json: the radio-body / radio-knob / radio-sill renders + radio-body.json)
   The radio is rendered art (spec 5.1, GAME-ART-STYLE): the engine only draws the live controls on it (dial ticks, station mark,
   needle, ON AIR pill, the knob cut-out turning). Without the renders there is NO drawn stand-in: the controls show as plain app UI.
     game.destroy()
   host (all optional): speak(text, {lang, who:'a'|'b', rate, interrupt}) -> Promise (natural clip, device voice fallback),
     stopSpeech(), sfx(name) -> true if the app played it, muted(), reduced(), keep(souvenir), openStory(id), result(el, stats)
   stats = {clean, total, replays, perfect, episode, kind, storyId}   (stored by the app, never shown)
*/
(function(){
'use strict';
if(window.MiniRadio) return;
var W = window, D = document, VERSION = '0.6.1', ABORT = {abort:true}, G = null;
var MARK = 0.68;   // where the station sits on the dial (0..1)

function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function el(tag, cls, html){ var n = D.createElement(tag); if(cls) n.className = cls; if(html != null) n.innerHTML = html; return n; }
function shuffle(a){ a = a.slice(); for(var i = a.length - 1; i > 0; i--){ var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function clamp(v, a, b){ return v < a ? a : v > b ? b : v; }
function live(){ if(!G || G.dead) throw ABORT; }
function RM(){ if(G && G.forceReduced) return true; try{ if(G && G.host.reduced && G.host.reduced()) return true; }catch(e){} try{ return W.matchMedia('(prefers-reduced-motion: reduce)').matches; }catch(e){ return false; } }
function wait(ms){ return new Promise(function(res, rej){ var g = G; if(!g || g.dead) return rej(ABORT); var t = setTimeout(function(){ g.waits.delete(f); g.dead ? rej(ABORT) : res(); }, Math.max(0, ms * g.pace)); var f = function(){ clearTimeout(t); rej(ABORT); }; g.waits.add(f); }); }

/* ---------- strings (spec v2 + farin-lxd's READY fixes 2026-10-29; Persian تو) ---------- */
var UI = {
  onAir:{en:'On air', tr:'Yayında', fa:'روی آنتن', es:'En antena'},
  tuneLine:{en:'Turn the dial to find FEschool Radio.', tr:'FEschool Radyo’yu bulmak için düğmeyi çevir.', fa:'پیچ را بچرخان تا رادیو FEschool را پیدا کنی.', es:'Gira el dial para encontrar Radio FEschool.'},
  tune:{en:'Tune in', tr:'Radyoyu ayarla', fa:'رادیو را تنظیم کن', es:'Sintoniza'},
  predict:{en:'Three shows tonight. Which one is on? Listen and find out.', tr:'Bu gece üç program var. Hangisi yayında? Dinle ve bul.', fa:'امشب سه برنامه داریم. کدام پخش می‌شود؟ گوش کن و بفهم.', es:'Esta noche hay tres programas. ¿Cuál está en antena? Escucha y descúbrelo.'},
  which:{en:'Which word did you hear?', tr:'Hangi kelimeyi duydun?', fa:'کدام کلمه را شنیدی؟', es:'¿Qué palabra has oído?'},
  againPart:{en:'Play that part again', tr:'O kısmı tekrar çal', fa:'آن قسمت را دوباره پخش کن', es:'Escuchar esa parte otra vez'},
  catchIt:{en:'Catch the word when you hear it.', tr:'Kelimeyi duyduğun anda yakala.', fa:'کلمه رو همون لحظه که شنیدی بگیر.', es:'Atrapa la palabra cuando la oigas.'},   // Games 2.0 SPEC 9, 23
  waitIt:{en:'Not yet: wait for it.', tr:'Henüz değil: bekle.', fa:'هنوز نه: صبر کن.', es:'Todavía no: espera.'},
  notHere:{en:'Hm, not in this one.', tr:'Hmm, bunda yok.', fa:'هوم، این یکی را نگفت.', es:'Mmm, esa no sale.'},
  gist:{en:'Which show was it?', tr:'Hangi programdı?', fa:'کدام برنامه بود؟', es:'¿Qué programa era?'},
  againAll:{en:'Play it all again', tr:'Hepsini tekrar çal', fa:'همه‌اش را دوباره پخش کن', es:'Escucharlo todo otra vez'},
  notThat:{en:'Not that one. Listen again if you like.', tr:'O değil. İstersen tekrar dinle.', fa:'این نبود. اگر خواستی دوباره گوش کن.', es:'Ese no. Vuelve a escuchar si quieres.'},
  order:{en:'Which came first? Tap them in order.', tr:'Hangisi önceydi? Sırayla dokun.', fa:'کدام اول بود؟ به ترتیب بزن.', es:'¿Cuál fue primero? Tócalas en orden.'},
  offAir:{en:'Off air!', tr:'Yayın bitti!', fa:'پخش تمام شد!', es:'¡Fin de la emisión!'},
  sharp:{en:'Sharp ears tonight!', tr:'Bu gece kulakların keskin!', fa:'امشب گوش‌هایت تیز بود!', es:'¡Qué buen oído esta noche!'},
  thanks:{en:'Thanks for listening!', tr:'Dinlediğin için teşekkürler!', fa:'ممنون که گوش دادی!', es:'¡Gracias por escuchar!'},
  withWords:{en:'Listen with the words', tr:'Metinle birlikte dinle', fa:'با متن گوش کن', es:'Escúchalo con el texto'},
  wholeStory:{en:'Read the whole story', tr:'Hikayenin tamamını oku', fa:'کل داستان را بخوان', es:'Lee la historia completa'},
  done:{en:'Continue', tr:'Devam et', fa:'ادامه بده', es:'Continuar'},
  // chapter flow (UI0ejg05, Farin 2026-11-09): the next show lives in a later roadmap step
  tbcRadio:{en:'Stay tuned: the next show is in a later step on your roadmap.', tr:'Bizi dinlemeye devam et: sıradaki program yol haritanda ilerideki bir adımda.', fa:'همراه ما بمان: برنامه‌ی بعدی در یکی از قدم‌های بعدیِ نقشه‌ی راهت است.', es:'Sigue en sintonía: el próximo programa está en un paso más adelante de tu hoja de ruta.'},
  backMap:{en:'Back to roadmap', tr:'Yol haritasına dön', fa:'بازگشت به نقشه‌ی راه', es:'Volver a la hoja de ruta'},
  play:{en:'Play', tr:'Çal', fa:'پخش', es:'Reproducir'},
  pause:{en:'Pause', tr:'Duraklat', fa:'مکث', es:'Pausa'}
};
var IDENT = {en:'This is FEschool Radio.', es:'Esto es Radio FEschool.'};
var SIGN = {en:{sharp:'Sharp ears tonight! This was FEschool Radio.', thanks:'Thanks for listening! This was FEschool Radio.'},
            es:{sharp:'¡Qué buen oído esta noche! Esto ha sido Radio FEschool.', thanks:'¡Gracias por escuchar! Esto ha sido Radio FEschool.'}};
function U(k){ var o = UI[k] || {}; return o[G.ui] || o.en || k; }
function dir(){ return G.ui === 'fa' ? 'rtl' : 'ltr'; }
var SPK = '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" fill="currentColor" stroke="none"/><path d="M15.5 9a4 4 0 010 6M17.8 6.5a7.5 7.5 0 010 11"/></svg>';
var PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5l12 7-12 7z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';

/* ---------- sound: generated in code (static, sting), the app's sfx for the rest ---------- */
var actx = null;
function ac(){ try{ if(!actx) actx = new (W.AudioContext || W.webkitAudioContext)(); if(actx.state === 'suspended') actx.resume().catch(function(){}); return actx; }catch(e){ return null; } }
function muted(){ try{ return G && G.host.muted ? !!G.host.muted() : false; }catch(e){ return false; } }
function tone(c, f, t, dur, peak){ var o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02); }
function sfx(name){
  if(!G || muted()) return;
  try{ if(G.host.sfx && G.host.sfx(name) === true) return; }catch(e){}
  var c = ac(); if(!c) return; var t = c.currentTime + 0.01;
  if(name === 'correct'){ tone(c, 523.25, t, .11, .1); tone(c, 659.25, t + .07, .11, .1); }
  else if(name === 'flip'){ var n = c.createBufferSource(), b = c.createBuffer(1, Math.floor(c.sampleRate * .04), c.sampleRate), d = b.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; var g = c.createGain(); g.gain.value = .05; n.connect(g); g.connect(c.destination); n.start(t); }
}
function sting(){ if(!G || muted()) return; var c = ac(); if(!c) return; var t = c.currentTime + 0.02; [523.25, 659.25, 783.99].forEach(function(f, i){ tone(c, f, t + i * .11, .14, .2); }); }
// Tuning (mood pass 2026-11-16, Farin: "work on the mood of each game better"): the static now crackles, and a heterodyne whistle slides
// down to silence as the needle nears the station (classic short-wave tuning), all made here in WebAudio, no files.
function staticOn(){
  if(!G || G.st || muted()) return;
  var c = ac(); if(!c) return;
  var len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  for(var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (Math.random() < .002 ? 3 : 1);   // a crackle now and then in the hiss
  var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = .8;
  var g = c.createGain(); g.gain.value = 0;
  src.connect(bp); bp.connect(g); g.connect(c.destination); src.start();
  var wo = c.createOscillator(), wg = c.createGain(), wf = c.createBiquadFilter(); wo.type = 'sine'; wo.frequency.value = 1800; wf.type = 'bandpass'; wf.frequency.value = 1500; wf.Q.value = .6; wg.gain.value = 0;
  wo.connect(wf); wf.connect(wg); wg.connect(c.destination); wo.start();
  G.st = {src:src, g:g, c:c, wo:wo, wg:wg};
}
function staticLevel(dist){
  if(!(G && G.st)) return;
  var t = G.st.c.currentTime, k = clamp(dist / .5, 0, 1);
  G.st.g.gain.setTargetAtTime(.25 * k, t, .03);
  // the whistle: high and thin far off, sliding down and fading as the station comes in (silent on the station itself)
  G.st.wo.frequency.setTargetAtTime(180 + 2600 * k, t, .04);
  G.st.wg.gain.setTargetAtTime(dist < .03 ? .0001 : .035 * Math.min(1, k * 2.2), t, .05);
}
function staticOff(){ if(G && G.st){ try{ G.st.src.stop(); G.st.wo.stop(); }catch(e){} G.st = null; } }
// Between parts only (SPEC 9c: no background sound while anyone speaks, listening is the task): a quiet room and a clock for at most 3 s
function roomGap(ms){
  if(!G || muted()) return;
  var c = ac(); if(!c) return;
  try{
    var t = c.currentTime + .02, dur = Math.min(3, (ms || 2500) / 1000), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), last = 0;
    for(var i = 0; i < n; i++){ last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3; }
    var src = c.createBufferSource(); src.buffer = b; var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; var gn = c.createGain();
    gn.gain.setValueAtTime(.0001, t); gn.gain.exponentialRampToValueAtTime(.05, t + .4); gn.gain.setValueAtTime(.05, t + dur - .6); gn.gain.exponentialRampToValueAtTime(.0001, t + dur);
    src.connect(lp); lp.connect(gn); gn.connect(c.destination); src.start(t); src.stop(t + dur);
    for(var k = 0; k < Math.floor(dur); k++){ var tk = c.createBufferSource(), tn = Math.floor(c.sampleRate * .025), tb = c.createBuffer(1, tn, c.sampleRate), td = tb.getChannelData(0); for(var j = 0; j < tn; j++) td[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / tn, 6); tk.buffer = tb; var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = k % 2 ? 2400 : 2900; bp.Q.value = 4; var tg = c.createGain(); tg.gain.value = .03; tk.connect(bp); bp.connect(tg); tg.connect(c.destination); tk.start(t + .3 + k); }
  }catch(e){}
}
// (2026-11-16 first pass, retired by SPEC 9c the same day: a valve hiss under the show)
function airOn(){
  if(!G || G.air) return;
  var c = ac(); if(!c) return;
  var len = c.sampleRate * 3, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0), b0 = 0, b1 = 0;
  for(var i = 0; i < len; i++){ var w = Math.random() * 2 - 1; b0 = .997 * b0 + w * .05; b1 = .96 * b1 + w * .3; d[i] = (b0 + b1 + w * .2) * .35; }
  var x = Math.floor(c.sampleRate * .08); for(var j = 0; j < x; j++){ var q = j / x; d[j] = d[j] * q + d[len - x + j] * (1 - q); }
  var src = c.createBufferSource(); src.buffer = buf; src.loop = true;
  var hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2400;
  var out = c.createGain(); out.gain.value = .0001; src.connect(hp); hp.connect(out); out.connect(c.destination); src.start();
  var hum = c.createOscillator(), hg = c.createGain(); hum.frequency.value = 100; hg.gain.value = .003; hum.connect(hg); hg.connect(out); hum.start();
  var g = G, A = {src:src, hum:hum, out:out, c:c};
  A.level = function(){ return muted() || D.hidden ? .0001 : .05; };
  out.gain.setTargetAtTime(A.level(), c.currentTime, .6);
  A.watch = setInterval(function(){ if(G !== g) return; try{ out.gain.setTargetAtTime(A.level(), c.currentTime, .2); }catch(e){} }, 400);
  A.crackle = setInterval(function(){ if(G !== g || muted() || Math.random() < .5) return; try{ var t = c.currentTime + .01, n = Math.floor(c.sampleRate * .02), cb = c.createBuffer(1, n, c.sampleRate), cd = cb.getChannelData(0); for(var i = 0; i < n; i++) cd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4); var s2 = c.createBufferSource(); s2.buffer = cb; var cg = c.createGain(); cg.gain.value = .05; s2.connect(cg); cg.connect(c.destination); s2.start(t); }catch(e){} }, 2300);
  G.air = A;
}
function airOff(){ var A = G && G.air; if(!A) return; G.air = null; clearInterval(A.watch); clearInterval(A.crackle); try{ A.out.gain.setTargetAtTime(.0001, A.c.currentTime, .3); }catch(e){} setTimeout(function(){ try{ A.src.stop(); A.hum.stop(); }catch(e){} }, 1200); }

/* ---------- speech ---------- */
function speak(text, who, rate){
  if(!G || !text) return Promise.resolve();
  var g = G, p;
  try{ p = g.host.speak ? g.host.speak(text, {lang:g.lang, who:who || 'a', rate:rate || g.ep.rate, interrupt:true}) : fallbackSpeak(text, rate || g.ep.rate); }catch(e){ p = false; }
  return Promise.resolve(p).catch(function(){return false;});
}
function fallbackSpeak(text, rate){
  return new Promise(function(res){
    var est = (420 + 330 * text.split(/\s+/).length) * G.pace;
    if(G.tts === false || !W.speechSynthesis){ setTimeout(res, est); return; }
    try{ var u = new SpeechSynthesisUtterance(text); u.lang = G.lang === 'es' ? 'es-ES' : 'en-GB'; u.rate = rate || .92; var t = setTimeout(res, est * 2); u.onend = u.onerror = function(){ clearTimeout(t); res(); }; speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){ setTimeout(res, est); }
  });
}
function stopSpeech(){ try{ if(G && G.host.stopSpeech) G.host.stopSpeech(); else if(W.speechSynthesis) speechSynthesis.cancel(); }catch(e){} }

/* ---------- the radio: rendered art + live controls (spec 5.1 as changed 2026-10-29) ---------- */
function box(b){ return b ? 'left:' + b[0] + '%;top:' + b[1] + '%;width:' + b[2] + '%;height:' + b[3] + '%' : ''; }
function setHtml(){
  var A = G.art, mx = (4 + MARK * 92).toFixed(2) + '%';
  var round = !!(A && A.layout.round), ang = function(n){ return (-135 + n * 270).toFixed(1); };
  var dial = round
    ? '<div class="mr-dial mr-round" role="slider" aria-label="' + esc(U('tune')) + '" style="' + box(A.layout.dial) + '"><i class="mr-face"></i><i class="mr-mark" style="transform:rotate(' + ang(MARK) + 'deg)"></i><i class="mr-needle"></i><i class="mr-hub"></i></div>'
    : '<div class="mr-dial" role="slider" aria-label="' + esc(U('tune')) + '"' + (A ? ' style="' + box(A.layout.dial) + '"' : '') + '><i class="mr-ticks"></i><i class="mr-mark" style="left:' + mx + '"></i><i class="mr-needle"></i></div>';
  var lampEl = '<div class="mr-lamp"' + (A ? ' style="' + box(A.layout.lamp) + '"' : '') + ' dir="' + dir() + '">' + esc(U('onAir')) + '</div>';
  if(A) return '<div class="mr-set mr-art' + (round ? ' mr-roundset' : '') + '"><img class="mr-body" src="' + esc(A.body) + '" alt="" draggable="false">' + dial + lampEl +
    '<div class="mr-knob" style="' + box(A.layout.knob) + '"><img src="' + esc(A.knob) + '" alt="" draggable="false"></div></div>';
  return '<div class="mr-set mr-plain">' + lampEl + dial + '<button type="button" class="mr-knob" aria-label="' + esc(U('tune')) + '"><i class="mr-notch"></i></button></div>';
}
// The sill scene (2026-11-07): the radio standing on the sill between the mug and the plant, a flat contact shadow under it, calm ambient
// layers. Since 2026-11-16 the scene is the WHOLE sill render at its own 4:5 (Farin: "make sure the full scene and the full art is viewable";
// it was cropped to rows 28%-84%), narrower on a short screen; positions are % of the scene (measured on radio-sill.webp, remapped).
function sceneHtml(){
  if(!(G.art && G.art.sill)) return setHtml();
  var amb = '<i class="mr-cloud mr-c1"></i><i class="mr-cloud mr-c2"></i><i class="mr-gull mr-g1"></i><i class="mr-gull mr-g2"></i>' +
    '<i class="mr-shine mr-s1"></i><i class="mr-shine mr-s2"></i><i class="mr-shine mr-s3"></i><i class="mr-steam mr-w1"></i><i class="mr-steam mr-w2"></i>';
  return '<div class="mr-scene"><div class="mr-view"><img class="mr-sill" src="' + esc(new URL(G.art.sill, D.baseURI).href) + '" alt="" draggable="false">' + amb + moodHtml() + '</div>' +
    '<i class="mr-glow"></i><i class="mr-shadow"></i>' + setHtml() + '</div>';
}
// the mood overlay goes in the art box (.mr-view), over the sill render and under every control (SPEC 5.3)
function moodHtml(){
  var lv = (G.ep && G.ep.level) || 'A1', preset = /^A/.test(lv) ? 'warm' : lv === 'B1' ? 'dusk' : 'night';
  return '<div class="mr-mood" data-mood="' + preset + '" aria-hidden="true"><i class="mr-m-tint"></i><i class="mr-m-glow"></i><i class="mr-m-dial"></i><i class="mr-m-air"></i><i class="mr-m-vig"></i></div>';
}
// Opening (Farin 2026-11-07 "it needs a beginning motion"): the scene pushes in, the radio settles onto the sill, the dial lamp glows, a short
// burst of static, then the tune step. About 1.6 s; a tap anywhere skips it. Nothing at all with reduced motion.
function opening(){
  var sc = G.root.querySelector('.mr-scene');
  if(!sc || RM()) return Promise.resolve();
  var g = G;
  return new Promise(function(res, rej){
    var timers = [], done = false;
    var fin = function(){ if(done) return; done = true; timers.forEach(clearTimeout); g.root.removeEventListener('pointerdown', fin, true); g.waits.delete(stop); sc.classList.remove('mr-intro'); lamp(false); staticOff(); res(); };
    var stop = function(){ fin(); rej(ABORT); };
    g.waits.add(stop);
    g.root.addEventListener('pointerdown', fin, true);
    sc.classList.add('mr-intro');
    timers.push(setTimeout(function(){ if(G === g) lamp(true); }, 900));
    timers.push(setTimeout(function(){ if(G === g){ staticOn(); staticLevel(.35); } }, 1000));
    timers.push(setTimeout(fin, 1650));
  });
}
function setNeedle(n){
  G.n = clamp(n, 0, 1);
  if(G.needle.parentNode.classList.contains('mr-round')) G.needle.style.transform = 'rotate(' + (-135 + G.n * 270) + 'deg)'; else G.needle.style.left = (4 + G.n * 92) + '%';
  G.knob.style.transform = 'rotate(' + (G.n * 300 - 150) + 'deg)';
}
function lamp(on){ G.set.classList.toggle('mr-on', !!on); if(G.root) G.root.classList.toggle('mr-onair', !!on); }   // mr-onair: the warm dial glow and its light on the sill
// the speaker pulse: the radio body scales 1 -> 1.03 -> 1 at each line start (the plain controls panel when there is no art)
function pulse(){ var n = G.set.querySelector('.mr-body') || G.set; if(RM() || !n.animate) return; n.animate([{transform:'scale(1)'}, {transform:'scale(1.03)'}, {transform:'scale(1)'}], {duration:220}); }
function sparks(node, n){
  if(RM()) return; var r = node.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  for(var i = 0; i < n; i++){ (function(i){ var s = el('i', 'mr-spark'); s.style.left = cx + 'px'; s.style.top = cy + 'px'; D.body.appendChild(s); var a = Math.PI * 2 * i / n, d = 26 + Math.random() * 22;
    var an = s.animate([{transform:'translate(0,0)', opacity:1}, {transform:'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(.3)', opacity:0}], {duration:520, easing:'ease-out'}); an.onfinish = function(){ s.remove(); }; })(i); }
}
function shake(n){ n.classList.remove('mr-shake'); void n.offsetWidth; n.classList.add('mr-shake'); }

/* ---------- playback: lines a..b, pause / resume from the first unplayed line ---------- */
function playLines(a, b, prefix){
  var g = G, tok = ++g.tok;
  g.range = [a, b]; g.playing = true; paintPlay();
  return (async function(){
    try{
      if(prefix){ pulse(); if(await speak(prefix, 'a')===false){g.resumeAt=a;return false;} }
      for(var i = Math.max(a, g.resumeAt != null && g.resumeAt >= a && g.resumeAt <= b ? g.resumeAt : a); i <= b; i++){
        if(tok !== g.tok || g.dead) return false;
        g.cursor = i; pulse(); markRead(i);
        var l = g.ep.lines[i];
        if(g.onLine) try{ g.onLine(i, 'start'); }catch(e){}
        if(await speak(l.text, l.who)===false){if(tok===g.tok)g.resumeAt=i;return false;}
        if(tok!==g.tok||g.dead)return false;
        if(g.onLine) try{ g.onLine(i, 'end'); }catch(e){}
      }
      if(tok !== g.tok || g.dead) return false;
      g.resumeAt = null; g.heardTo = Math.max(g.heardTo, b);
      return true;
    }finally{ if(tok === g.tok){ g.playing = false; paintPlay(); markRead(-1); if(g.onEnd){ var f = g.onEnd; g.onEnd = null; f(); } } }
  })();
}
function pause(){ G.tok++; G.resumeAt = G.cursor; stopSpeech(); G.playing = false; paintPlay(); }
function paintPlay(){ if(G.root) G.root.classList.toggle('mr-playing', !!G.playing); if(!G.playBtn) return; G.playBtn.innerHTML = G.playing ? PAUSE : PLAY; G.playBtn.setAttribute('aria-label', U(G.playing ? 'pause' : 'play')); }
function markRead(i){ if(!G.readEl) return; G.readEl.querySelectorAll('p').forEach(function(p, k){ p.classList.toggle('mr-now', k === i); }); }
// plays a range to its end; resolves when the last line of the range has been heard (a pause just waits for Play)
function hearRange(a, b, prefix){
  return new Promise(function(res, rej){
    var g = G; var stop = function(){ rej(ABORT); }; g.waits.add(stop);
    var go = function(pre){ playLines(a, b, pre).then(function(done){ if(done){ g.waits.delete(stop); res(); } }); };
    g.resumeRange = function(){ go(null); };
    go(prefix);
  });
}

/* ---------- layout ---------- */
function build(){
  var root = el('div', 'mr-root' + (G.forceReduced ? ' mr-rm' : ''));
  root.setAttribute('data-ui', G.ui);
  var P = G.ep.parts.length;
  root.innerHTML = '<div class="mr-status"><span dir="' + dir() + '">' + esc(U('onAir')) + '</span><span class="mr-dots">' + new Array(P + 1).join('<i></i>') + '</span></div>' +
    '<div class="mr-scroll">' + sceneHtml() + '<p class="mr-line" aria-live="polite"></p><div class="mr-controls"></div><div class="mr-area"></div></div>';
  G.box.innerHTML = ''; G.box.appendChild(root);
  if(G.art && G.art.sill) root.classList.add('mr-has-scene');
  if(RM()) root.classList.add('mr-rm');   // the app's reduce-motion setting as well as the system one: no ambient motion, no opening
  G.root = root; G.set = root.querySelector('.mr-set'); G.needle = root.querySelector('.mr-needle'); G.knob = root.querySelector('.mr-knob');
  G.lineEl = root.querySelector('.mr-line'); G.ctl = root.querySelector('.mr-controls'); G.area = root.querySelector('.mr-area'); G.dots = root.querySelectorAll('.mr-dots i');
  var view = root.querySelector('.mr-view'), dialEl = root.querySelector('.mr-dial'), lampEl = root.querySelector('.mr-lamp');
  var placeLamps = function(){ if(!view || !dialEl) return; var v = view.getBoundingClientRect(); if(!v.width) return; var d = dialEl.getBoundingClientRect(), l = lampEl ? lampEl.getBoundingClientRect() : d;
    view.style.setProperty('--d-x', ((d.left + d.width / 2 - v.left) / v.width * 100).toFixed(1) + '%'); view.style.setProperty('--d-y', ((d.top + d.height / 2 - v.top) / v.height * 100).toFixed(1) + '%');
    view.style.setProperty('--l-x', ((l.left + l.width / 2 - v.left) / v.width * 100).toFixed(1) + '%'); view.style.setProperty('--l-y', ((l.top + l.height / 2 - v.top) / v.height * 100).toFixed(1) + '%'); };
  placeLamps(); setTimeout(placeLamps, 400); setTimeout(placeLamps, 1800);
  if(W.ResizeObserver && view){ G.ro = new ResizeObserver(placeLamps); G.ro.observe(view); }
}
function say(k, sub){ G.lineEl.innerHTML = '<span dir="' + dir() + '">' + esc(typeof k === 'string' && UI[k] ? U(k) : k) + '</span>' + (sub ? '<small dir="' + dir() + '">' + esc(sub) + '</small>' : ''); }
function dotsPaint(cur){ G.dots.forEach(function(d, i){ d.classList.toggle('mr-full', i < cur); d.classList.toggle('mr-cur', i === cur); }); }
function controls(html){ G.ctl.innerHTML = html; }
function untilTap(node, sel){
  return new Promise(function(res, rej){ var g = G; var h = function(e){ var t = e.target.closest(sel); if(!t || t.disabled) return; node.removeEventListener('click', h); g.waits.delete(stop); res(t); }; var stop = function(){ node.removeEventListener('click', h); rej(ABORT); }; g.waits.add(stop); node.addEventListener('click', h); });
}

/* ---------- 1 · tune in ---------- */
async function tuneIn(){
  setNeedle(G.replay ? MARK - 0.1 : 0.1);
  say('tuneLine');
  controls('<button type="button" class="mr-btn mr-primary mr-tunebtn">' + esc(U('tune')) + '</button>');
  G.status = {kind:'tune', knob:'.mr-knob', dial:'.mr-dial', button:'.mr-tunebtn', art:!!G.art};
  await new Promise(function(res, rej){
    var g = G, done = false, stop = function(){ rej(ABORT); }; g.waits.add(stop);
    function lock(){ if(done) return; done = true; g.tuning = false; g.waits.delete(stop); staticOff(); setNeedle(MARK); sfx('flip'); lamp(true); sting(); res(); }
    function drag(e){
      if(done) return; e.preventDefault();
      G.tuning = true; staticOn();
      var scn = G.root.querySelector('.mr-scene'), dw = Math.max(G.set.querySelector('.mr-dial').getBoundingClientRect().width * 0.92, scn ? scn.getBoundingClientRect().width * 0.6 : 0), sx = e.clientX, n0 = G.n, pid = e.pointerId;
      var mv = function(ev){ if(ev.pointerId !== pid || done) return; var nn = n0 + (ev.clientX - sx) / dw; setNeedle(nn); var dist = Math.abs(G.n - MARK); staticLevel(dist); if(dist < 0.06){ off(); lock(); } };
      var up = function(ev){ if(ev.pointerId !== pid) return; off(); if(!done) staticLevel(.5); };
      var off = function(){ W.removeEventListener('pointermove', mv); W.removeEventListener('pointerup', up); W.removeEventListener('pointercancel', up); };
      W.addEventListener('pointermove', mv); W.addEventListener('pointerup', up); W.addEventListener('pointercancel', up);
    }
    G.knob.addEventListener('pointerdown', drag); G.set.querySelector('.mr-dial').addEventListener('pointerdown', drag);
    // the radio is small on the sill: a drag anywhere on the scene turns the dial, at a comfortable speed (2026-11-07)
    var scn0 = G.root.querySelector('.mr-scene'); if(scn0) scn0.addEventListener('pointerdown', function(e){ if(!e.target.closest('.mr-knob, .mr-dial')) drag(e); });
    G.ctl.querySelector('.mr-tunebtn').addEventListener('click', function(){
      if(done) return;
      if(RM()){ lock(); return; }
      staticOn();
      var from = G.n, t0 = performance.now();
      (function step(t){ if(done || !G) return; var q = Math.min(1, (t - t0) / 900); var e = 1 - Math.pow(1 - q, 3); setNeedle(from + (MARK - from) * e); staticLevel(Math.abs(G.n - MARK)); if(q < 1) requestAnimationFrame(step); else lock(); })(t0);
    });
  });
  controls('');
  await wait(450);
}

/* ---------- 2-3 · predict, parts, check-ins ---------- */
function titlesHtml(enabled){
  return '<div class="mr-chips">' + G.ep.titles.map(function(t, i){ return '<button type="button" class="mr-opt" data-i="' + i + '" lang="' + G.lang + '"' + (enabled ? '' : ' disabled') + '>' + esc(t) + '</button>'; }).join('') + '</div>';
}
function playerHtml(extra){ return '<button type="button" class="mr-play" aria-label="' + esc(U('pause')) + '">' + PAUSE + '</button>' + (extra || ''); }
function wirePlayer(){
  G.playBtn = G.ctl.querySelector('.mr-play');
  paintPlay();
  G.playBtn.addEventListener('click', function(){ if(G.playing) pause(); else if(G.resumeRange) G.resumeRange(); });
}
// Catch it live (SPEC 9b, Farin "i want GAMES games"): before each part its three word cards (the word you will hear and two decoys) slide
// onto the sill; tap the right card WHILE its word is on air: the window opens when the line with the word starts and closes 1.5 s after
// that line ends (2.5 s at A1-A2). Caught = an ON AIR stamp on the card and the needle twitches; a decoy = a crackle of static and the card
// goes grey; the right card at the wrong moment = a wiggle and "Not yet: wait for it." (no cost). Tapping never pauses the show. Missed it?
// Today's "Which word did you hear?" comes after the part, so nothing is lost. Every word caught live = the sharp sign-off, the dial glows gold.
function wordRe(w){ return new RegExp('(^|[^\\p{L}])' + String(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\p{L}{0,3}(?![\\p{L}])', 'iu'); }
async function parts(){
  var ep = G.ep;
  say('predict');
  G.area.innerHTML = titlesHtml(false);
  G.caught = 0;
  for(var p = 0; p < ep.parts.length; p++){
    var a = ep.parts[p][0], b = ep.parts[p][1];
    dotsPaint(p);
    controls(playerHtml());
    wirePlayer();
    if(p===ep.parts.length-1 && G.host.roadAsk){
      var owner=G;
      G.status={kind:'listen',part:p,play:'.mr-play'};
      await hearRange(a,b,null);
      if(G!==owner)throw ABORT;
      live();
      var outcome=await G.host.roadAsk(ep.id);
      if(G!==owner)throw ABORT;
      live();
      if(outcome==='first'){G.clean++;G.caught++;}
      dotsPaint(p+1);
      continue;
    }
    var card = liveCards(p);
    G.status = {kind:'listen', part:p, play:'.mr-play', cards:card.sel, live:card.isLive};
    await hearRange(a, b, p === 0 ? IDENT[G.lang] : null);
    live();
    card.end();
    // 0.6.1 (2026-12-02): only a clean live catch (no decoy tapped first) counts toward the gold dial and the sharp sign-off; random
    // taps still finish the show but no longer win it (Games 2.0 rule: a bot that taps at random finishes, never golds)
    if(card.caught()){ if(card.clean()){ G.caught++; G.clean++; } await wait(700); }
    else await checkin(p, card.out());
    dotsPaint(p + 1);
    if(p < ep.parts.length - 1){ sting(); roomGap(2600); await wait(700); }
  }
}
function liveCards(p){
  var g = G, ep = g.ep, ci = ep.checkins[p], a = ep.parts[p][0], b = ep.parts[p][1];
  var re = wordRe(ci.word), lines = [];
  for(var i = a; i <= b; i++) if(re.test(String(ep.lines[i].text || ''))) lines.push(i);
  var tiles = shuffle([ci.word].concat(ci.decoys)), open = false, shut = null, caught = false, clean = true, out = [], early = 0;
  var slow = ep.level === 'A1' || ep.level === 'A2';
  var row = el('div', 'mr-cards', '<p class="mr-cardcue" dir="' + dir() + '">' + esc(U('catchIt')) + '</p><div class="mr-cardrow">' + tiles.map(function(w){ return '<button type="button" class="mr-tile mr-card-live" data-w="' + esc(w) + '" lang="' + G.lang + '">' + esc(w) + '</button>'; }).join('') + '</div>');
  G.area.insertBefore(row, G.area.firstChild);
  if(!RM()) row.querySelectorAll('.mr-card-live').forEach(function(t, k){ t.animate && t.animate([{transform:'translateY(18px) rotate(' + (k - 1) * 4 + 'deg)', opacity:0}, {transform:'none', opacity:1}], {duration:320, delay:k * 70, easing:'cubic-bezier(.34,1.56,.64,1)', fill:'backwards'}); });
  g.onLine = function(i, ev){
    if(lines.indexOf(i) < 0) return;
    if(ev === 'start'){ clearTimeout(shut); open = true; }
    else { clearTimeout(shut); shut = setTimeout(function(){ open = false; }, (slow ? 2500 : 1500) * Math.max(g.pace, .2)); }
  };
  var cue = row.querySelector('.mr-cardcue'), cueT = null;
  row.addEventListener('click', function(e){
    var t = e.target.closest('.mr-card-live'); if(!t || t.disabled || caught || G !== g) return;
    if(t.dataset.w === ci.word){
      if(open){
        caught = true;
        t.classList.add('mr-caught'); t.insertAdjacentHTML('beforeend', '<i class="mr-castamp" lang="' + g.lang + '">' + esc(U('onAir')) + '</i>');
        stampSfx(); sparks(t, 6); needleTwitch();
        var gl = ep.gloss && ep.gloss[ci.word]; if(gl && g.ui !== g.lang) t.insertAdjacentHTML('beforeend', '<small dir="' + dir() + '">' + esc(gl) + '</small>');
        row.querySelectorAll('.mr-card-live').forEach(function(x){ x.disabled = true; });
      } else {
        // 0.6.1: the first early tap wiggles ("wait for it"); a second one in the same part ends the live catch, and the question after
        // the part asks for the word instead (nothing is lost, the catch just has to be honest)
        if(++early >= 2){
          clean = false; crackle(300);
          row.querySelectorAll('.mr-card-live').forEach(function(x){ x.disabled = true; });
          if(!RM() && row.animate) row.animate([{opacity:1, transform:'none'}, {opacity:0, transform:'translateY(12px)'}], {duration:320, fill:'forwards', easing:'ease-in'});
          return;
        }
        sfx('flip'); shake(t);
        cue.textContent = U('waitIt'); clearTimeout(cueT); cueT = setTimeout(function(){ if(cue.isConnected) cue.textContent = U('catchIt'); }, 5000);   // a caption lasts at most 5 s
      }
      return;
    }
    clean = false; out.push(t.dataset.w);
    crackle(300); t.classList.add('mr-off'); t.disabled = true;
    if(!RM() && t.animate) t.animate([{transform:'none'}, {transform:'translateY(10px) rotate(-3deg)'}], {duration:300, fill:'forwards', easing:'ease-in'});
  });
  return {
    sel:{right:'.mr-card-live[data-w="' + ci.word + '"]', wrong:ci.decoys.map(function(d){ return '.mr-card-live[data-w="' + d + '"]'; })},
    isLive:function(){ return open; }, caught:function(){ return caught; }, clean:function(){ return clean; }, out:function(){ return out.slice(); },
    end:function(){ clearTimeout(shut); clearTimeout(cueT); g.onLine = null; open = false; if(!caught && row.isConnected) row.remove(); else if(row.isConnected){ var c = row.querySelector('.mr-cardcue'); if(c) c.remove(); } }
  };
}
// the catch: a soft rubber stamp + a twitch of the needle; a decoy: 300 ms of static
function stampSfx(){ if(!G || muted()) return; var c = ac(); if(!c) return; try{ var t = c.currentTime + .01, n = Math.floor(c.sampleRate * .08), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for(var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); var s0 = c.createBufferSource(); s0.buffer = b; var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; var gn = c.createGain(); gn.gain.value = .35; s0.connect(lp); lp.connect(gn); gn.connect(c.destination); s0.start(t); tone(c, 140, t, .12, .2); tone(c, 784, t + .07, .14, .06); }catch(e){} }
function crackle(ms){ if(!G || muted()) return; staticOn(); staticLevel(.45); var g = G; setTimeout(function(){ if(G === g && !g.tuning) staticOff(); }, ms || 300); }
function needleTwitch(){ if(!G || RM() || !G.needle) return; var n = G.needle, base = n.style.transform || ''; if(n.animate) n.animate([{transform:base}, {transform:base + ' rotate(6deg)'}, {transform:base + ' rotate(-4deg)'}, {transform:base}], {duration:360}); }
async function checkin(p, gone){
  var ep = G.ep, ci = ep.checkins[p], a = ep.parts[p][0], b = ep.parts[p][1];
  var tiles = shuffle([ci.word].concat(ci.decoys));
  say('which');
  var brave = false; try{ brave = !!(G.host.brave && G.host.brave()); }catch(e){}
  controls(brave ? '' : playerHtml('<button type="button" class="mr-btn mr-ghost mr-again">' + SPK + esc(U('againPart')) + '</button>'));   // Brave: no replay before the order step (SPEC 9b)
  if(!brave){ wirePlayer(); G.playing = false; paintPlay(); }
  G.resumeRange = function(){ G.replays++; replayed = true; G.onEnd = hint; playLines(a, b); };
  gone = gone || [];
  var area = el('div', 'mr-tiles', tiles.map(function(w){ var off = gone.indexOf(w) >= 0; return '<button type="button" class="mr-tile' + (off ? ' mr-off' : '') + '" data-w="' + esc(w) + '" lang="' + G.lang + '"' + (off ? ' disabled' : '') + '>' + esc(w) + '</button>'; }).join(''));
  G.area.innerHTML = ''; G.area.appendChild(area);
  var clean = true, replayed = false, hinted = false;
  function hint(){ if(!replayed || hinted || !area.isConnected) return; var t = area.querySelector('[data-w="' + CSS.escape(ci.word) + '"]'); if(t && !t.classList.contains('mr-lit')){ t.insertAdjacentHTML('beforeend', '<i class="mr-hintdot"></i>'); hinted = true; clean = false; } }
  var ag = G.ctl.querySelector('.mr-again'); if(ag) ag.addEventListener('click', function(){ if(G.playing) pause(); G.resumeAt = null; G.resumeRange(); });
  G.status = {kind:'checkin', part:p, right:'.mr-tile[data-w="' + ci.word + '"]', wrong:ci.decoys.map(function(d){ return '.mr-tile[data-w="' + d + '"]'; }), again:'.mr-again'};
  while(true){
    var t = await untilTap(area, '.mr-tile');
    if(t.dataset.w === ci.word){
      if(G.playing) pause(); G.resumeAt = null;
      t.classList.add('mr-lit'); sfx('correct'); sparks(t, 4);
      var gl = ep.gloss && ep.gloss[ci.word];
      if(gl && G.ui !== G.lang){ t.insertAdjacentHTML('beforeend', '<small dir="' + dir() + '">' + esc(gl) + '</small>'); }
      area.querySelectorAll('.mr-tile').forEach(function(x){ x.disabled = true; });
      break;
    }
    clean = false; shake(t); sfx('flip'); t.classList.add('mr-off'); t.disabled = true;
    say('which', U('notHere'));
    var left = area.querySelectorAll('.mr-tile:not(.mr-off)');
    if(left.length === 1 && left[0].dataset.w !== ci.word) break;
  }
  if(clean) G.clean++;
  await wait(gl ? 1200 : 600);
}

/* ---------- 4 · which show was it? ---------- */
async function gist(){
  var ep = G.ep, n = ep.lines.length;
  say('gist');
  G.area.innerHTML = titlesHtml(true);
  var braveG = false; try{ braveG = !!(G.host.brave && G.host.brave()); }catch(e){}
  controls(braveG ? '' : playerHtml('<button type="button" class="mr-btn mr-ghost mr-again">' + SPK + esc(U('againAll')) + '</button>'));   // Brave: no replay before the order step (SPEC 9b)
  if(!braveG){ wirePlayer(); G.playing = false; paintPlay(); }
  G.resumeRange = function(){ playLines(G.resumeAt != null ? G.resumeAt : 0, n - 1); };
  var agG = G.ctl.querySelector('.mr-again'); if(agG) agG.addEventListener('click', function(){ if(G.playing) pause(); G.resumeAt = null; G.replays++; playLines(0, n - 1); });
  G.status = {kind:'gist', right:'.mr-opt[data-i="' + ep.answer + '"]', wrong:'.mr-opt:not([data-i="' + ep.answer + '"])'};
  var clean = true, box = G.area.firstChild;
  while(true){
    var t = await untilTap(box, '.mr-opt');
    if(+t.dataset.i === ep.answer){
      if(G.playing) pause();
      t.classList.add('mr-right', 'mr-sweep'); sfx('correct'); sparks(t, 6);
      if(!RM()){ for(var k = 0; k < 2; k++){ lamp(false); await wait(140); lamp(true); await wait(140); } }
      break;
    }
    clean = false; shake(t); sfx('flip'); t.classList.add('mr-off'); say('notThat');
    var left = box.querySelectorAll('.mr-opt:not(.mr-off)'); if(left.length === 1){ left[0].click(); }
  }
  if(clean) G.clean++;
  await wait(700);
}

/* ---------- 5 · put the moments in order ---------- */
async function order(){
  var ep = G.ep, m = ep.moments.slice(), cards = shuffle(m);
  say('order'); controls('');
  var pips = function(k){ return '<span class="mr-pips">' + new Array(k + 2).join('<i></i>') + '</span>'; };
  G.area.innerHTML = '<div class="mr-track">' + m.map(function(x, k){ return '<div class="mr-slot" data-k="' + k + '">' + pips(k) + '</div>'; }).join('') + '</div>' +
    '<div class="mr-track mr-pool">' + cards.map(function(i){ return cardHtml(i); }).join('') + '</div>';
  var pool = G.area.querySelector('.mr-pool'), slots = G.area.querySelectorAll('.mr-slot');
  var next = 0, wrong = 0, clean = true;
  G.area.addEventListener('click', function(e){ var s = e.target.closest('.mr-say'); if(s){ e.stopPropagation(); var l = ep.lines[+s.dataset.l]; speak(l.text, l.who); } }, true);
  function place(i, locked){ var c = pool.querySelector('.mr-card[data-l="' + i + '"]'); if(!c) return; slots[next].appendChild(c); if(locked) c.classList.add('mr-locked', 'mr-sweep'); c.disabled = true; next++; }
  G.status = {kind:'order', want:function(){ return '.mr-pool .mr-card[data-l="' + m[next] + '"]'; }, wrongCard:function(){ var c = G.area.querySelector('.mr-pool .mr-card:not([data-l="' + m[next] + '"])'); return c ? '.mr-pool .mr-card[data-l="' + c.dataset.l + '"]' : null; }};
  while(next < 3){
    if(next === 2){ place(m[2]); break; }
    var t = await untilTap(pool, '.mr-card');
    if(+t.dataset.l === m[next]){ place(m[next]); sfx('correct'); continue; }
    clean = false; wrong++; shake(t); sfx('flip');
    if(wrong === 2 && next === 0){ place(m[0], true); }
    if(wrong === 4 && next === 1){ place(m[1], true); }
  }
  sfx('correct');
  var solved = el('div', 'mr-solved', m.map(function(i){ return cardHtml(i); }).join(''));
  G.area.innerHTML = ''; G.area.appendChild(solved);
  if(clean) G.clean++;
  await wait(900);
}
function cardHtml(i){ return '<button type="button" class="mr-card" data-l="' + i + '" lang="' + G.lang + '">' + esc(G.ep.lines[i].text) + '<span class="mr-say" data-l="' + i + '" role="button" aria-label="' + esc(U('play')) + '">' + SPK + '</span></button>'; }

/* ---------- 6 · off air ---------- */
async function offAir(){
  var ep = G.ep, total = ep.parts.length + 2, allLive = G.caught === ep.parts.length, perfect = G.clean === total || allLive;   // SPEC 9b: every word caught live = sharp
  if(allLive && G.set) G.set.classList.add('mr-gold');
  sfx('flip'); lamp(false); airOff();
  var words = ep.checkins.map(function(c){ return c.word; });
  var bold = function(text){ var h = esc(text); words.forEach(function(w){ h = h.replace(new RegExp('(^|[^\\p{L}])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\p{L}{0,3})(?![\\p{L}])', 'giu'), '$1<b>$2</b>'); }); return h; };
  var panel = el('div', 'mr-off-air');
  var tbc = !G.replay && G.moreLater;
  panel.innerHTML = '<h2 dir="' + dir() + '">' + esc(U('offAir')) + '</h2><p class="mr-sign" dir="' + dir() + '">' + esc(U(perfect ? 'sharp' : 'thanks')) + '</p>' +
    (tbc ? '<p class="mr-sign mr-tbc" dir="' + dir() + '">' + esc(U('tbcRadio')) + '</p>' : '') +
    '<div class="mr-read" dir="ltr" lang="' + G.lang + '">' + ep.lines.map(function(l, i){ return '<p data-l="' + i + '">' + (ep.kind === 'authored' ? '<i class="mr-spk mr-spk-' + (l.who === 'b' ? 'b' : 'a') + '"></i>' : '') + bold(l.text) + '</p>'; }).join('') + '</div>' +
    '<button type="button" class="mr-btn mr-primary mr-with">' + esc(U('withWords')) + '</button>' +
    (ep.title ? '<p class="mr-title" lang="' + G.lang + '">' + esc(ep.title) + '</p>' : '') +
    (ep.kind === 'story' && ep.storyId && G.host.openStory ? '<button type="button" class="mr-btn mr-ghost mr-whole">' + esc(U('wholeStory')) + '</button>' : '') +
    '<div class="mr-hostresult"></div><button type="button" class="mr-btn mr-done">' + esc(U(tbc ? 'backMap' : 'done')) + '</button>';
  G.area.innerHTML = ''; G.area.appendChild(panel); controls(''); say('');
  G.lineEl.style.display = 'none';
  G.readEl = panel.querySelector('.mr-read');
  G.readEl.addEventListener('click', function(e){ var p = e.target.closest('p'); if(!p) return; var l = ep.lines[+p.dataset.l]; if(G.playing) pause(); markRead(+p.dataset.l); speak(l.text, l.who).then(function(){ if(G && !G.playing) markRead(-1); }); });
  panel.querySelector('.mr-with').addEventListener('click', function(){ if(G.playing){ pause(); return; } G.resumeAt = null; playLines(0, ep.lines.length - 1); });
  var whole = panel.querySelector('.mr-whole'); if(whole) whole.addEventListener('click', function(){ var id = ep.storyId, h = G.host; destroy(); h.openStory(id); });
  var stats = {clean:G.clean, total:total, replays:G.replays, perfect:perfect, episode:ep.id, kind:ep.kind, storyId:ep.storyId};
  try{ if(G.host.result) G.host.result(panel.querySelector('.mr-hostresult'), stats); }catch(e){}
  var w0 = ep.checkins[0];
  try{ if(G.host.keep) G.host.keep({kind:'radio', word:w0.word, meaning:(ep.gloss || {})[w0.word] || '', title:ep.title || (ep.titles && ep.titles[ep.answer]) || '', golden:perfect}); }catch(e){}
  G.status = {kind:'offair', done:'.mr-done', with:'.mr-with', stats:stats};
  var tapped = untilTap(panel, '.mr-done');
  speak(SIGN[G.lang][perfect ? 'sharp' : 'thanks'], 'a');
  await tapped;
  stopSpeech();
  return stats;
}

/* ---------- start / destroy ---------- */
function start(o){
  if(G) destroy();
  o = o || {};
  var g = G = {v:VERSION, ep:o.episode, lang:o.lang === 'es' ? 'es' : 'en', ui:o.ui || o.lang || 'en', host:o.host || {}, replay:!!o.replay, moreLater:!!o.moreLater, pace:o.pace || 1, tts:o.tts,
    forceReduced:!!o.reduced, art:validArt(o.art), onDone:o.onDone, onLeave:o.onLeave, waits:new Set(), tok:0, n:0, clean:0, replays:0, heardTo:-1, dead:false,
    box:o.root || (W.Theatre && W.Theatre.stageEl && W.Theatre.stageEl()) || D.body, status:{kind:'boot'}};
  if(!g.ep || !g.ep.lines || !g.ep.parts) throw new Error('mini-radio: no episode');
  build();
  g.mo = new MutationObserver(function(){ if(G === g && !g.box.isConnected) destroy(); });
  g.mo.observe(D.body, {childList:true});
  // x / Escape leave at once (no resume for a short round, spec 3)
  g.onKey = function(e){ if(e.key === 'Escape' && G === g){ var cb = g.onLeave; destroy(); if(cb) cb(); } };
  W.addEventListener('keydown', g.onKey);
  (async function(){
    try{
      await opening(); await tuneIn(); await parts(); await gist(); await order();
      var stats = await offAir();
      var cb = g.onDone; destroy({keepDom:true}); if(cb) cb(stats);
    }catch(e){ if(e !== ABORT) console.error('[mini-radio]', e); }
  })();
  return {destroy:function(){ if(G === g) destroy(); }, get status(){ return g.status; }};
}
function destroy(o){
  var g = G; if(!g) return;
  g.dead = true; g.tok++;
  stopSpeech(); staticOff(); airOff();
  if(g.ro) g.ro.disconnect();
  g.waits.forEach(function(f){ try{ f(); }catch(e){} });
  if(g.mo) g.mo.disconnect();
  W.removeEventListener('keydown', g.onKey);
  G = null;
  if(!(o && o.keepDom) && g.root && g.root.parentNode) g.root.remove();
}
function validArt(a){ return a && a.body && a.knob && a.layout && a.layout.dial && a.layout.lamp && a.layout.knob ? a : null; }
// art/manifest.json = {ready, body, knob, sill, layout} (written when the GPU renders are cut); anything missing = plain controls
function loadArt(appRoot){
  var base = (appRoot || '') + 'games/mini-radio/art/';
  return fetch(base + 'manifest.json', {cache:'no-cache'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(m){
    if(!m || !m.ready) return null;
    var a = validArt({body:base + m.body, knob:base + m.knob, sill:m.sill ? base + m.sill : null, layout:m.layout});
    return a ? warmArt(a).then(function(){ return a; }) : null;
  }).catch(function(){ return null; });
}
// 0.6.1 (2026-12-02, Farin: "smoother"): the sill, radio and knob pictures are fetched and decoded before the scene is drawn (2 s at most),
// so the room never pops in piece by piece. The app calls loadArt while the poster shows, so this wait is usually already over.
function warmArt(a){
  return new Promise(function(ok){
    var list = [a.sill, a.body, a.knob].filter(Boolean), n = list.length, t = setTimeout(ok, 2000);
    var one = function(){ if(--n <= 0){ clearTimeout(t); ok(); } };
    if(!n){ clearTimeout(t); return ok(); }
    list.forEach(function(u){ var im = new Image(); im.decoding = 'async'; im.onload = im.onerror = function(){ if(im.decode) im.decode().then(one, one); else one(); }; im.src = u; });
  });
}
W.MiniRadio = {version:VERSION, start:start, loadArt:loadArt, UI:UI, IDENT:IDENT, SIGN:SIGN,
  debug:{status:function(){ var s = G ? G.status : null; if(!s) return null; var o = {}; for(var k in s) o[k] = typeof s[k] === 'function' ? s[k]() : s[k]; o.playing = !!G.playing; return o; }, game:function(){ return G; }}};
})();
