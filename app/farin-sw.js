const CACHE = 'farin-spanish-v218';   // Private lessons, memberships and learner review
const CACHE_PREFIX = CACHE.replace(/\d+$/, '');   // 'farin-english-v' / 'farin-spanish-v'
const PAGE_URL = self.registration.scope;
/* Cozy Chores painted art (Trello 1m2Y0zdU, 8JAiLuV7): the game's plates and cut-outs are sibling files
   under chores/ (chores/plate-<id>.webp, chores/co-<id>.webp), precached with the page so the room
   opens offline. home1 (the family kitchen, live 2026-10-10) + the helper and steam puff every place
   shares; home2, home3, home4, the bakery, the flower shop and the building (live 2026-10-14). Add a
   room's files here when it opens or changes (and bump CACHE); the fetch rule below still caches any
   chores/*.webp on first use. */
const ART_PRECACHE = [];  // retired: no Open House art warmup
const ART_RE = /$^/;  // retired legacy game art; leave generic shared assets unchanged
/* Your Call (Story Path) painted scenes (Trello AlgNvFej, live 2026-10-14): path/<file>.webp, one town per app
   under the same file names. Chapter 1 (both scenes + its four outcome swaps, 13 files) is precached at install
   so the first chapter opens offline; chapters 2-6 are cached on first use (the app preloads a chapter's files
   when it starts). One request per file, so a missing file never blocks the rest. Bump CACHE when a file is
   repainted under the same name. */
const PATH_PRECACHE = [
  'path/plate-lane-ch1-1.webp',
  'path/lane-ch1-1-glint.webp',
  'path/lane-ch1-1-street.webp',
  'path/lane-ch1-1-dress.webp',
  'path/lane-ch1-1-people.webp',
  'path/lane-ch1-d1a.webp',
  'path/lane-ch1-d1b.webp',
  'path/plate-lane-ch1-2.webp',
  'path/lane-ch1-2-wash.webp',
  'path/lane-ch1-2-dress.webp',
  'path/lane-ch1-2-people.webp',
  'path/lane-ch1-d2a.webp',
  'path/lane-ch1-d2b.webp'
];
const PATH_RE = /\/path\/[^/?#]+\.webp$/;
/* Character and story art (Trello c24wjywa): the companion (FE, art/fe/fe-<pose>.webp, since 2026-11-19; was char-<goal>.png),
   the story genre cut-outs (stories, souvenirs, the journal) and the logo on every souvenir back, precached at
   install so they show offline even before a screen first used them. One request per file, so a missing file
   never blocks the rest. The bigger menu icons stay cache-on-first-use (IMG_RE below). */
const APP_ART_PRECACHE = [
  'art/brand-clay-v1/fe-unit-knit-fill-v1.svg', // optional verified C roadmap art
  'art/brand-clay-v1/fe-unit-knit-track-v1.svg', // optional verified C roadmap art
  'art/brand-clay-v1/fe-unit-road-icons-v2.webp', // optional verified C roadmap art
  'art/brand-clay-v1/fe-unit-star-v1.svg', // optional verified C roadmap art

  'art/brand-clay-v1/fe-bus-splash-town-v3.webp',   // optional verified visual warm cache
  'art/fe/teaching/fe-clay-teacher-portrait.webp',   // optional verified visual warm cache
  'icon-clay-2027-180.png',   // optional verified visual warm cache
  'icon-clay-2027-192.png',   // optional verified visual warm cache
  'icon-clay-2027-512.png',   // optional verified visual warm cache
  'icon-clay-2027-maskable-512.png',   // optional verified visual warm cache

  'art/brand-clay-v1/fe-bus-splash-ahead-v1.webp',   // decorative FE bus startup art (optional warm cache)
  'art/brand-clay-v1/fe-bus-splash-texture-v1.svg',   // decorative FE bus startup art (optional warm cache)
  'art/brand-clay-v1/fe-bus-splash-wave-v1.webp',   // decorative FE bus startup art (optional warm cache)
  'art/brand-clay-v1/map.webp',
  'art/brand-clay-v1/map-christmas.webp', 'art/brand-clay-v1/icons.webp',
  'fonts/fredoka-latin.woff2',
  'fonts/fredoka-latin-ext.woff2',
  'fonts/nunito-base.woff2',
  'fonts/nunito-ext.woff2',
  'fonts/vazirmatn.woff2',
  'art/fetown/hero-wide.webp',
  'art/fetown/hero-tall.webp',   // 2026-12-05: the onboarding intro's FEtown selfie
  // FE, the app's character (2026-11-19): the five goal outfits + the faces the bubbles, hints and results use most
  'art/fe/fe-l-laptop.webp', 'art/fe/fe-p-mug.webp', 'art/fe/fe-l-books.webp', 'art/fe/fe-t-binoculars.webp', 'art/fe/fe-p-walk.webp',
  'art/fe/fe-p-idea.webp', 'art/fe/fe-p-idea-white.webp', 'art/fe/fe-p-cheer.webp', 'art/fe/fe-m-trophy.webp', 'art/fe/fe-m-medal.webp', 'art/fe/fe-m-heart.webp', 'art/fe/fe-p-hooray.webp',
  'art/fe/fe-season-autumn.webp', 'art/fe/fe-season-winter.webp', 'art/fe/fe-streak-freeze-white.webp', 'art/fe/fe-w-king.webp', 'art/fe/fe-w-wizard.webp',   // 2026-11-26: the membership box (seasons) + Profile (king, wizard), the new art
  'story-adventure-cutout.png', 'story-documentary-cutout.png', 'story-fiction-cutout.png', 'story-romance-cutout.png', 'story-thriller-cutout.png',
  'logo-fe-cutout.png',
  // roadmap game-card posters (2026-10-28, filled 2026-11-12): one art/posters/card-<kind>.webp per kind CARD_POSTERS lists, + the Story Path plates
  'art/posters/card-path.webp', 'art/posters/card-chores.webp', 'art/posters/card-radio.webp', 'art/posters/card-order.webp', 'art/posters/card-desk.webp', 'art/posters/card-mystery.webp', 'art/posters/card-spell.webp', 'art/posters/card-bingo.webp', 'art/posters/card-hunt.webp', 'art/posters/card-cross.webp', 'art/posters/card-build.webp', 'art/posters/card-dictation.webp', 'art/posters/card-echo.webp', 'art/posters/card-match.webp', 'art/posters/card-trap.webp', 'art/posters/plate-lane-ch1-1.webp', 'art/posters/plate-lane-ch2-1.webp', 'art/posters/plate-lane-ch3-1.webp', 'art/posters/plate-lane-ch4-1.webp', 'art/posters/plate-lane-ch5-1.webp', 'art/posters/plate-lane-ch6-1.webp',
  // the FEtown pins on Profile (2026-12-05): 144 px squares cut from the card posters
  'art/posters/thumb-path.webp', 'art/posters/thumb-chores.webp', 'art/posters/thumb-radio.webp', 'art/posters/thumb-order.webp', 'art/posters/thumb-desk.webp', 'art/posters/thumb-mystery.webp', 'art/posters/thumb-spell.webp', 'art/posters/thumb-bingo.webp', 'art/posters/thumb-hunt.webp', 'art/posters/thumb-cross.webp', 'art/posters/thumb-build.webp', 'art/posters/thumb-dictation.webp', 'art/posters/thumb-echo.webp', 'art/posters/thumb-match.webp', 'art/posters/thumb-trap.webp'
];
// Natural voice clips (Claude/tts): audio/<lang>/<key>.mp3 never change under one name -> cache-first;
// audio/<lang>/manifest.json changes when clips are added -> network-first, cached copy offline.
// audio/<lang>/alt/ holds the same lines in the other accent (accent switch).
// audio/<lang>/<code>/ (one letter): the game characters' second voices (2026-11-23: Spanish Lucía l / Aldo a in the app; English
// Emma e / Michael m on the English voice site), same rules.
const AUDIO_RE = /\/audio\/[a-z]{2}\/(alt\/|[a-z]\/|fe\/[a-z]+\/)?[0-9a-f]{16}\.mp3$/;
const MANIFEST_RE = /\/audio\/[a-z]{2}\/(alt\/|[a-z]\/|fe\/)?manifest\.json$/;
/* Offline: the app's own images, the Google Fonts files and the pinned Firebase SDK are
   cache-first, filled on first use, so a learner who has opened the app once can open it again
   with no connection. Bump CACHE whenever an image is replaced under the same name. */
// Game Theatre + lazy game files (x35crL5M): games/**/*.js|css load on the first tap of a game; stale-while-revalidate keeps
// them offline after that and picks up a new ?v= on the next visit. Poster WebPs (games/posters/) fall under IMG_RE.
const GAMES_RE = /\/games\/[^?#]+\.(js|css|json|woff2)$/;
const IMG_RE = /\.(png|webp|jpg|jpeg|svg)$/;
// Firebase SDK, served from this site since 2026-11-14 (vendor/firebase-<version>/): a new version gets a new folder, so a file never
// changes under one name -> cache-first, and precached at install so the app's login works offline-first.
const VENDOR_PRECACHE = ['vendor/firebase-10.7.1/firebase-app-compat.js', 'vendor/firebase-10.7.1/firebase-auth-compat.js'];
const VENDOR_RE = /\/vendor\/[^?#]+\.js$/;
const STATIC_HOSTS = ['fonts.gstatic.com'];
const FIREBASE_SDK = 'https://www.gstatic.com/firebasejs/';
const FONT_CSS_HOST = 'fonts.googleapis.com';
// On a slow connection, open the saved copy instead of waiting; the fresh page still lands in the cache.
const PAGE_TIMEOUT_MS = 4000;

// Install on a slow connection (2026-11-14): the page is taken from the browser's own cache when it is there (the learner just
// downloaded it; GitHub Pages lets it be reused for 10 min), instead of downloading the 7 MB page a second time. The next open
// fetches it fresh anyway (pageWithTimeout). Art that is already saved is not downloaded again when the worker updates.
// Files repainted under the same name still need a CACHE bump.
function addMissing(c, list) {
  return Promise.all(list.map((u) => {
    const href = new URL(u, PAGE_URL).href;
    return c.match(href).then((hit) => hit || c.add(new Request(href, { cache: 'no-cache' }))).catch(() => {});   // never a stale HTTP-cache copy (2026-11-26)
  }));
}
// Required release artwork must be the exact new bytes, not a CDN's stale 200.
const REQUIRED_RELEASE_ART = [
  {
    "path": "art/story-scenes-es/stage-A1-1.webp",
    "size": 22308,
    "sha256": "a7a9bcbd6c39c68161c6e9db8e320cbb0dab52e50ecd64dfc5da900cf98c734e"
  },
  {
    "path": "art/story-scenes-es/stage-A1-2.webp",
    "size": 29924,
    "sha256": "61f3a91295a8cbbbe53662ee00c9010b7df44943769238532cfe5398528e1222"
  },
  {
    "path": "art/story-scenes-es/stage-A2-1.webp",
    "size": 34212,
    "sha256": "f87ee347af144071aed15ac383f474e8671653c13340f9daece89cf8fff03cfb"
  },
  {
    "path": "art/story-scenes-es/stage-A2-2.webp",
    "size": 26078,
    "sha256": "ae10a6eea5780c854b288334e58d912866150cf38df325f247780eb228eb7447"
  },
  {
    "path": "art/story-scenes-es/stage-B1-1.webp",
    "size": 35052,
    "sha256": "8c8887caab14a86a85c58b7c7972c67491a3f43ebbb092be37f1af4571cae111"
  },
  {
    "path": "art/story-scenes-es/stage-B1-2.webp",
    "size": 20754,
    "sha256": "236e70a2557697c071b60bbce76d2935c69e2bf655da029ade6dcfc936c03aba"
  },
  {
    "path": "art/story-scenes-es/stage-B2-1.webp",
    "size": 21522,
    "sha256": "c597b079116dd57cac5d7932917ecff633175fb10b78901471821145fa2e7ebd"
  },
  {
    "path": "art/story-scenes-es/stage-B2-2.webp",
    "size": 21692,
    "sha256": "307ebd92b96d06f557817ee147048084f4348ef8ce0c8f378e4d6dee3ba3f31a"
  },
  {
    "path": "art/story-scenes-es/stage-C1-1.webp",
    "size": 25476,
    "sha256": "a4863a4084705d9041608e921ecdcf59b8257a3ef84add383a75b57d4c62fee8"
  },
  {
    "path": "art/story-scenes-es/stage-C1-2.webp",
    "size": 21774,
    "sha256": "deb40eeac53c5060a8e33056428b183011f756e68a4509c62eca994d8d05b305"
  },
  {
    "path": "art/roadmap-v2/cafe.webp",
    "size": 47380,
    "sha256": "81d9156a4170e8ab79688912d3a8726ff9f109bf01432a6a06f65d309f3d8ce3"
  },
  {
    "path": "art/roadmap-v2/coast.webp",
    "size": 11862,
    "sha256": "a54491df1b02411a94f75191147cd557c21e63a3648423dfe168f51cd97c23b1"
  },
  {
    "path": "art/roadmap-v2/fe-point.webp",
    "size": 7166,
    "sha256": "2e1ce6d148e89fe1853e00086257f328fad3c4909b8ac5e1095a95f16bf9e858"
  },
  {
    "path": "art/roadmap-v2/tram.webp",
    "size": 37632,
    "sha256": "e21da6d1f8751f9171abc97b92b6ea31fc043e3dd725274ed005c9bb4c08856e"
  },
  {
    "path": "art/fe/coach-study-v2.webp",
    "size": 21034,
    "sha256": "981c57d7468933d4826972e55a0f63ec6e3575e19ef8f4e5e17a54586428e84e"
  },
  {
    "path": "art/scenario-v1/sam-cafe.webp",
    "size": 60332,
    "sha256": "cefa4240b43bd31f3b04b80b73e9672f4e74f42aeb621925dc91764d7f56c2ab"
  },
  {
    "path": "art/fe/coach-poses/confident.webp",
    "size": 12118,
    "sha256": "6ec905f157b29e8aae83a95414be05ee7324f69251a7ef6ccf64c144d5f18b1f"
  },
  {
    "path": "art/fe/coach-poses/empathy.webp",
    "size": 10272,
    "sha256": "44955940ced4c10be868576aaeb5161182e1f8ef24d0fc0a8216ef8a95fadd53"
  },
  {
    "path": "art/fe/coach-poses/patient.webp",
    "size": 11652,
    "sha256": "84d6da55710fa2bc365420166e30f9f6bad1fffdda97e5f72c8081fce3365383"
  },
  {
    "path": "art/fe/coach-poses/puzzled.webp",
    "size": 12856,
    "sha256": "d30d6a601350e403fa0c6890b2377209ef470b0a7281d8cbb67c90fe5d2283c9"
  },
  {
    "path": "art/fe/coach-poses/thumbs-up.webp",
    "size": 12668,
    "sha256": "e3ff5d754b54f1848f9456973eb924b8dc49ecaadf399b7201e7296222b19256"
  },
  {
    "path": "art/fe/coach-poses/writing.webp",
    "size": 12360,
    "sha256": "a5bea2be6d3d14dc9ecac60efd83e7ec3ee66783fd8401d6dbded6f779aef5f6"
  },
  {
    "path": "art/fe/teaching/fe-language-studio.webp",
    "size": 67996,
    "sha256": "805d32e3fea61fa6f1b9d3436a39a0b31bdfb8de46bc40c33695ceabed696725"
  }
];
const EXPECTED_TITLE = '<title>FEschool</title>';
const REQUIRED_SHELL_SIZE = 9759024;
const REQUIRED_SHELL_SHA256 = '5f5b7a71ab3d446d644cd718d2802d45ab99d3ec3acace846d1e30c9b5b2045c';
const REQUIRED_MARKER = '<meta name="fe-app-release" content="' + CACHE + '">';
function isCanonicalPage(value) {
  try {
    const u = new URL(value), page = new URL(PAGE_URL);
    return u.origin === page.origin && u.pathname === page.pathname &&
      page.pathname.endsWith('/farin-spanish-app.html');
  } catch (_) { return false; }
}
async function validReleaseShell(response, expectedURL) {
  if (!response || response.status !== 200 || response.redirected ||
      response.url !== expectedURL || !isCanonicalPage(expectedURL) ||
      !/^text\/html(?:\s*;|$)/i.test(response.headers.get('Content-Type') || '') || !response.body) return false;
  const reader = response.clone().body.getReader(), decoder = new TextDecoder();
  let prefix = '';
  try {
    while (prefix.length < 1024) {
      const {done,value} = await reader.read();
      if (done) break;
      prefix += decoder.decode(value.subarray(0,1024), {stream:true});
      if (prefix.includes('</title>')) break;
    }
  } catch (_) { return false; }
  finally { reader.cancel().catch(() => {}); }
  if (!(prefix.slice(0,1024).includes(EXPECTED_TITLE) && prefix.slice(0,1024).includes(REQUIRED_MARKER))) return false;
  // Staged release pin: a stale shell carrying the same marker must not replace
  // the exact verified revision. No additional network request is made.
  try {
    const bytes = await response.clone().arrayBuffer();
    if (bytes.byteLength !== REQUIRED_SHELL_SIZE) return false;
    const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))]
      .map(b => b.toString(16).padStart(2,'0')).join('');
    return digest === REQUIRED_SHELL_SHA256;
  } catch (_) { return false; }
}
async function fetchVerifiedArt(asset) {
  const url = new URL(asset.path,PAGE_URL).href;
  const response = await fetch(new Request(url,{cache:'no-store'}));
  if (response.status !== 200 || response.redirected || response.url !== url ||
      !/^image\/webp(?:\s*;|$)/i.test(response.headers.get('Content-Type') || ''))
    throw new Error('Required release art unavailable: ' + asset.path);
  const bytes = await response.clone().arrayBuffer();
  const digest = [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))]
    .map(b => b.toString(16).padStart(2,'0')).join('');
  if (bytes.byteLength !== asset.size || digest !== asset.sha256)
    throw new Error('Required release art mismatch: ' + asset.path);
  return response;
}
async function saveRequiredArt(cache) {
  // Sequential bounded work; never trust an existing partial cache entry.
  for (const asset of REQUIRED_RELEASE_ART)
    await cache.put(new URL(asset.path,PAGE_URL).href,await fetchVerifiedArt(asset));
}
function requiredReleaseAsset(url) {
  return REQUIRED_RELEASE_ART.find(asset => {
    const expected = new URL(asset.path,PAGE_URL);
    return expected.origin === url.origin && expected.pathname === url.pathname;
  });
}
async function requiredArtCacheFirst(asset) {
  // Current verified cache only, including a version-query URL. A late write
  // by an old worker cannot shadow required artwork for this release.
  const cache = await caches.open(CACHE), url = new URL(asset.path,PAGE_URL).href;
  const hit = await cache.match(url);
  if (hit) return hit;
  try {
    const response = await fetchVerifiedArt(asset);
    await cache.put(url,response.clone());
    return response;
  } catch (_) { return Response.error(); }
}
const OPTIONAL_VISUAL_ART = [
  {
    "path": "art/brand-clay-v1/fe-bus-splash-town-v3.webp",
    "size": 76346,
    "sha256": "0f3b4f86a6758bbcc201201737772856ca1e40ea3f9826d6a23d190114c67ce9",
    "mime": "image/webp"
  },
  {
    "path": "art/fe/teaching/fe-clay-teacher-portrait.webp",
    "size": 93262,
    "sha256": "8e7e51a6dd59fc9894fe28e190b2a530c8fd7cc27b32c022eb973bd099c23db0",
    "mime": "image/webp"
  },
  {
    "path": "icon-clay-2027-180.png",
    "size": 28415,
    "sha256": "400917703ea798b032f77b39e43ae0d757073a3ee18fb37767fb81ef64301403",
    "mime": "image/png"
  },
  {
    "path": "icon-clay-2027-192.png",
    "size": 31895,
    "sha256": "ecda7813c55dadeff2dd36ea3af99a208ec559d94b279c4b6ca15a8ad85435da",
    "mime": "image/png"
  },
  {
    "path": "icon-clay-2027-512.png",
    "size": 224721,
    "sha256": "2eebc47f8a97e04691b54989587df6d117865658d41233297e57385998f6cf47",
    "mime": "image/png"
  },
  {
    "path": "icon-clay-2027-maskable-512.png",
    "size": 174099,
    "sha256": "99b6e27d6116b5d6db66a66f2df99a9723434417240e1980d6e755148a689268",
    "mime": "image/png"
  },
  {
    "path": "art/brand-clay-v1/fe-unit-knit-fill-v1.svg",
    "size": 921,
    "sha256": "ba14eda5d01825e46f1951d4b845d442545ed7900865eb71d3a6840155c975ae",
    "mime": "image/svg+xml"
  },
  {
    "path": "art/brand-clay-v1/fe-unit-knit-track-v1.svg",
    "size": 921,
    "sha256": "ae5ee262f4227a7c17c56590f38c79d76caeba7de85ddd94e4a5164979be9a2e",
    "mime": "image/svg+xml"
  },
  {
    "path": "art/brand-clay-v1/fe-unit-road-icons-v2.webp",
    "size": 189516,
    "sha256": "1876c980de005929f19a7dc0771a3e53910025a9ddac804d3271643c2f2dcaac",
    "mime": "image/webp"
  },
  {
    "path": "art/brand-clay-v1/fe-unit-star-v1.svg",
    "size": 1601,
    "sha256": "40328a6450f4a68b8bbf2ff9fdec01f817ea173071fe921e64ea1a9a4c44ad0a",
    "mime": "image/svg+xml"
  }
];

async function validOptionalVisual(response,url,signal) {
  const asset=OPTIONAL_VISUAL_ART.find(a=>new URL(a.path,PAGE_URL).href===url);
  if(!asset)return true;
  if(signal.aborted||response.status!==200||response.redirected||response.url!==url||
    (response.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase()!==asset.mime)return false;
  try {
    const bytes=await response.clone().arrayBuffer();
    if(signal.aborted||bytes.byteLength!==asset.size)return false;
    const digest=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
    return !signal.aborted&&digest===asset.sha256;
  }catch(_){return false;}
}
// Optional files must not indefinitely delay a fully verified main shell.
async function warmOptionalReleaseAssets(cache, groups) {
  const urls = [...new Set(groups.flat().map(path=>new URL(path,PAGE_URL).href))];
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(), 10000);
  let index = 0;
  try {
    await Promise.all(Array.from({length:6},async()=>{
      while (!controller.signal.aborted && index < urls.length) {
        const url=urls[index++];
        try {
          if(await cache.match(url)) continue;
          if(controller.signal.aborted) return;
          const response = await fetch(new Request(url,{cache:'no-cache',signal:controller.signal}));
          if(response.ok && !controller.signal.aborted && await validOptionalVisual(response,url,controller.signal)) await cache.put(url,response);
        } catch (_) {}
      }
    }));
  } finally { clearTimeout(timer); }
}
self.addEventListener('install',(e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(new Request(PAGE_URL,{cache:'no-store'}));
      if (!await validReleaseShell(response,PAGE_URL)) {
        if(response.body) response.body.cancel().catch(() => {});
        throw new Error('Unexpected app release shell');
      }
      // Save shell only after required art succeeds; prior caches stay untouched.
      await saveRequiredArt(cache);
      await cache.put(PAGE_URL,response);
      await warmOptionalReleaseAssets(cache,[VENDOR_PRECACHE,ART_PRECACHE,APP_ART_PRECACHE,PATH_PRECACHE]);
      await self.skipWaiting();
    } catch (err) {
      await caches.delete(CACHE);
      throw err;
    }
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    // Only this app's older caches (and unknown leftovers): the English and Spanish apps share the
    // farinrasuli.github.io origin, so deleting every other name wiped the other app's saved page, art
    // and clips whenever one of them updated (found 2026-10-14, AlgNvFej).
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE && k.indexOf(CACHE_PREFIX) === 0 && /^farin-(english|spanish)-v\d+$/.test(k)).map((k) => caches.delete(k))
    )).then(() => self.clients.claim()).then(() => tellPageUpdated().catch(() => {}))
  );
});

// Keep complete recordings in Cache Storage. Media players can probe the first
// two bytes and request the rest separately, including on an offline replay.
async function audioCacheFirst(req) {
  const range = req.headers.get('Range');
  const parts = range && /^bytes=(\d*)-(\d*)$/i.exec(range.trim());
  if (range && (!parts || (!parts[1] && !parts[2]) || req.headers.has('If-Range'))) return fetch(req);
  let res = await caches.match(req.url).catch(() => null);
  if (!res) {
    res = await fetch(req.url);
    if (res.status !== 200) return res;
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(req.url, copy)).catch(() => {});
  }
  if (!parts || res.status !== 200) return res;
  const blob = await res.blob(), size = blob.size;
  const first = parts[1] ? Number(parts[1]) : Math.max(0, size - Number(parts[2]));
  const last = parts[1] && parts[2] ? Math.min(size - 1, Number(parts[2])) : size - 1;
  if (first > last) return new Response(null, {status:416, headers:{'Content-Range':'bytes */' + size}});
  return new Response(blob.slice(first, last + 1), {status:206, headers:{
    'Accept-Ranges':'bytes',
    'Content-Type':res.headers.get('Content-Type') || 'audio/mpeg',
    'Content-Length':String(last - first + 1),
    'Content-Range':'bytes ' + first + '-' + last + '/' + size
  }});
}
function networkFirst(req) {
  return fetch(req).then((res) => {
    if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res && res.ok ? res : caches.match(req).then(hit => hit || res);
  }).catch(() => caches.match(req));
}

const cacheable = (res) => res && (res.ok || res.type === 'opaque');

function cacheFirst(req) {
  // the fill revalidates with the server (cache:'no-cache'): right after a release the browser's HTTP cache can still hold the old
  // picture for ~10 min, and a copy taken from it stayed in this cache until the next bump (2026-11-26, the old posters)
  return caches.match(req).then((hit) => hit || fetch(req, { cache: 'no-cache' }).then((res) => {
    if (cacheable(res)) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
    return res;
  }));
}

function staleWhileRevalidate(e) {
  const net = fetch(e.request).then((res) => {
    if (cacheable(res)) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  return caches.match(e.request).then((hit) => hit || net);
}

// A slow open was answered with the saved copy and the fresh page that landed afterwards is different: tell this app's open
// windows, so the page reloads the next time the learner comes back to it on Home (2026-11-11, farin-app). Same text = no message.
function tellPageUpdated() {
  return self.clients.matchAll({ type: 'window' }).then((list) => list.forEach((cl) => {
    if (cl.url.split(/[?#]/)[0] === PAGE_URL) cl.postMessage({ type: 'farin-page-updated', release: CACHE });
  }));
}

// Read only our active version's shell. A stale HTTP 200 must not poison it.
const savedReleasePage = () => caches.open(CACHE).then(c => c.match(PAGE_URL));
function pageStreamAndSave(e) {
  const net = fetch(e.request,{cache:'no-store'}).then(async res => {
    if (!await validReleaseShell(res,e.request.url)) return Response.error();
    try { await (await caches.open(CACHE)).put(PAGE_URL,res.clone()); } catch (_) {}
    return res;
  }).catch(() => Response.error());
  e.waitUntil(net.catch(() => {}));
  return net;
}
function pageOpen(e) {
  return savedReleasePage().then(hit => hit ? pageWithTimeout(e) : pageStreamAndSave(e), () => pageStreamAndSave(e));
}
function pageWithTimeout(e) {
  let servedSaved = false;
  const net = fetch(e.request,{cache:'no-store'}).then(async res => {
    if (!res.ok) {
      if (res.status === 429 || res.status >= 500) return savedReleasePage().then(hit => hit || res, () => res);
      return res;
    }
    if (!await validReleaseShell(res,e.request.url)) return savedReleasePage().then(hit => hit || Response.error());
    const copy = res.clone(), c = await caches.open(CACHE);
    const old = await c.match(PAGE_URL);
    await c.put(PAGE_URL,copy.clone());
    if (servedSaved && old) await Promise.all([old.text(),copy.text()]).then(([a,b]) => a !== b ? tellPageUpdated() : null).catch(() => {});
    return res;
  });
  e.waitUntil(net.catch(() => {}));
  return new Promise(resolve => {
    let done = false;
    const finish = res => {if (!done && res) {done=true;resolve(res);return true;}return false;};
    const timer = setTimeout(() => savedReleasePage().then(hit => {if(finish(hit))servedSaved=true;}),PAGE_TIMEOUT_MS);
    net.then(res => {clearTimeout(timer);finish(res);})
      .catch(() => {clearTimeout(timer);savedReleasePage().then(hit => finish(hit || Response.error()));});
  });
}


/* Optional goal stories: exact static assets, lazy and app-isolated.
   No install prefetch, native progress, or private identifiers. */
const OPTIONAL_CACHE = 'fe-optional-es-content-v1';
const OPTIONAL_MAX_BYTES = 10*1024*1024, OPTIONAL_MAX_ENTRIES=100;
const OPTIONAL_ASSETS = [{"path":"optional-content/5219885248632684372c964e5a3627a34d9d2c98eafa2378f6957049bbc0c157.json","sha256":"5219885248632684372c964e5a3627a34d9d2c98eafa2378f6957049bbc0c157","size":81115,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-clocks.webp","sha256":"4377fa58601b546975d1a1efe1302a1fdc2b66247e0c55ca99740782096e80e1","size":93038,"mime":"image/webp"},{"path":"optional-content/ded4b63e19cd64680777da8dc9997151303445d8ce132272612c5fa0f98eaa6f.json","sha256":"ded4b63e19cd64680777da8dc9997151303445d8ce132272612c5fa0f98eaa6f","size":65617,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-nos-vemos-manana.webp","sha256":"f60c5bafab78c31366ec9681ae422160a31aae67db383883ba0fbcc51aeb446b","size":114808,"mime":"image/webp"},{"path":"optional-content/3dd06749434b83e5905afd84f1df8539dd41c744415a3e340d12e2c837133fb4.json","sha256":"3dd06749434b83e5905afd84f1df8539dd41c744415a3e340d12e2c837133fb4","size":76467,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-2-cafe-break.webp","sha256":"1a0aec8e0551d6fce7f83671776e652ea5373c6687e420a24063d61ab8267ca0","size":140694,"mime":"image/webp"},{"path":"optional-content/a487b96a7d9191900937fbed35725399f7afc93940acc312c4637884f473efe2.json","sha256":"a487b96a7d9191900937fbed35725399f7afc93940acc312c4637884f473efe2","size":91003,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-1-bus-stop.webp","sha256":"43439a9946c99927c28e8b42b009351897a7e6a56490e002eb94e0f2266d0c3f","size":146340,"mime":"image/webp"},{"path":"optional-content/a104f726fc4ad6bf51edf4930a87e5845fe02e27100356ea3cfba55b53d43d3d.json","sha256":"a104f726fc4ad6bf51edf4930a87e5845fe02e27100356ea3cfba55b53d43d3d","size":113838,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-2-mobile-ticket.webp","sha256":"4ff29bf29585f7cc8c10996cecd3eb5580376d4a667ee4a15dd8de25a12c4430","size":121460,"mime":"image/webp"},{"path":"optional-content/c7db0825b7f01ba038cb83683b87b46e0530e3bba54d49bcf9a119faee49d307.json","sha256":"c7db0825b7f01ba038cb83683b87b46e0530e3bba54d49bcf9a119faee49d307","size":30511,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-2-plan-de-estudio.webp","sha256":"315999b0d7ef7164fbc9e109e5fed490698235154e6a3e9fde3cdb3d0b4b09c0","size":143746,"mime":"image/webp"},{"path":"optional-content/4039ceca8186f9f7c2ddafc17c90e3b8f5edc7c58e5d45f8019dd611db66a249.json","sha256":"4039ceca8186f9f7c2ddafc17c90e3b8f5edc7c58e5d45f8019dd611db66a249","size":30023,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-2-una-casa-nueva.webp","sha256":"e0395d98abe01da3cb7e28d0b0c1e76533d649612335ed51b9184239153bdb93","size":150002,"mime":"image/webp"},{"path":"optional-content/3a03074bbe455e97bcc5b956b31d8eb6a24a919d71c3bde55ec0150e9423f583.json","sha256":"3a03074bbe455e97bcc5b956b31d8eb6a24a919d71c3bde55ec0150e9423f583","size":27911,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-first-work-greeting.webp","sha256":"39d4187073fd5c38efaaf7f1328391d6669504741ec31e0cfad518e23da47e91","size":87220,"mime":"image/webp"},{"path":"optional-content/f38dc32420d881a092850c18d3244d2e179a8272e97a78091cf27bf022960360.json","sha256":"f38dc32420d881a092850c18d3244d2e179a8272e97a78091cf27bf022960360","size":31683,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-travel-greetings.webp","sha256":"613697be6597784dc3779ba61178515e99705b376dcaf70d7737b65d1ca209f0","size":109434,"mime":"image/webp"},{"path":"optional-content/9afbadbd9761885a22861ac61d201bce69f0b171229ceb3d53e4c71868e412b8.json","sha256":"9afbadbd9761885a22861ac61d201bce69f0b171229ceb3d53e4c71868e412b8","size":30133,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-family-introduction.webp","sha256":"d94732a1a8f7659ea5c7793ca2b8e6e489014d730146c6891dc0d47d69883c41","size":64454,"mime":"image/webp"},{"path":"optional-content/b8d2b87f676c4346fa00b601480fbcb9681c1ba0d32caa5b3543a3e01dd64057.json","sha256":"b8d2b87f676c4346fa00b601480fbcb9681c1ba0d32caa5b3543a3e01dd64057","size":28029,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-2-work-week.webp","sha256":"5b9d946dde9e3202df7f7a03a806f28425d94396675e7727b43d5e4e9d68ec7f","size":106252,"mime":"image/webp"},{"path":"optional-content/e37b2eaec7dcdfe753f8279f40441b749e3e790adca8c7d2369ad26d259a08ee.json","sha256":"e37b2eaec7dcdfe753f8279f40441b749e3e790adca8c7d2369ad26d259a08ee","size":32853,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-2-station-and-square.webp","sha256":"dba12603eceb1a5d5e24901bb17a478047c687cef863953bb775752de7ab3e78","size":168972,"mime":"image/webp"},{"path":"optional-content/c4c1b98fc67844dc9630454d42792a56d4d6940eec63d98bf6bc9edc65076613.json","sha256":"c4c1b98fc67844dc9630454d42792a56d4d6940eec63d98bf6bc9edc65076613","size":33029,"mime":"application/json"},{"path":"optional-content/3f904d280f18dac5b5257b411c404360f03fe2ebbd8c73124c955bd7838a4867.json","sha256":"3f904d280f18dac5b5257b411c404360f03fe2ebbd8c73124c955bd7838a4867","size":33867,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-1-antes-de-la-prueba.webp","sha256":"b12a23f37cfad2c84dbef759a1c926f59973b5ec71c5922b9f251f74ed19a64d","size":84830,"mime":"image/webp"},{"path":"optional-content/1acd67f7db080a77b5008c65a1546735ee983d4e9a5a4ac32e57e5caefea999f.json","sha256":"1acd67f7db080a77b5008c65a1546735ee983d4e9a5a4ac32e57e5caefea999f","size":33721,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-1-familia-en-el-barrio.webp","sha256":"7e5976eb63d0bbdad739b0ae741a7bf0e00860753ea35b58d80d990d87a9394a","size":105088,"mime":"image/webp"},{"path":"optional-content/91799021685080ce8184b73777b7297aeff3afd4da5d9a637ab6a7bf88bd2775.json","sha256":"91799021685080ce8184b73777b7297aeff3afd4da5d9a637ab6a7bf88bd2775","size":31471,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-2-prepara-ordenador.webp","sha256":"061120c512b467656aa4d8c0c39f3f82187654dbfaf7bafecc660fa6a0bb4623","size":103910,"mime":"image/webp"},{"path":"optional-content/2e78c2aed5dca4f1aeefa4454a073c3345591d5b80bf3765993a1e56617351dd.json","sha256":"2e78c2aed5dca4f1aeefa4454a073c3345591d5b80bf3765993a1e56617351dd","size":31466,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-2-prueba-digital.webp","sha256":"f2cb8b4bba29bd31dfc062a0c1f7362479c018d91899cd5ad3d67e6518f14a1c","size":112096,"mime":"image/webp"},{"path":"optional-content/bf565a7fdf38eec08abd6ea01f23017e73655600ae389ed0952861cf368e0243.json","sha256":"bf565a7fdf38eec08abd6ea01f23017e73655600ae389ed0952861cf368e0243","size":31511,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A2-2-ropa-en-el-barrio.webp","sha256":"83fc3ded2b9ac5235dbdcb5d1c7d259e62c002813b9c8ea8e0db3313615db5a5","size":126700,"mime":"image/webp"},{"path":"optional-content/f40aaf94dd5f4fb7c4270ec2bbc9b3073f0330cd4908a07943bb8a2e67b17b82.json","sha256":"f40aaf94dd5f4fb7c4270ec2bbc9b3073f0330cd4908a07943bb8a2e67b17b82","size":32737,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-1-examen-y-beca.webp","sha256":"5456e4fe80d284b879468fc812b4fa2ae7bd2b4165d014ba11a7c755a510ecad","size":120530,"mime":"image/webp"},{"path":"optional-content/a67885ee49ffd1c84c82d1fc06aafa3054af93efba12be0acd16834c0e0f5d48.json","sha256":"a67885ee49ffd1c84c82d1fc06aafa3054af93efba12be0acd16834c0e0f5d48","size":33754,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-1-piso-amueblado.webp","sha256":"6e05e72b5d0ec49dadac796dd49866fa00a3da38125d5763a7affd8e2da304e1","size":139212,"mime":"image/webp"},{"path":"optional-content/a25e5abbaf6699433fe481e39f146d3fa8a923b32bfbb18085d98585d5427aef.json","sha256":"a25e5abbaf6699433fe481e39f146d3fa8a923b32bfbb18085d98585d5427aef","size":33478,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-1-prepara-la-reunion.webp","sha256":"126a425c7814f08ba1ff6c970fa5fe4ff15bd961738b07da2843d4de3d22a66c","size":106208,"mime":"image/webp"},{"path":"optional-content/eb6b7f80a6c20deeb78b81292e6e9ba7f4f7f9cf8145b584c9dcf5927fbec920.json","sha256":"eb6b7f80a6c20deeb78b81292e6e9ba7f4f7f9cf8145b584c9dcf5927fbec920","size":33038,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-1-cambio-en-la-estacion.webp","sha256":"31883c977325867991bbef97c45ebb1c208333b07561327b9df956c3f9770248","size":117372,"mime":"image/webp"},{"path":"optional-content/1ed64e06491f5af8e183eee997fea0a0dd90faf6fb4491e9f0b310500eba36f7.json","sha256":"1ed64e06491f5af8e183eee997fea0a0dd90faf6fb4491e9f0b310500eba36f7","size":34780,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-2-debate-ambiental.webp","sha256":"d833e76df9ae5b78570eb1f0a556f6417be8040e02b9861ebd588e4efdcdfbb5","size":134486,"mime":"image/webp"},{"path":"optional-content/47368e10c85806f0aae894bca0665d1852b0fc0f0e60befdfac762799a26dfb3.json","sha256":"47368e10c85806f0aae894bca0665d1852b0fc0f0e60befdfac762799a26dfb3","size":34904,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-2-documentos-del-piso.webp","sha256":"67cb5212a7a0da75b9f89b8c3a8343703097ca76d42e375e4892763f0879446a","size":109388,"mime":"image/webp"},{"path":"optional-content/6dac7a307612c057b974af2efab5fc055bc49f2315e3b8b83b1bf84296d78610.json","sha256":"6dac7a307612c057b974af2efab5fc055bc49f2315e3b8b83b1bf84296d78610","size":33855,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-2-proceso-de-seleccion.webp","sha256":"f0804ed3c6012cdb8581d874d6dd8c76c6606b3468bc43f67442d1cadde2d4b4","size":105756,"mime":"image/webp"},{"path":"optional-content/abeabc6d190c5a4e429bb8edb55f7cb63cd7789a4854b34ce1ddc786475a6aa3.json","sha256":"abeabc6d190c5a4e429bb8edb55f7cb63cd7789a4854b34ce1ddc786475a6aa3","size":33871,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-2-viaje-sostenible.webp","sha256":"d5d8d0854f8a2ad5153d67964cac445f2b5118b3d1f03cafa10a32efdbe974a2","size":170864,"mime":"image/webp"},{"path":"optional-content/0716cbb130f607a474d01a11e7fe4b8b5f78f9aaa396b257c97157ca3bc1b8a1.json","sha256":"0716cbb130f607a474d01a11e7fe4b8b5f78f9aaa396b257c97157ca3bc1b8a1","size":35143,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-1-ensayo-del-debate.webp","sha256":"2997e9320e738ba607bea53db7c99f4d75fd8e30dbe06ed8ce1c1b1e6025bae1","size":120972,"mime":"image/webp"},{"path":"optional-content/e75d0cf60b8c399fad922ccb2eee874f7c8c959b102da73b22af77cbbfee5475.json","sha256":"e75d0cf60b8c399fad922ccb2eee874f7c8c959b102da73b22af77cbbfee5475","size":33526,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-1-leyendo-un-caso.webp","sha256":"0d0dd077172c68927a2aa6dab4b50247014087d8eeabd8bc5b24fa580ba12f1e","size":90488,"mime":"image/webp"},{"path":"optional-content/86deac821dc99f25450d3996cb199fd811342dcad51a0fd6b63ff54b05531a0d.json","sha256":"86deac821dc99f25450d3996cb199fd811342dcad51a0fd6b63ff54b05531a0d","size":35308,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-1-plan-de-inversion.webp","sha256":"ac2670201e48fe56eb9d9d2ae9ee6dba42d0248b644f34e787eb05933b613d9f","size":97644,"mime":"image/webp"},{"path":"optional-content/9687f0a56e45444910bf6c9065d897614c5cc87dbb30a2f05e693a910cef5f89.json","sha256":"9687f0a56e45444910bf6c9065d897614c5cc87dbb30a2f05e693a910cef5f89","size":35687,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-2-historia-del-museo.webp","sha256":"5d8d244651cd61e7f13b251a55160501696d5df3fcc521ecddaa29cc22bc9a55","size":97894,"mime":"image/webp"},{"path":"optional-content/b31697dec9c0ec8aa67abd5fccf9ae5ebc4ac151bfbeb32cd5c095fa7e4ade7a.json","sha256":"b31697dec9c0ec8aa67abd5fccf9ae5ebc4ac151bfbeb32cd5c095fa7e4ade7a","size":36783,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-2-plan-de-lectura-juridica.webp","sha256":"452f1c516f074a05b88b6f45516b283f5caf69ac26fc07d6073f3169838ccb73","size":89936,"mime":"image/webp"},{"path":"optional-content/48cfd8b3471071a1f35de4f0f404f4cddc3dd90f430b6584b09950fbcfad2bcc.json","sha256":"48cfd8b3471071a1f35de4f0f404f4cddc3dd90f430b6584b09950fbcfad2bcc","size":34152,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-2-sendero-de-la-costa.webp","sha256":"bfd8663f2f22edd031000effd94ec7c7ea418a3f539d4a4390dfb31a9b5277b6","size":173624,"mime":"image/webp"},{"path":"optional-content/a313d6a6a2ee9d7bed03943ad2657ee1cbb51a3f0e7b34a65594f7094c9e2a18.json","sha256":"a313d6a6a2ee9d7bed03943ad2657ee1cbb51a3f0e7b34a65594f7094c9e2a18","size":42820,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-1-salir-del-punto-muerto.webp","sha256":"b542a51f086836199860603bc834b92b9530f27c0e1778588f7fb6b99065e614","size":89440,"mime":"image/webp"},{"path":"optional-content/e22d0d8f1f813037f859e2829c4c5833350314466f7faf1b248213cda7072f57.json","sha256":"e22d0d8f1f813037f859e2829c4c5833350314466f7faf1b248213cda7072f57","size":41936,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-1-una-manana-en-el-museo.webp","sha256":"41e973dab088a13be4e0b2a255d759e59c61ee40b483becba0bea9a6ce907476","size":98660,"mime":"image/webp"},{"path":"optional-content/73ff0b731d47ed4c2b4ac5462175891dc1f7f736c05746ca1fb86770ca5236b1.json","sha256":"73ff0b731d47ed4c2b4ac5462175891dc1f7f736c05746ca1fb86770ca5236b1","size":41194,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-1-club-de-lectura.webp","sha256":"00a4961c1de847c1145ea6c0260dd609e1b1e87d4a721410439d7b7416c8dc28","size":114664,"mime":"image/webp"},{"path":"optional-content/ed78dcb564082bcc21ce4bb1747e10831487091df82126337dbe521529612b36.json","sha256":"ed78dcb564082bcc21ce4bb1747e10831487091df82126337dbe521529612b36","size":44110,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-1-revisar-la-investigacion.webp","sha256":"387c02e89a4d11b577e0d650fbeaff3f06cea56f7068b18c163163087589353c","size":119114,"mime":"image/webp"},{"path":"optional-content/caac6b11e5ce366b6a6707c5c7f7abd7116885b998c6873d33a5d7329addbc14.json","sha256":"caac6b11e5ce366b6a6707c5c7f7abd7116885b998c6873d33a5d7329addbc14","size":45075,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-2-dialogo-sobre-arte-contemporaneo.webp","sha256":"54ef710e0ed607f38993f165598e83db50eac86b706fb5196c29b5078e69e1b6","size":148632,"mime":"image/webp"},{"path":"optional-content/23c292a66052115d06cfdadcb23f14b15c4c7cd829724c2aa5e9ea903b710352.json","sha256":"23c292a66052115d06cfdadcb23f14b15c4c7cd829724c2aa5e9ea903b710352","size":43443,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-2-comprobar-antes-de-compartir.webp","sha256":"6afe0846a88e6dc15d2b4d02d2887c0dcb794fe9e6f1ce8e1a0a799dec825ecd","size":117924,"mime":"image/webp"},{"path":"optional-content/1b5e2c51f27f83ac982e6107cc7ab41cb38db7c4d19fb83e6e8f68327bfbaa3c.json","sha256":"1b5e2c51f27f83ac982e6107cc7ab41cb38db7c4d19fb83e6e8f68327bfbaa3c","size":43764,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-2-revisar-la-tesis.webp","sha256":"78c717f6c55a42ca458603a778f312d7e6ffdaf45e04683d0d5f00b0f96e0de1","size":129784,"mime":"image/webp"},{"path":"optional-content/034b57505dd9fa08d2d6a4febbf935effc6e0b0428ff3a387070d0ef21296823.json","sha256":"034b57505dd9fa08d2d6a4febbf935effc6e0b0428ff3a387070d0ef21296823","size":45164,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-2-identidad-y-diversidad.webp","sha256":"1b2f787841964a40debcc77ca72120fed548af2ca7cf2c575c5c15913956998a","size":154618,"mime":"image/webp"},{"path":"optional-content/075106afbe183cd65da9761dba468825855a862089f76daf0f77bc4152c74014.json","sha256":"075106afbe183cd65da9761dba468825855a862089f76daf0f77bc4152c74014","size":29471,"mime":"application/json"},{"path":"art/story-scenes-es/stage-A1-1-study-clock.webp","sha256":"f544db95e788df1f2a54bcca965f587ae72f2738056faec4e351b2f38bbb6fcf","size":95604,"mime":"image/webp"},{"path":"optional-content/c6e7e716d94ba9b6af82c9afb7dee510fae9fa23e20057db58c8b8aac995da64.json","sha256":"c6e7e716d94ba9b6af82c9afb7dee510fae9fa23e20057db58c8b8aac995da64","size":42665,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-1-waiting-for-decision.webp","sha256":"6a2285ac79d667c077cd6d269903874e591ee3d27cfadd4064ed3d41a0ccab96","size":77750,"mime":"image/webp"},{"path":"optional-content/3debf401be4962919307b248c45114c051c393a8e3873074d730637dd8e30e7e.json","sha256":"3debf401be4962919307b248c45114c051c393a8e3873074d730637dd8e30e7e","size":40680,"mime":"application/json"},{"path":"art/story-scenes-es/stage-C1-2-final-email.webp","sha256":"5c009bc786b2a2e409fd6e0de4ac136fab3fa5cba28cd6b3327b90230faaf3ce","size":67340,"mime":"image/webp"},{"path":"optional-content/ccca8fabfb4653e8c582d4ac204c647d1907973e5ba4093b7bb046ce39534caf.json","sha256":"ccca8fabfb4653e8c582d4ac204c647d1907973e5ba4093b7bb046ce39534caf","size":32697,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-2-by-monday.webp","sha256":"7fd882415e3c396cc6702742aa00333b1aa77dd30d064c9a4a3e087f22226d7d","size":49190,"mime":"image/webp"},{"path":"optional-content/430ee7422a251a5d82a04152194338ab7157ab865b0c6bf10fb8575929e28825.json","sha256":"430ee7422a251a5d82a04152194338ab7157ab865b0c6bf10fb8575929e28825","size":34840,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B2-1-still-waiting.webp","sha256":"ade9a9750e4d4c84b6a8c14d7296abb6fd566dc5cededff5200a516bf3801f4e","size":68700,"mime":"image/webp"},{"path":"optional-content/753b7dba8a83b99b3e02a2df1023f45132d3f9b8db119521291b98e0f7712695.json","sha256":"753b7dba8a83b99b3e02a2df1023f45132d3f9b8db119521291b98e0f7712695","size":30961,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-2-check-the-headline.webp","sha256":"dfd202cec80838e80544555f46793febdff273737d9322bc140f3aa07f764be7","size":59090,"mime":"image/webp"},{"path":"optional-content/267e31a667a53b7ba61ad921c052a39cc1ca30b5ab5e6914cd66303eddc660a9.json","sha256":"267e31a667a53b7ba61ad921c052a39cc1ca30b5ab5e6914cd66303eddc660a9","size":59143,"mime":"application/json"},{"path":"art/story-scenes-es/stage-B1-1-art-exhibition.webp","sha256":"8e40e320239074dd5d5dcbdb07863d4664d4b6adc3716a5c3f1dcdddfb331025","size":92606,"mime":"image/webp"},{"path":"optional-content/3313ca4d3f888c3e349b6143560f4c649843f50c1ea2063432bc15b3c437df21.json","sha256":"3313ca4d3f888c3e349b6143560f4c649843f50c1ea2063432bc15b3c437df21","size":25288,"mime":"application/json"},{"path":"optional-content/29d05ae925e5ba4075ee1ab6d3dfe76fdfbcc76a5ea69e01178932213fc2e5a0.json","sha256":"29d05ae925e5ba4075ee1ab6d3dfe76fdfbcc76a5ea69e01178932213fc2e5a0","size":26348,"mime":"application/json"},{"path":"optional-content/9d3c95c15c27fef42b36dc9e825ed9f12f1157be334d82b6f9c6a21f9d8df6c5.json","sha256":"9d3c95c15c27fef42b36dc9e825ed9f12f1157be334d82b6f9c6a21f9d8df6c5","size":24957,"mime":"application/json"},{"path":"optional-content/da62ea8e91613ae2c93cf16df6b7877e71536a5dcbbf0ed1adcb65ca5d1ca6b7.json","sha256":"da62ea8e91613ae2c93cf16df6b7877e71536a5dcbbf0ed1adcb65ca5d1ca6b7","size":26071,"mime":"application/json"},{"path":"optional-content/c4ebb0f734b278142811e8aa118250521cca93aef1b161bca9325c4aad3dd697.json","sha256":"c4ebb0f734b278142811e8aa118250521cca93aef1b161bca9325c4aad3dd697","size":26325,"mime":"application/json"},{"path":"optional-content/6039900e45ef8c0ca83b5cdf78d00cf4a68a514da7cf72fc512be1c1fd27e069.json","sha256":"6039900e45ef8c0ca83b5cdf78d00cf4a68a514da7cf72fc512be1c1fd27e069","size":29925,"mime":"application/json"},{"path":"optional-content/e0f08b181cc88fc8bd9d48831a42712cb8eab99e36c4b60d6fed24554fd04f20.json","sha256":"e0f08b181cc88fc8bd9d48831a42712cb8eab99e36c4b60d6fed24554fd04f20","size":30838,"mime":"application/json"},{"path":"optional-content/c33a041de36ae1de4e70dbddf5b63570f4114a80930cce4ad33209f4cdcdbb27.json","sha256":"c33a041de36ae1de4e70dbddf5b63570f4114a80930cce4ad33209f4cdcdbb27","size":29373,"mime":"application/json"},{"path":"optional-content/99435849435b21e05f5018eee370cf690616c57547a0de18d4883f6e03ecf8fb.json","sha256":"99435849435b21e05f5018eee370cf690616c57547a0de18d4883f6e03ecf8fb","size":30289,"mime":"application/json"},{"path":"optional-content/66ab0aef39340950c3642adc91dc739cc0b14fc51f34a9ff472a9b03b5c96ca9.json","sha256":"66ab0aef39340950c3642adc91dc739cc0b14fc51f34a9ff472a9b03b5c96ca9","size":30088,"mime":"application/json"},{"path":"optional-content/3d1e1d6163987990e4d29b056bf9af6fd28724063c041c0ae1d23cd5edd44ea4.json","sha256":"3d1e1d6163987990e4d29b056bf9af6fd28724063c041c0ae1d23cd5edd44ea4","size":27917,"mime":"application/json"},{"path":"optional-content/e93f93437f65b34c3ae57ae70419da4bbc08c7c65dc9b33b8f8f7f96327f79d3.json","sha256":"e93f93437f65b34c3ae57ae70419da4bbc08c7c65dc9b33b8f8f7f96327f79d3","size":28242,"mime":"application/json"},{"path":"optional-content/89b86b5b83391bed9a3c90beea3ac31a8ff0c40d23f0f99a5b21846ddee0fa8b.json","sha256":"89b86b5b83391bed9a3c90beea3ac31a8ff0c40d23f0f99a5b21846ddee0fa8b","size":27565,"mime":"application/json"},{"path":"optional-content/96c8c3bb908d88cdbe5b9f8ee3911b50607659ae564d6c48e8e3f870d8e19b00.json","sha256":"96c8c3bb908d88cdbe5b9f8ee3911b50607659ae564d6c48e8e3f870d8e19b00","size":28732,"mime":"application/json"},{"path":"optional-content/fd786f505332597cd97403abe59e27d0cd764afbf1ee531c5ee1649a09097633.json","sha256":"fd786f505332597cd97403abe59e27d0cd764afbf1ee531c5ee1649a09097633","size":27878,"mime":"application/json"},{"path":"optional-content/c2a8acf9633d6ba8c00b18ae80f47809306fd46c08d552f1131a42ca6edc1ef6.json","sha256":"c2a8acf9633d6ba8c00b18ae80f47809306fd46c08d552f1131a42ca6edc1ef6","size":29171,"mime":"application/json"},{"path":"optional-content/1cbe056c3b4ff3b114b5ab4e621e63d0ff5a5128265a4c70e242f5fdaa22c42d.json","sha256":"1cbe056c3b4ff3b114b5ab4e621e63d0ff5a5128265a4c70e242f5fdaa22c42d","size":30136,"mime":"application/json"},{"path":"optional-content/a3c334ba241a6d9e88ac84421177ec253ad035a606ac8116e490e739c19044e4.json","sha256":"a3c334ba241a6d9e88ac84421177ec253ad035a606ac8116e490e739c19044e4","size":29505,"mime":"application/json"},{"path":"optional-content/a04e35962e1bbfed4355e775fea5b950de3dfe26ae5ab62d864ec0b95443bf37.json","sha256":"a04e35962e1bbfed4355e775fea5b950de3dfe26ae5ab62d864ec0b95443bf37","size":30482,"mime":"application/json"},{"path":"optional-content/974059f7b4812895d7fe14c1443e3204ec9dfd7c35e1c3721989782f17408923.json","sha256":"974059f7b4812895d7fe14c1443e3204ec9dfd7c35e1c3721989782f17408923","size":30070,"mime":"application/json"},{"path":"optional-content/cfa077ca9a459315d52daa1099468f03f1b82e32d70a36a63ebcfcb7e21bc846.json","sha256":"cfa077ca9a459315d52daa1099468f03f1b82e32d70a36a63ebcfcb7e21bc846","size":26104,"mime":"application/json"},{"path":"optional-content/4bf40eb7918fdd01acc4c19f1f3c72834478640d68408d43fb559068c19d80bc.json","sha256":"4bf40eb7918fdd01acc4c19f1f3c72834478640d68408d43fb559068c19d80bc","size":26793,"mime":"application/json"},{"path":"optional-content/5bd819f39b30ecb392c5172ea6f88b2295593a688f0f71167a54e5def37d9647.json","sha256":"5bd819f39b30ecb392c5172ea6f88b2295593a688f0f71167a54e5def37d9647","size":25903,"mime":"application/json"},{"path":"optional-content/b5ca5274c25ddf3ec4952fe9bdbdd6e809d2fefed6d34ee3dcc5776ca8b98ca8.json","sha256":"b5ca5274c25ddf3ec4952fe9bdbdd6e809d2fefed6d34ee3dcc5776ca8b98ca8","size":30026,"mime":"application/json"},{"path":"optional-content/04df9bf2e2fed5085e71ae90faf0caba7cd5dca9c0c7e81b5556d8eccbb02db7.json","sha256":"04df9bf2e2fed5085e71ae90faf0caba7cd5dca9c0c7e81b5556d8eccbb02db7","size":27370,"mime":"application/json"},{"path":"optional-content/8c0049ebd7a2226ad975f0d2c77ec0b35862336faca07ce531b30936bacf9892.json","sha256":"8c0049ebd7a2226ad975f0d2c77ec0b35862336faca07ce531b30936bacf9892","size":26697,"mime":"application/json"},{"path":"optional-content/6c7b5a687691d4737fef6adcd2e4ea1898cb9455e10eeeaa01a06a7c74e68e0a.json","sha256":"6c7b5a687691d4737fef6adcd2e4ea1898cb9455e10eeeaa01a06a7c74e68e0a","size":26716,"mime":"application/json"},{"path":"optional-content/9f59a758375eefd6573947fe3055d9a40434222161318e93f146a9ddbaa7a82f.json","sha256":"9f59a758375eefd6573947fe3055d9a40434222161318e93f146a9ddbaa7a82f","size":26697,"mime":"application/json"},{"path":"optional-content/d2f6d557e3647076c15e32de81c2b8abedb8e4e6259284857f0cc9b7ede58346.json","sha256":"d2f6d557e3647076c15e32de81c2b8abedb8e4e6259284857f0cc9b7ede58346","size":26424,"mime":"application/json"},{"path":"optional-content/258c8b9362b2d480ebfa65b3c71a60df10b8d55c9321a8efd52c02c129e9544d.json","sha256":"258c8b9362b2d480ebfa65b3c71a60df10b8d55c9321a8efd52c02c129e9544d","size":29877,"mime":"application/json"},{"path":"optional-content/44819fb71ed6193f73b2a5d6e9bfa491e30135405320daeea49b4b91d89f22dd.json","sha256":"44819fb71ed6193f73b2a5d6e9bfa491e30135405320daeea49b4b91d89f22dd","size":27212,"mime":"application/json"},{"path":"optional-content/00a475be5727878f507ecbaf9146b199a12d3532ad474dd3b88ffe915a2dd576.json","sha256":"00a475be5727878f507ecbaf9146b199a12d3532ad474dd3b88ffe915a2dd576","size":27052,"mime":"application/json"},{"path":"optional-content/4da4638f8884a2b7be94e48ade6bb8d8acdbe2b6b4862f0c14107eb4b7b98eb8.json","sha256":"4da4638f8884a2b7be94e48ade6bb8d8acdbe2b6b4862f0c14107eb4b7b98eb8","size":29540,"mime":"application/json"},{"path":"optional-content/89359c0b137686463a44d3ba863198502fc80b7a4bc3340c20f932acb14a7a76.json","sha256":"89359c0b137686463a44d3ba863198502fc80b7a4bc3340c20f932acb14a7a76","size":33488,"mime":"application/json"},{"path":"optional-content/419226acadc35556ad4085bea6e1517e5aeab26a22439e7369882ba5a1ee60c3.json","sha256":"419226acadc35556ad4085bea6e1517e5aeab26a22439e7369882ba5a1ee60c3","size":30072,"mime":"application/json"},{"path":"optional-content/f5109a79b6f129310569db2b028c9346d0badf11dbac193679afdf5df05fe344.json","sha256":"f5109a79b6f129310569db2b028c9346d0badf11dbac193679afdf5df05fe344","size":29179,"mime":"application/json"},{"path":"optional-content/eba8afd7a82991744a676fdfffb4b03cc84332ce33109708e7069b25fee097ff.json","sha256":"eba8afd7a82991744a676fdfffb4b03cc84332ce33109708e7069b25fee097ff","size":29282,"mime":"application/json"},{"path":"optional-content/94656c7168d052ac1cb1ccae5707cbfc6c59e655726fa688f9094ef6478e2bf9.json","sha256":"94656c7168d052ac1cb1ccae5707cbfc6c59e655726fa688f9094ef6478e2bf9","size":29787,"mime":"application/json"},{"path":"optional-content/eb93fbd43b5e1114da89ffc38ee44ab8a62252dc9cf2453df73e7e8783502ab4.json","sha256":"eb93fbd43b5e1114da89ffc38ee44ab8a62252dc9cf2453df73e7e8783502ab4","size":29839,"mime":"application/json"},{"path":"optional-content/a31dbed04de1919d92fdc8900c7e6b0981a66308fcfba8038b97d09d554efc00.json","sha256":"a31dbed04de1919d92fdc8900c7e6b0981a66308fcfba8038b97d09d554efc00","size":33623,"mime":"application/json"},{"path":"optional-content/8a7804deb484593fd97f7ab83079d792d6f68fc7a893c922be6ebea6c85cde22.json","sha256":"8a7804deb484593fd97f7ab83079d792d6f68fc7a893c922be6ebea6c85cde22","size":30293,"mime":"application/json"},{"path":"optional-content/f4793b31d397e2c20a24c0d2d5d2ecc195e92008e0c4bd4ad2b06847b5c77a1f.json","sha256":"f4793b31d397e2c20a24c0d2d5d2ecc195e92008e0c4bd4ad2b06847b5c77a1f","size":30217,"mime":"application/json"},{"path":"art/story-scenes-es/A1-1-immigration-emir-home.webp","sha256":"1fb1f930c05babd11ac032cac5d2155b6d7ebf2e5758ef6caf81cefd5bf2f477","size":167366,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-immigration-emir-garden.webp","sha256":"2804e1ade2d87609d58eb10612d35d30cd6698eea39b1aafee0be095c0b60e16","size":272424,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-clock-counter.webp","sha256":"b12c3b81a2b6d6f7db11d4454e67712331d5e98ccc48cac1c182cc230ab4ca8a","size":194768,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-clock-shop.webp","sha256":"d2b38eac659aa03ee9ac7a65f45d478b91fea8ad370845484ada72cd1864252c","size":251268,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-coffee-ready.webp","sha256":"73883bb7d27dd56bbfd0ccc61b65c2dcea498e8f353919568336a5595f5af5a5","size":164630,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-family-meal.webp","sha256":"9f4b1350757eeff6cdc54ff6a766c90ae5781c39ef8fbe71b819c623766587cd","size":272392,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-family-welcome.webp","sha256":"eca3b6ac5366dbefba8b39a4e045ec8408c1746010fc33b22098f0d06e565c86","size":171164,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-library-coffee.webp","sha256":"577de47ac56cd60958a38aaafa5a6a88a6d2a80845542dec5ab5c8fffcc16553","size":214354,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-everyday-library-invite.webp","sha256":"1587d7f77d4fe6d53a3e4c5dc763cbeabfb8f248384b60284da70deb6ba74a55","size":199478,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-break-portrait.webp","sha256":"7e4602d54fab08698bc24a239fe993fd66805fe8beb5e38d707438ebc0eb882d","size":145960,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-first-day-portrait.webp","sha256":"b057134e820c33ca34507aef8d9f363bbba0fbd6b6b302e9ffa195c4841d9a89","size":140742,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-folder-portrait.webp","sha256":"19b875846991d3c971e4e7749656cceb1ca83bd11a56ea0c4785d89c1a7ff784","size":147228,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-meeting-portrait.webp","sha256":"763ea1c4ac3c4cd88d7e4b164ca4b19bb60f0abaf9da54c892f744efd6ed6807","size":125782,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-supplies-portrait.webp","sha256":"1c445b55dd25fb7505e90244b16174ff274440741fc3a420cc3f869fb5ee7ef9","size":148794,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-1-career-team-portrait.webp","sha256":"c8ca95a6d312ec51baf111890b396d77b82492025867de32f0d08b37104f2d1c","size":142798,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-exam-corridor.webp","sha256":"2f2233244f733de90d59aa28747cdd811012e79ea944e92a98ec043df31b0e30","size":137100,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-exam-oral.webp","sha256":"30cdd9621eb2cc36542b14a264c6a30a4a9786fef7083e39f06b1758eef04813","size":129780,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-exam-snack-break.webp","sha256":"76dc5cb4a894bfc87701f83c86c6ad8861abd500b41bc06e5fd40c5b00eff8a8","size":129246,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-exam-study-desk.webp","sha256":"f9dd594e98521cbe42d86a4ba472455e69c8edb257713676fec6f42ae3fd5a96","size":142422,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-imm-bus-fare.webp","sha256":"f2f611f41da7dce0706ca5c14a9d378fa4b3d56c689928436834da44bd7341a2","size":159056,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-imm-family-snack.webp","sha256":"abbeabff572997f1f776ec4344d92ee001ab972be02d116461f3353233fee5d2","size":135732,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-imm-registration.webp","sha256":"1f73676a9df7d3c07569961ae12f97f35780e0bf1d5753764d4953d5dae70abd","size":141392,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-imm-welcome-box.webp","sha256":"b00ff515d75085faf5bf5e200a13cdb294913554d14c771f7cf94946f5489e65","size":144960,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-imm-wet-photo.webp","sha256":"b5e198e0446a6fd0c273a961bcc32535426d7581ad764ac37f02af85ff2f9e3a","size":148420,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-train-ticket-platform.webp","sha256":"e9b72fd5c5209e10c5ec03d15f1d1926ebf6fe73fc918d60fd8e838e3ae6b830","size":156766,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-travel-gifts-market.webp","sha256":"568f89a1f9dc544650bc645e887ef986f888c8fa7d757643da6115150263c9b3","size":181484,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-travel-kiosk-water-map.webp","sha256":"9fff09f9f9241183306a4bb99d9f901b73cbad79430b2cfce8553cf08dbde6a8","size":159332,"mime":"image/webp"},{"path":"art/story-scenes-es/a11-es-travel-suitcase-map.webp","sha256":"f69776f79b37337c9db34c43ac64c66de3cd90d25a38fcf27c5dd633d353aadf","size":158688,"mime":"image/webp"},{"path":"optional-content/13dfc4c358283e40bf65ca93b6afdb60b4d96df63449c7819e8f298fdbae36ba.json","sha256":"13dfc4c358283e40bf65ca93b6afdb60b4d96df63449c7819e8f298fdbae36ba","size":27475,"mime":"application/json"},{"path":"optional-content/64d91609787f1bc58543a0207af653fb1dcf626bc7f0d8aa5204214653163f35.json","sha256":"64d91609787f1bc58543a0207af653fb1dcf626bc7f0d8aa5204214653163f35","size":26928,"mime":"application/json"},{"path":"optional-content/d2e581ae4e7e495977b33f3b8986c75a049ad1447cb980e28c6cd5f831d469e9.json","sha256":"d2e581ae4e7e495977b33f3b8986c75a049ad1447cb980e28c6cd5f831d469e9","size":27567,"mime":"application/json"},{"path":"optional-content/16b3c7881e79f91ed4789a54c69e57856936041d2453e4186a8baf8dbfc88635.json","sha256":"16b3c7881e79f91ed4789a54c69e57856936041d2453e4186a8baf8dbfc88635","size":27324,"mime":"application/json"},{"path":"art/story-scenes-es/A1-2-es-career-keys-portrait.webp","sha256":"92fd4306582ca760dc4d0481f7c086c886b0909f04ef9dab0f2a54ba157aaf9a","size":128942,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-career-lunch-portrait.webp","sha256":"823abcf802596c4281456660cfd8f240f09b3d2e76f5492569123d9e136cf8b3","size":144664,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-career-meeting-portrait.webp","sha256":"31d70e752d9648a33b8eb981f9f98ec7db7790cd0f9d940734e10e025644dff5","size":133386,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-career-room-portrait.webp","sha256":"b434306fcf69f9cdffb0461d40a33f70aa58cd4bae4e06684ba03f01e7f1d104","size":137500,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-career-schedule-portrait.webp","sha256":"f9efe717f63d9fa3884989e57b127f5ecf45de84aa39605be122bc7785616e68","size":137030,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-everyday-cafe-portrait.webp","sha256":"325a1e5c2f5ed85f164e79bf05a1a2b457db03e1639d98cec48dc27ea7e7d432","size":179716,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-everyday-keys-portrait.webp","sha256":"2b19aefda44d499e38957e418305e365db23fd1f557d8aa3fcdfa9058c38067e","size":159300,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-everyday-market-portrait.webp","sha256":"6a0b4ed533a40da57438a60e0e0e874c7e48cc784f587b9cb3d4ae508f20d294","size":181276,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-everyday-picnic-portrait.webp","sha256":"ee1af82e56bbbdeb54fd60d41a59b9f755ccefc0a4cbe3d19608502538291d3d","size":175418,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-everyday-sunday-portrait.webp","sha256":"f531e5affd9deb74ae2483b14a413bb213331c41e6a644bbb9a3a9666494b556","size":200154,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-travel-breakfast-portrait.webp","sha256":"81a0812e870165f7666efd84ac5829d70fa7132278fb982f0434fc17948e8d91","size":170488,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-travel-square-portrait.webp","sha256":"115456adcf98182d39db86cf497516025b8daaecae275fde70e1b03dc479ee2f","size":230038,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-travel-ticket-portrait.webp","sha256":"ca4dff64de8280639774b0c82c9f4b8761147c3f6b91ae630e407929121da6ea","size":191352,"mime":"image/webp"},{"path":"art/story-scenes-es/A1-2-es-travel-train-portrait.webp","sha256":"b4b1545860a030a271f482a6c3460a4cf202e20cb8cd75bafc2bae3c6a5224ff","size":194142,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-exam-answer-sheet.webp","sha256":"6f30afe32b58d38a4c1c8735ca4c38e6e053e0281139d8a595f4929fc4a82d87","size":162586,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-exam-oral.webp","sha256":"0c6c4409727db390f5dda748f9cf0b4400bcd70c4c13b9473f52f0639f459819","size":153764,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-exam-plan.webp","sha256":"1472724e44eca1c73992e05491be9a28fefe788775268eacaddbea806bb9844f","size":158068,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-exam-reading-dictionaries.webp","sha256":"147124acd77ead489f51651a57c037e5be8009232efee07691a273aa455f401f","size":167108,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-bank-appointment.webp","sha256":"1ed81658fe1c4896d4209994d36d25a8693bbe8119e3e92aad80bdb6411b65ae","size":167026,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-furniture-chairs.webp","sha256":"43dfadb2fb3337837d89ad801131124edc783a7a60625df8158659d759aa8147","size":192698,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-home-key.webp","sha256":"783ce6892172653d94664b9ad282b71e7affcf5bd1716b11b75d9f6b5fb0e9fe","size":158668,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-moving-box.webp","sha256":"256c66feca84fbf2666f753b3496fe48ef4ff5335358fdf6b0edb930b8c8054d","size":149394,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-neighbor-letter.webp","sha256":"bf46859f02d3c008086a445dbaf434f780cf0f34631c5ea6c28458a65b947caf","size":191162,"mime":"image/webp"},{"path":"art/story-scenes-es/a12-es-imm-town-pharmacy.webp","sha256":"3ee79c52871182af7654c1ded1ad01d47a1ae5af2da65bc4c10544555cea4240","size":224114,"mime":"image/webp"},{"path":"optional-content/6f4a810402da56980b1eec17fbc7538ac18c9e83ac9265cb2a53b6525863163d.json","sha256":"6f4a810402da56980b1eec17fbc7538ac18c9e83ac9265cb2a53b6525863163d","size":31251,"mime":"application/json"},{"path":"optional-content/7985685b4e690c45d10d4fac6688780a0b2f8b20bcf9d5b400fe23c9e7c17d6c.json","sha256":"7985685b4e690c45d10d4fac6688780a0b2f8b20bcf9d5b400fe23c9e7c17d6c","size":31749,"mime":"application/json"},{"path":"optional-content/a18eb951a1a2a34c553674022cdf8191e041232edd4f40acfe5148a41c02e63a.json","sha256":"a18eb951a1a2a34c553674022cdf8191e041232edd4f40acfe5148a41c02e63a","size":32130,"mime":"application/json"},{"path":"optional-content/ae22e9a2483ac380db97bc06ab644287456414b482ca156f8a2868dc37907466.json","sha256":"ae22e9a2483ac380db97bc06ab644287456414b482ca156f8a2868dc37907466","size":31360,"mime":"application/json"},{"path":"optional-content/b92d84eb2e2372d87421e0f0994b460b75e392b0528dd19f6231510ac8d3c9ac.json","sha256":"b92d84eb2e2372d87421e0f0994b460b75e392b0528dd19f6231510ac8d3c9ac","size":32598,"mime":"application/json"},{"path":"optional-content/942b8872b97bb6dec95ba0bb6fff54660b81617647caa1bc6670434dc5f834c1.json","sha256":"942b8872b97bb6dec95ba0bb6fff54660b81617647caa1bc6670434dc5f834c1","size":32829,"mime":"application/json"},{"path":"optional-content/286269fcaf753246302ffdb90ea1b26a4edfbfbd0f2ee2463aa0eb65b1071155.json","sha256":"286269fcaf753246302ffdb90ea1b26a4edfbfbd0f2ee2463aa0eb65b1071155","size":33775,"mime":"application/json"},{"path":"optional-content/b999478aa3050afe4d9ca9b692e1fdd30da104f2ed702d0c0d38713a375c81d7.json","sha256":"b999478aa3050afe4d9ca9b692e1fdd30da104f2ed702d0c0d38713a375c81d7","size":32875,"mime":"application/json"},{"path":"optional-content/23820369316200f265930a23ff1f3d5724c90c449bdea133df47911f05afa1de.json","sha256":"23820369316200f265930a23ff1f3d5724c90c449bdea133df47911f05afa1de","size":32104,"mime":"application/json"},{"path":"optional-content/bec441e7d75d5729d2128051337ff1edc77070a45e78f6a5d8dc1b34060992df.json","sha256":"bec441e7d75d5729d2128051337ff1edc77070a45e78f6a5d8dc1b34060992df","size":32080,"mime":"application/json"},{"path":"optional-content/b767fc4bd72ff67ca1f3126acd56dfd58ed3649f2ff46a07fa1deac1a3ba8996.json","sha256":"b767fc4bd72ff67ca1f3126acd56dfd58ed3649f2ff46a07fa1deac1a3ba8996","size":32346,"mime":"application/json"},{"path":"optional-content/9bb429e3a5bd8b3b56df934d1de7afa35a2c85189268600f88ffafcb780fb2e3.json","sha256":"9bb429e3a5bd8b3b56df934d1de7afa35a2c85189268600f88ffafcb780fb2e3","size":32327,"mime":"application/json"},{"path":"optional-content/6667e41fecd947f4685c2502a5cba885872a82dfda4bb6cf0b6917b5e83e0385.json","sha256":"6667e41fecd947f4685c2502a5cba885872a82dfda4bb6cf0b6917b5e83e0385","size":32636,"mime":"application/json"},{"path":"optional-content/11aaf8cc26a18bcc33435d07845a6cf0c14653544afb4f40813dd77f4cf40931.json","sha256":"11aaf8cc26a18bcc33435d07845a6cf0c14653544afb4f40813dd77f4cf40931","size":32471,"mime":"application/json"},{"path":"optional-content/ee4ec38bc43cde021c8cb13628a6bd977a666a129337e634dc6cee37cf3d08a2.json","sha256":"ee4ec38bc43cde021c8cb13628a6bd977a666a129337e634dc6cee37cf3d08a2","size":32082,"mime":"application/json"},{"path":"optional-content/41c474b14f091ce0be30c5c044d26c7b9eef87343ab43cf66ce55ba7f9c89958.json","sha256":"41c474b14f091ce0be30c5c044d26c7b9eef87343ab43cf66ce55ba7f9c89958","size":33356,"mime":"application/json"},{"path":"optional-content/afe1607739c07f02f639a4b4dbc88a31a63e09747774d0a5aacab0c3080f56cd.json","sha256":"afe1607739c07f02f639a4b4dbc88a31a63e09747774d0a5aacab0c3080f56cd","size":33504,"mime":"application/json"},{"path":"optional-content/cc2384467840b5d358be067ac8528ef463ab43b9eee63051c1623d5e6f7d4247.json","sha256":"cc2384467840b5d358be067ac8528ef463ab43b9eee63051c1623d5e6f7d4247","size":33650,"mime":"application/json"},{"path":"optional-content/71f429edcb9139d67a879d691264a87c51cc34a603265650c98fe7da3ef14277.json","sha256":"71f429edcb9139d67a879d691264a87c51cc34a603265650c98fe7da3ef14277","size":32746,"mime":"application/json"},{"path":"optional-content/ae7689f84b47a9aab83e2e4b5524b1d18912d4bf398c08ed0c59e4182810af27.json","sha256":"ae7689f84b47a9aab83e2e4b5524b1d18912d4bf398c08ed0c59e4182810af27","size":33434,"mime":"application/json"},{"path":"optional-content/e140c1030c287ab15c0ee0083ab8ec1fb56bad551c4884d182ff4015a9ad4918.json","sha256":"e140c1030c287ab15c0ee0083ab8ec1fb56bad551c4884d182ff4015a9ad4918","size":33516,"mime":"application/json"},{"path":"art/story-scenes-es/A2-1-es-career-checklist-portrait.webp","sha256":"d6c1d2a1f339a8720234b26dc6c85f7d3c1f5d55704b02a109bb876b941891b0","size":130826,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-career-interview-portrait.webp","sha256":"5bebeab5e0df9e1c2c2e20993878beecee8c16c7b06eb81d05ec146acbe02db5","size":145804,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-career-meeting-portrait.webp","sha256":"6a1929607b7988b2a8ee0f28a4cae77091b096bc318f139160ee3b4eeb8bffda","size":122058,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-career-morning-portrait.webp","sha256":"ac2da4db64bad6b4e7306f14a8048d1834e8926894b0b7790c8da939501336ee","size":134356,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-career-office-portrait.webp","sha256":"765313521bf3c2a3ba2c64702de4be9728da3c52ca16c3af3c52b4c0da33a0a7","size":150132,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-career-old-office-portrait.webp","sha256":"8f533dad888a9b444372c8e9cff04dc3408ca24b490487b1a53699f6c2e50f6a","size":173032,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-everyday-alarm-portrait.webp","sha256":"d87f9336312ce101af59d05be98c425b47343110a3f17eacdc737a0413f405a0","size":126672,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-everyday-gym-portrait.webp","sha256":"172b4737005356ac185943bdb418bd6166aae815b14d237b91b7f42552cc144c","size":158266,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-everyday-sports-portrait.webp","sha256":"3ee54502f514dd3ec2a11c883cf31cacaa849734e81a996975e7f6f914eaed20","size":165078,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-shared-bus-portrait.webp","sha256":"8a2aabc90f72ed1d037baac510ff9a30f485c32f09757a1364c22c45cf94498c","size":203506,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-shared-metro-portrait.webp","sha256":"e3b58ea9b891d3204956f3e0f12d7c2ad5bff5d6183ebb6e52c5255bf38b7e03","size":183556,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-travel-flight-portrait.webp","sha256":"6bf104efc689738b9a7365e1ff895d2b37d2b17373f95ec76326a20b859e82a7","size":138078,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-travel-missed-portrait.webp","sha256":"127ccbffd9d98a4edae26c99ed99d9ecdc3326934e3f70f13ab771ed2dc01178","size":181464,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-1-es-travel-platform-portrait.webp","sha256":"0c4082ca7869d3e87908ad3435fc8d75e7854ee96586dbc4cf9a6dc0499ca0a6","size":190454,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-exam-alarm.webp","sha256":"84d26b99bde9bf16213b638d0bfcf9f7049e4bd973a552f708ca677b59da0c90","size":156370,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-exam-answer-sheets.webp","sha256":"7d663deaa5b7adb53ff4847491e078257458d8a06436660493df653f7b5f6ed9","size":148780,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-exam-before-exam.webp","sha256":"bebc7ee239b69bf9870d64cd7ef7540a23f646a1edab3306ac59a0b79f9f4fdd","size":142652,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-exam-power-cut.webp","sha256":"885b346b82fc0d771e48e985b104baa787ba1d36abd4cbcb279e3aeef84264c5","size":131092,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-exam-wrong-room.webp","sha256":"e0776737e3330bcf128564664660e0715b8140aa865c767dd9cecc33290f4dfb","size":159820,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-imm-family-appointment.webp","sha256":"5f9fe09969f5d5f301528e9844952ac5da38e9f64cb15b61ce09520a4e33f04c","size":188700,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-imm-old-neighborhood.webp","sha256":"b74ca57917cfa5bde92784565a18eee537377a0984f1a284bc9bc5a2e0f0da27","size":195704,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-imm-pharmacy-interruption.webp","sha256":"ad89e360610d47c07492b37348fb75e6e26b5f249f8c0bf58af9a610842b2f41","size":165788,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-imm-prescription.webp","sha256":"ba44ee0638b329ab71a0d79e650d81afe6d8e1c66ac0e6b9856ce0e1814828c2","size":160002,"mime":"image/webp"},{"path":"art/story-scenes-es/a21-es-imm-wrong-clinic.webp","sha256":"58d33e613e41e5b5e332c40c831468f77a10d67155d3b3e9e8510c5b373b785d","size":172052,"mime":"image/webp"},{"path":"optional-content/d94b215ff686756bfbc88338f34905fad51bec24f0c80ac608f71c00f0734ec3.json","sha256":"d94b215ff686756bfbc88338f34905fad51bec24f0c80ac608f71c00f0734ec3","size":31900,"mime":"application/json"},{"path":"optional-content/db08dc8ffa8542dc67a9d36038ed792cea821dbfa546a673d69c83f7822b9b99.json","sha256":"db08dc8ffa8542dc67a9d36038ed792cea821dbfa546a673d69c83f7822b9b99","size":31970,"mime":"application/json"},{"path":"optional-content/0acd74b80d8f1066fe402f8085b5dee611fad3084ae0f086bc9ccaad466645aa.json","sha256":"0acd74b80d8f1066fe402f8085b5dee611fad3084ae0f086bc9ccaad466645aa","size":32523,"mime":"application/json"},{"path":"optional-content/adc1fc1b9858af82ff143f88322b85618c68f41d5af6016fc48b14553375dd2d.json","sha256":"adc1fc1b9858af82ff143f88322b85618c68f41d5af6016fc48b14553375dd2d","size":31555,"mime":"application/json"},{"path":"optional-content/0a27f6355e54f35c9e6f9332a0b4af9a7305aa51d6cc61f37dee7e036ed5c22e.json","sha256":"0a27f6355e54f35c9e6f9332a0b4af9a7305aa51d6cc61f37dee7e036ed5c22e","size":31710,"mime":"application/json"},{"path":"optional-content/d8929f9467836b88acaaf982b143aa386aecaa229a962db4b40dc64a8ae27c30.json","sha256":"d8929f9467836b88acaaf982b143aa386aecaa229a962db4b40dc64a8ae27c30","size":31925,"mime":"application/json"},{"path":"optional-content/deb17998c74f6b387262b966b7b9ceda2e081784438c1e3e6fe69d2ebcde96b4.json","sha256":"deb17998c74f6b387262b966b7b9ceda2e081784438c1e3e6fe69d2ebcde96b4","size":31783,"mime":"application/json"},{"path":"optional-content/6b1da9f7b83256a18790420435877c2e62ac3c43fbd513464b3f6d45cbde3e96.json","sha256":"6b1da9f7b83256a18790420435877c2e62ac3c43fbd513464b3f6d45cbde3e96","size":32279,"mime":"application/json"},{"path":"optional-content/73fc30d0e004a0e04d7e71a3484811747c9a2450aba8f85792f9047f6f9eb74b.json","sha256":"73fc30d0e004a0e04d7e71a3484811747c9a2450aba8f85792f9047f6f9eb74b","size":31462,"mime":"application/json"},{"path":"optional-content/158d858a6e71ca70e5ba6c0f566eaaaaeaffa8a714d39a9e53837502ac4cedf5.json","sha256":"158d858a6e71ca70e5ba6c0f566eaaaaeaffa8a714d39a9e53837502ac4cedf5","size":31231,"mime":"application/json"},{"path":"optional-content/6c1b624f8b87aaaf1f6bb87d0e22db2586fc5d908ddd0f3841a8537ee597c0c8.json","sha256":"6c1b624f8b87aaaf1f6bb87d0e22db2586fc5d908ddd0f3841a8537ee597c0c8","size":32170,"mime":"application/json"},{"path":"optional-content/f882fac404713e138336b6a4867d90cca6a50caf08f31e60e265c19eaf56ddda.json","sha256":"f882fac404713e138336b6a4867d90cca6a50caf08f31e60e265c19eaf56ddda","size":32818,"mime":"application/json"},{"path":"optional-content/ee78d288480512a928f352e673e70cd01bf5e1e285554a823635bc923de5f236.json","sha256":"ee78d288480512a928f352e673e70cd01bf5e1e285554a823635bc923de5f236","size":32086,"mime":"application/json"},{"path":"optional-content/c5e8191b2382e213dee7257040debefdb31c6c53d73786203bcb4fc37abcd7d6.json","sha256":"c5e8191b2382e213dee7257040debefdb31c6c53d73786203bcb4fc37abcd7d6","size":32991,"mime":"application/json"},{"path":"optional-content/79dec3c81a8fae3fccdb158b82596b8f505ecffa0df3ddca23ae5b0228a76482.json","sha256":"79dec3c81a8fae3fccdb158b82596b8f505ecffa0df3ddca23ae5b0228a76482","size":31440,"mime":"application/json"},{"path":"optional-content/8103b28543c2fa79add1c31aaed7c386346ac50db65090e7151895dedcc454ab.json","sha256":"8103b28543c2fa79add1c31aaed7c386346ac50db65090e7151895dedcc454ab","size":31902,"mime":"application/json"},{"path":"optional-content/d149b16b6ef18820e8197a2a6731809ade81177df711cc9808ac34b3639f6597.json","sha256":"d149b16b6ef18820e8197a2a6731809ade81177df711cc9808ac34b3639f6597","size":30787,"mime":"application/json"},{"path":"optional-content/ee6bdfe90d1633376f3353cac77b9f3e1988502d2d13ebbb6d2cebb4af64d0b3.json","sha256":"ee6bdfe90d1633376f3353cac77b9f3e1988502d2d13ebbb6d2cebb4af64d0b3","size":32272,"mime":"application/json"},{"path":"optional-content/b8b4854edcb14361a71e19a6bace19d38424c9f0f7315ec1b50ac986263633cf.json","sha256":"b8b4854edcb14361a71e19a6bace19d38424c9f0f7315ec1b50ac986263633cf","size":33190,"mime":"application/json"},{"path":"optional-content/3743a65d70ac5bbfe2652930539f9887a677e4a1a048fb8ac4cf34fd447f3120.json","sha256":"3743a65d70ac5bbfe2652930539f9887a677e4a1a048fb8ac4cf34fd447f3120","size":30688,"mime":"application/json"},{"path":"optional-content/f8e83c41a7fec2fda75ef5fc3f068e12003247e59f9e37daf455ccbcf0ca95fa.json","sha256":"f8e83c41a7fec2fda75ef5fc3f068e12003247e59f9e37daf455ccbcf0ca95fa","size":32936,"mime":"application/json"},{"path":"art/story-scenes-es/A2-2-es-career-computer-portrait.webp","sha256":"5659f46f78cd62c3ba2d7f1e80f6b477ecbdc99218cbdcc3079264acfb90e748","size":137664,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-career-delivery-portrait.webp","sha256":"5bb712c6da81c06dcf3f3681af21c9f4d8ff1b9894c4a318e6b7ca3cbf3874f0","size":145630,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-career-documents-portrait.webp","sha256":"f5392ee1cf77d2ff7c66a5e51d6a61bec945a296e9da6883d54a30781282952b","size":129032,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-career-lunch-portrait.webp","sha256":"46a64995a808836738257b0dc30054b7f352279a02caca3afcaf2dc851e4d1dd","size":135980,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-career-project-portrait.webp","sha256":"c13b50fdc3fd69474da4d24be6bd8ddc3a3c20b0666899e3ffb9b88090c715bf","size":139798,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-career-working-portrait.webp","sha256":"3936dd85eeed32995329224f9c780c4380e7dfe9cda84e0aa1e972798653ae1b","size":134890,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-everyday-dinner-portrait.webp","sha256":"798ce435d3f0af632f2473abcb5ea718075405854de407fd54a4cd1e10ba2ff5","size":156828,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-everyday-jacket-portrait.webp","sha256":"8bda8bf4a4e75246033a7b7c98bff327d7726ead851baa95270b011aa31889b6","size":135596,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-everyday-photos-portrait.webp","sha256":"37879df2f0d599af00d688ef193b05161e2da91a554e0eff2111d6133c6e0ba5","size":145896,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-shared-resolve-portrait.webp","sha256":"e259b6a1ee88f0024b89edf3debab5b4999ddc8f22fd415d60a524e1553c93af","size":151866,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-shared-ticket-portrait.webp","sha256":"a1dc343684d53d6321163b26afc45f689114626485a88af5bcda100200d7834c","size":150084,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-travel-checkin-portrait.webp","sha256":"dc25b52940b3f0e61568a60a79685f63d2f4bef3b09ce39e271e7d294cd3eb38","size":104544,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-travel-flight-portrait.webp","sha256":"592267fd4cfea94b39e57714a924223e8d42450adc7c9b3628ac1cb7ce1e09c8","size":129648,"mime":"image/webp"},{"path":"art/story-scenes-es/A2-2-es-travel-luggage-portrait.webp","sha256":"05399d0d26eb1924e11b6235adfea5a238204dc1825a2f50ed625cee0338642e","size":118862,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-exam-compare.webp","sha256":"ef99d11110cb47c77573b766fceaa92f86f5e6a0d3e4822b48279d540c85451b","size":177620,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-exam-login.webp","sha256":"91546ab9135b9b27a9558513685cdf4126ab2ea863728a7e4eb323dd3a0ce323","size":150504,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-exam-plan.webp","sha256":"7cab710d9757e5f1b54a020b888082d88293fdba669c2203dfe9ed0d70bf1e4a","size":175366,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-exam-success.webp","sha256":"f75c9e5bfe149834175796dd38746ae903686276f80555de118dfa4d1dd6c6f1","size":161460,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-coat.webp","sha256":"c418f1bbf96adf7784e96115aab70e92f6223dcb01741bc7c4834b23db163281","size":208306,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-delivery.webp","sha256":"84b4b7a9b1f40c28fad96ae5600f82461246d29a19f1ba6fcf538f99bd5a4be1","size":201768,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-fitting.webp","sha256":"1e3fe9c4c3c1b3c21b8861cec1085336835cad699cb94e45f23a644c69d6d8b3","size":190310,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-gift.webp","sha256":"24dd780a70eb36da06fe2112b40a66d03f8fe6210b25719c0dec3f8072b8f406","size":200792,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-table-home.webp","sha256":"1771b370b9cae3a4014167861c905762dacc4bc97c81e050f142642bc9db055d","size":227144,"mime":"image/webp"},{"path":"art/story-scenes-es/a22-es-imm-table.webp","sha256":"0429fce96a658eaaa60866481b9362cd5bbc28a70e86531d03469fc0bae3daf3","size":199912,"mime":"image/webp"},{"path":"optional-content/83a0238b25fb89db3a51dad84459ead4d7819c094edea74807ed74ca947b99e5.json","sha256":"83a0238b25fb89db3a51dad84459ead4d7819c094edea74807ed74ca947b99e5","size":31837,"mime":"application/json"},{"path":"optional-content/ef9995fbf5086055e8d9f20216c9b75cfacbab35d3d952a531bb5acb5244b604.json","sha256":"ef9995fbf5086055e8d9f20216c9b75cfacbab35d3d952a531bb5acb5244b604","size":33540,"mime":"application/json"},{"path":"optional-content/2fa79a7d001cd966fc5fe865a7548e2948e4f71b3b1e8415241efe957c4adc5e.json","sha256":"2fa79a7d001cd966fc5fe865a7548e2948e4f71b3b1e8415241efe957c4adc5e","size":33604,"mime":"application/json"},{"path":"optional-content/08bfcbc701b97211f6aa79de49750631620749b5e08d568d1d274f6e6bcee8ce.json","sha256":"08bfcbc701b97211f6aa79de49750631620749b5e08d568d1d274f6e6bcee8ce","size":33357,"mime":"application/json"},{"path":"optional-content/242b7e8cf69aee6d423d477f99052ac030b36d528093b8031505cf32a8f26c24.json","sha256":"242b7e8cf69aee6d423d477f99052ac030b36d528093b8031505cf32a8f26c24","size":35397,"mime":"application/json"},{"path":"optional-content/a9347c2ca4a694ea8eb2459009862403907d029ce0123bbbf9119122fed8999c.json","sha256":"a9347c2ca4a694ea8eb2459009862403907d029ce0123bbbf9119122fed8999c","size":34876,"mime":"application/json"},{"path":"optional-content/2c9a375b7ec418dde29a3b9c03119efec89089e6a44c07689555192925b460d3.json","sha256":"2c9a375b7ec418dde29a3b9c03119efec89089e6a44c07689555192925b460d3","size":34720,"mime":"application/json"},{"path":"optional-content/a6276645921b6a310c6c51203bca7b5a7bc4aa2657a7f3be708872873c437f3e.json","sha256":"a6276645921b6a310c6c51203bca7b5a7bc4aa2657a7f3be708872873c437f3e","size":36465,"mime":"application/json"},{"path":"optional-content/80d5e88ae070c8d9b44741226631bdc95d8b8ffab1ab51f90c6025a844f2cf0a.json","sha256":"80d5e88ae070c8d9b44741226631bdc95d8b8ffab1ab51f90c6025a844f2cf0a","size":32408,"mime":"application/json"},{"path":"optional-content/e62bda399bbe49c3910b615ff96aae4800de8255d01ed16896d622e77f4f4b6e.json","sha256":"e62bda399bbe49c3910b615ff96aae4800de8255d01ed16896d622e77f4f4b6e","size":33634,"mime":"application/json"},{"path":"optional-content/cd9df42de50703b5237571ceb59bfe90ea46163c19b0a155c9f158eb1dd46bf5.json","sha256":"cd9df42de50703b5237571ceb59bfe90ea46163c19b0a155c9f158eb1dd46bf5","size":34446,"mime":"application/json"},{"path":"optional-content/a3fbfce6ca7148be676eca48f25972d432030f7689ccb32b2249e9d38742342a.json","sha256":"a3fbfce6ca7148be676eca48f25972d432030f7689ccb32b2249e9d38742342a","size":32716,"mime":"application/json"},{"path":"optional-content/0e1ac0bf4e42d4928511f24d2ab2ce7f2e17a73c112f01b4ecb7f8bb5dd4fd54.json","sha256":"0e1ac0bf4e42d4928511f24d2ab2ce7f2e17a73c112f01b4ecb7f8bb5dd4fd54","size":33436,"mime":"application/json"},{"path":"optional-content/156968b022af91db16db9aa5172815a470e568bfea2772e9413840cc60c583d7.json","sha256":"156968b022af91db16db9aa5172815a470e568bfea2772e9413840cc60c583d7","size":34293,"mime":"application/json"},{"path":"art/story-scenes-es/B1-1-es-art-gallery-portrait.webp","sha256":"bd7e6b96399fbbe75c3cb7f55fd908396abe2194bbbfba55942766f74b9ae6d6","size":114438,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-art-performance-portrait.webp","sha256":"ac1f42f19024cf44bba6504865b449c3a3050d5d8d29cd304de4d5a630a52f7c","size":121102,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-career-contract-portrait.webp","sha256":"0f244d44fdfb5a6486835dd318df61566776415db5b173d82a6e7268cc6630ff","size":135644,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-career-interview-portrait.webp","sha256":"43f57711e0b94f356431d5e65a2a5bb4757034a6dd47c7cda12df03c6516c580","size":129558,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-career-meeting-portrait.webp","sha256":"dfbfac3d91b0b26ace886ac45e41d63a903539d08f9f6d54025b5122ab95f451","size":141790,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-career-negotiation-portrait.webp","sha256":"ef5f905776759c704a2b05f20daac6da7c03fd1303a3822126007055b3b181b8","size":143992,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-everyday-dinner-portrait.webp","sha256":"9a67f8f590c6616656f0f74a41d67b2125f7f2e439ff00b4265f0c542c047a3b","size":140754,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-everyday-friend-portrait.webp","sha256":"f815cf0927e639dc8143527ab299778c37d62bef1631e9a04ef57c48f54cf5be","size":158418,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-exam-g-b1-10-portrait.webp","sha256":"a3d6f223f3402e5db1f65f98a7a200928a965718742239788d2296cc9163ffc6","size":165070,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-exam-g-b1-2-portrait.webp","sha256":"df781e5a9759130a04149951165643980c9b11c090a0d5286d97c9841987cb30","size":202162,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-exam-g-b1-3-portrait.webp","sha256":"4cdfd1d3b6a078dae90f8ed4bc86fc571222c2f3337ef9836657efcdca3f3949","size":214468,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-exam-g-b1-7-portrait.webp","sha256":"8cfa62291adda9f2587230662d9465444a9db75f7689755d83961a9539661e4a","size":181630,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-immigration-g-b1-10-portrait.webp","sha256":"01de6399a5acfd88f79ee4998a6e337beb1599d4b7ec88507b6039c0e772e675","size":196418,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-immigration-g-b1-2-portrait.webp","sha256":"7c0104480783f172efd6bd2ea4deb15a069aced5813ec9b1694ca23b19bec30c","size":186202,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-immigration-g-b1-3-portrait.webp","sha256":"27bec59ffcb4546062c8a467377a8c061843bb0552d361c2b2fc31f81ad72d9b","size":189222,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-immigration-g-b1-7-portrait.webp","sha256":"b0341f3d8f966e227697f0f87004a360589a325e83c1f285c9d9847a7b41845b","size":195300,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-travel-connection-portrait.webp","sha256":"aeae83cf596d7c358786a41945b3d56dbc1552a203847eba3e3452345faea6e4","size":118124,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-travel-lostbag-portrait.webp","sha256":"66d670ac2304168d99feef7db060ba7767c8366ea2bef96dbe7c341a9ff9c263","size":136178,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-travel-reservation-portrait.webp","sha256":"11852fe0e2fe449cd43f4f13e2edb03c314539299b22f2b53db90393e58a3aa1","size":139200,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-1-es-travel-station-portrait.webp","sha256":"0bde7788a7ad9a4a90d3e3fd0bb5e8155fa23ecbb3b5207b8928ec3ff62423d9","size":155966,"mime":"image/webp"},{"path":"optional-content/0160b88838131da5295aaa6b8f78af687b75ba309a419b1fd4de752887099b29.json","sha256":"0160b88838131da5295aaa6b8f78af687b75ba309a419b1fd4de752887099b29","size":34080,"mime":"application/json"},{"path":"optional-content/cbf6418bbc3b4511dfce374cd781eda2b0d5e010941c59e3982404a51c83c37c.json","sha256":"cbf6418bbc3b4511dfce374cd781eda2b0d5e010941c59e3982404a51c83c37c","size":34731,"mime":"application/json"},{"path":"optional-content/94ddf0e5336d062f5d3cab84f98861a55cbd7a8c05c8144b655f12201d2d499f.json","sha256":"94ddf0e5336d062f5d3cab84f98861a55cbd7a8c05c8144b655f12201d2d499f","size":34163,"mime":"application/json"},{"path":"optional-content/601339ee76c34d5712cfdf724d7e6a7e245952f348cd415744ac7deba97c742f.json","sha256":"601339ee76c34d5712cfdf724d7e6a7e245952f348cd415744ac7deba97c742f","size":33403,"mime":"application/json"},{"path":"optional-content/6b1e1540d77003667749e4b61a49089b27fef3c72f105f9ea0b9e9b90cd3c15f.json","sha256":"6b1e1540d77003667749e4b61a49089b27fef3c72f105f9ea0b9e9b90cd3c15f","size":39454,"mime":"application/json"},{"path":"optional-content/48bc4dc7333c3ee90583f59b3070cae12ddfaca120f91b14723c3c6e86c68b0d.json","sha256":"48bc4dc7333c3ee90583f59b3070cae12ddfaca120f91b14723c3c6e86c68b0d","size":31512,"mime":"application/json"},{"path":"optional-content/b851a41fab232865ed760d0f611b2a4397ed0bd4188380457a6259b26e856a8d.json","sha256":"b851a41fab232865ed760d0f611b2a4397ed0bd4188380457a6259b26e856a8d","size":33640,"mime":"application/json"},{"path":"optional-content/0db0890daad287b7e0f4b98699a68d588383692d90a311ffc5c5bb1fbb765762.json","sha256":"0db0890daad287b7e0f4b98699a68d588383692d90a311ffc5c5bb1fbb765762","size":34358,"mime":"application/json"},{"path":"optional-content/711f09ae8124854f977b59baa7a4c649237664e60f946e613bb93b2047a6e405.json","sha256":"711f09ae8124854f977b59baa7a4c649237664e60f946e613bb93b2047a6e405","size":35070,"mime":"application/json"},{"path":"optional-content/161b0bf25b448f6d009711c85ddc07a0f4d8ae468f3f2461f1786501945eeeca.json","sha256":"161b0bf25b448f6d009711c85ddc07a0f4d8ae468f3f2461f1786501945eeeca","size":38378,"mime":"application/json"},{"path":"optional-content/93c8691078b5380526996ba9637bdc012eaab610df3a05f9abcde03e76587178.json","sha256":"93c8691078b5380526996ba9637bdc012eaab610df3a05f9abcde03e76587178","size":33612,"mime":"application/json"},{"path":"optional-content/9d3fcec18719196341b74b370e5b1092a90e574d9075189dbf6663694abafb4c.json","sha256":"9d3fcec18719196341b74b370e5b1092a90e574d9075189dbf6663694abafb4c","size":34683,"mime":"application/json"},{"path":"optional-content/40aff99a2a19ee35ea7c33f5a1a8a2dc8add691a60f2f5cf9bb7cb64c0721ad2.json","sha256":"40aff99a2a19ee35ea7c33f5a1a8a2dc8add691a60f2f5cf9bb7cb64c0721ad2","size":33756,"mime":"application/json"},{"path":"optional-content/d21fd7e9051f4f611afb53c54627c5d9f7ac63963f1b4f2586aa0ba65f2b87bb.json","sha256":"d21fd7e9051f4f611afb53c54627c5d9f7ac63963f1b4f2586aa0ba65f2b87bb","size":34228,"mime":"application/json"},{"path":"optional-content/38fd4b3d111ab54206c2a32954af77d60c2d383ea36e421f38c20e49b685d99a.json","sha256":"38fd4b3d111ab54206c2a32954af77d60c2d383ea36e421f38c20e49b685d99a","size":40287,"mime":"application/json"},{"path":"optional-content/b771d25bbc99601381bb92428ef2a451511447cc496b9e9e0affe5bd38037cc7.json","sha256":"b771d25bbc99601381bb92428ef2a451511447cc496b9e9e0affe5bd38037cc7","size":33606,"mime":"application/json"},{"path":"optional-content/8190b3db3c8c1355f1275d4ce4f6bae2f09ef9340d0911ad1f04f5d754e6b87d.json","sha256":"8190b3db3c8c1355f1275d4ce4f6bae2f09ef9340d0911ad1f04f5d754e6b87d","size":34400,"mime":"application/json"},{"path":"optional-content/6c448db788e696cc48cf7cd03c7107bc19ea3f90c6c23a7ece405478d2e387bf.json","sha256":"6c448db788e696cc48cf7cd03c7107bc19ea3f90c6c23a7ece405478d2e387bf","size":33784,"mime":"application/json"},{"path":"optional-content/eb11550c853c8996f18e5e49b65ef6cc6ff69249d3ade1a100046b5e8783ba5b.json","sha256":"eb11550c853c8996f18e5e49b65ef6cc6ff69249d3ade1a100046b5e8783ba5b","size":35696,"mime":"application/json"},{"path":"optional-content/1495cf89b9600cd351212aedec4f1a55bd41c2d8181a879b2ac3d57fdb0b8dab.json","sha256":"1495cf89b9600cd351212aedec4f1a55bd41c2d8181a879b2ac3d57fdb0b8dab","size":39897,"mime":"application/json"},{"path":"optional-content/60f1adcb2932952ad9295857b002f77f847ae27e7870083537a66c0e1560573d.json","sha256":"60f1adcb2932952ad9295857b002f77f847ae27e7870083537a66c0e1560573d","size":34580,"mime":"application/json"},{"path":"optional-content/2b8d12b9844146532eef30c3bcec74a208c47921d7a3a3d5ae5151559d72c046.json","sha256":"2b8d12b9844146532eef30c3bcec74a208c47921d7a3a3d5ae5151559d72c046","size":34154,"mime":"application/json"},{"path":"optional-content/a427c429105708e4eb710900470b35723da875892c3b04b0ed9ff0af37fe9014.json","sha256":"a427c429105708e4eb710900470b35723da875892c3b04b0ed9ff0af37fe9014","size":34473,"mime":"application/json"},{"path":"optional-content/7bd0bcc465eb8abceaf0b991a062cbb1969470e010fe1e6b55e0b05bb8c0b74c.json","sha256":"7bd0bcc465eb8abceaf0b991a062cbb1969470e010fe1e6b55e0b05bb8c0b74c","size":36142,"mime":"application/json"},{"path":"optional-content/0afa09d060ef6a0527fb8655a0d57aca743f024912c2d369fd9822807eda5b00.json","sha256":"0afa09d060ef6a0527fb8655a0d57aca743f024912c2d369fd9822807eda5b00","size":39525,"mime":"application/json"},{"path":"art/story-scenes-es/B1-2-es-career-advice-portrait.webp","sha256":"6cb9589f11a29bc865b390de1a4766cbbadd1ff25aaf61703d3e6582920604dc","size":158414,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-career-deadline-portrait.webp","sha256":"7c7de3fadf291ee0769d6da7b0d4af8e06530fb9351a711cf9a706eb30ce8055","size":145656,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-career-offer-portrait.webp","sha256":"c48091e09fd460f34b2405fb381737a394599f09dc669e8d53db96d6b9aa02fb","size":137952,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-career-rumor-portrait.webp","sha256":"4af453d2a914870114840b1abced69bad1583ac46dfc51c9daed0a65cc66dc6b","size":146618,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-career-selection-portrait.webp","sha256":"806d0923bf42d6c2c7b2a2648dfa9513f2dd030bad92d703283b4e4267b67f6e","size":123744,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-career-team-portrait.webp","sha256":"5337a5aba4f645edec5c4cc6fce4d280c86f08f4f90a6bcf30209bf15707bb19","size":157590,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-cleanup-portrait.webp","sha256":"4f835a7e72bfac55bd5300aad422e78e921942193c50f6701ba1231969bdc0fe","size":153510,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-headline-portrait.webp","sha256":"1b096ef9b849bbc1a47cf6fd3e6df69e96a6914ffb67a51dec0e8d73d8787e7e","size":112094,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-kitchen-portrait.webp","sha256":"478f756b0761eac8cb4dd937a5a10d0679cd38954346dc9b1e41ed91baf83cb5","size":164548,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-listing-portrait.webp","sha256":"41bb957000a217a88fcb37d8be4bee4f9bdf7318a7e6682bb522da1c5ee5e2d6","size":173992,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-mixup-portrait.webp","sha256":"4f5099bd1189d7d85fbde381a749f99d62efa923f811727605bfaa6fd3eff6e6","size":165892,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-everyday-sharing-portrait.webp","sha256":"30e9023817f3f9f404a4df82370eec18387990285d68fbf879eeca986447042c","size":141466,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-11-portrait.webp","sha256":"7889aa9f72f0538b255419ed546d8996ad15490f70f2008013a725de6b019fce","size":205830,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-12-portrait.webp","sha256":"0eb6c489275f526c836abc34f6950d649b31d053e9749471ccfa3efea65b785b","size":156888,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-4-portrait.webp","sha256":"2634cfc0f1f50e6ddc6a464b05b10a0c5c0b3208911aa7bc249cb3a4bc6bc656","size":202576,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-5-portrait.webp","sha256":"649ddeb0de1f9df4bea59f5afcb6ad95b4fb4963565498e594f16705b628bd7e","size":184874,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-6-portrait.webp","sha256":"e7cd95be5f53c0260b8210ca9b558f9be99243711bb732afea12299b03269d79","size":211684,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-exam-g-b1-9-portrait.webp","sha256":"96f69f9ee197849f85e8205156b4f1680ce214e6754ba55f946fcbbb36b2b370","size":177904,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-11-portrait.webp","sha256":"c0e6b99cd973c3579471a5c87a0864f76bc8d3c825901ee5a84b6e5a84c37699","size":175484,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-12-portrait.webp","sha256":"6c577471a39c574201fd7cbd3b01f314ef4dc924b698d166f61acc68b783b13f","size":171046,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-4-portrait.webp","sha256":"bc70388f01623efc8c8961aa2ef686a313a81b28d07261fd2622fd0cadfa7dfb","size":195276,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-5-portrait.webp","sha256":"d5e9fe46eb2d6eed068538d6686bf7488404ca47fbbd5c471a6d10cbb7e179a5","size":204584,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-6-portrait.webp","sha256":"e535ee45894656840b49e84d8399479110f31cb0274c416f3d1ff971fde40103","size":115230,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-immigration-g-b1-9-portrait.webp","sha256":"d9af86a33c5c7dd2a210f2e00196999fad8250406b9ae0aec6c5c61caa64042e","size":209598,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-advice-portrait.webp","sha256":"c4cbd1d01b5278ba959344cb4106e4e645774eb5fb901b98c1a0c2470255d08a","size":278126,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-arrival-portrait.webp","sha256":"4f6eae588851d428d73fb206f78626879d70e4f5484db10eba4a29871a14135b","size":240026,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-claim-portrait.webp","sha256":"9b8b083b4d23a4f8b4282e94eea8b8830823b8dc7e3b7b0d5193b6607db0cef4","size":192282,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-guide-portrait.webp","sha256":"5df6f2f89a36e9dc866d5fd29cc983192f9077a1ed4b8b764678ce99220847f1","size":251508,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-rules-portrait.webp","sha256":"abae007589be809034555f48527be3001d1e894ab5ae217bb9b52453a821fb68","size":206480,"mime":"image/webp"},{"path":"art/story-scenes-es/B1-2-es-travel-sustainable-portrait.webp","sha256":"bca3ba07d27aa3825809d313beb1ab5e46e91a9d18f9391b5b35e9516839ee95","size":225682,"mime":"image/webp"},{"path":"optional-content/36842d83cb4e55598fc48fb651b294d85a335e73bfab196e049c7294fa1602c3.json","sha256":"36842d83cb4e55598fc48fb651b294d85a335e73bfab196e049c7294fa1602c3","size":33800,"mime":"application/json"},{"path":"optional-content/d738cae6b81538a81e0cf2f71f3f7faf984d135beb8246745a772584d3b34bfc.json","sha256":"d738cae6b81538a81e0cf2f71f3f7faf984d135beb8246745a772584d3b34bfc","size":35017,"mime":"application/json"},{"path":"optional-content/acf8e506ac75b0dc040441e0780a8a17baff4971fc1d8dd2fba8f07c6d0b223b.json","sha256":"acf8e506ac75b0dc040441e0780a8a17baff4971fc1d8dd2fba8f07c6d0b223b","size":34708,"mime":"application/json"},{"path":"optional-content/91c59533a66588a75015f48b604b1b512adc19e29ee07e10a5705125199f9c46.json","sha256":"91c59533a66588a75015f48b604b1b512adc19e29ee07e10a5705125199f9c46","size":33315,"mime":"application/json"},{"path":"optional-content/7ee18e2508ba297d2bbcf27e7686e35d052759f115f199a8f4a42a72dcbb7bbd.json","sha256":"7ee18e2508ba297d2bbcf27e7686e35d052759f115f199a8f4a42a72dcbb7bbd","size":34164,"mime":"application/json"},{"path":"optional-content/cd0a374bc1f62d9c6a78f4a56158a5d6cba5168f4f42f272c20e787cbb665856.json","sha256":"cd0a374bc1f62d9c6a78f4a56158a5d6cba5168f4f42f272c20e787cbb665856","size":34325,"mime":"application/json"},{"path":"optional-content/b15bcaf7b07aa17a25a5930e0be95eadf9abb620cf3bf7a81fbce4b9b2fb0c7e.json","sha256":"b15bcaf7b07aa17a25a5930e0be95eadf9abb620cf3bf7a81fbce4b9b2fb0c7e","size":34033,"mime":"application/json"},{"path":"optional-content/e7440b8f60b4d194cf010b1ba31230e823f42b5328b52fa7700f70c692218ef5.json","sha256":"e7440b8f60b4d194cf010b1ba31230e823f42b5328b52fa7700f70c692218ef5","size":33362,"mime":"application/json"},{"path":"optional-content/515456f32f12d1deffc1e7f19ac8f8835b8808d7ab492c0322e30b54b5af1de9.json","sha256":"515456f32f12d1deffc1e7f19ac8f8835b8808d7ab492c0322e30b54b5af1de9","size":34187,"mime":"application/json"},{"path":"optional-content/7fd1134f297da35f61626e1eb3df6e56f61ce1309c0f6f337f4b51915bc4d5ec.json","sha256":"7fd1134f297da35f61626e1eb3df6e56f61ce1309c0f6f337f4b51915bc4d5ec","size":34337,"mime":"application/json"},{"path":"optional-content/e8fa6ddd8e8ae4cb6923ce535309d860410cdb8948f7f72194c61ebb9e40535a.json","sha256":"e8fa6ddd8e8ae4cb6923ce535309d860410cdb8948f7f72194c61ebb9e40535a","size":33988,"mime":"application/json"},{"path":"optional-content/cd479d730152b7a25ba783aa238d4bcf2a17112cccf0d69bf5ab3518f7b59ba9.json","sha256":"cd479d730152b7a25ba783aa238d4bcf2a17112cccf0d69bf5ab3518f7b59ba9","size":33533,"mime":"application/json"},{"path":"optional-content/04c4f3d03b1cc5a66a621e928b123d3d98b109e0bbf23618679bcf435c29beae.json","sha256":"04c4f3d03b1cc5a66a621e928b123d3d98b109e0bbf23618679bcf435c29beae","size":34663,"mime":"application/json"},{"path":"optional-content/25563180180c1edfc16f79d1b751e70ef5f998ce01fea210f65b8283800bd86b.json","sha256":"25563180180c1edfc16f79d1b751e70ef5f998ce01fea210f65b8283800bd86b","size":35175,"mime":"application/json"},{"path":"optional-content/4e80fdccb31aba783aae83c326b77aff8f3bf2574e45311cf6c89a875f2db67e.json","sha256":"4e80fdccb31aba783aae83c326b77aff8f3bf2574e45311cf6c89a875f2db67e","size":34055,"mime":"application/json"},{"path":"optional-content/31941585c102735a137fb05e562470602c8b8e1f7b456eadb363ba3623e6b8ed.json","sha256":"31941585c102735a137fb05e562470602c8b8e1f7b456eadb363ba3623e6b8ed","size":33974,"mime":"application/json"},{"path":"optional-content/9edc0ceab485ea464656c3ad31f91d16690efe45f6b7cb81452cfa82b2c5542c.json","sha256":"9edc0ceab485ea464656c3ad31f91d16690efe45f6b7cb81452cfa82b2c5542c","size":35392,"mime":"application/json"},{"path":"optional-content/fcb8a859a40643286825ee5a4c3b3dcf3dd228bf6b2de6fa7f983d2f3234f650.json","sha256":"fcb8a859a40643286825ee5a4c3b3dcf3dd228bf6b2de6fa7f983d2f3234f650","size":35498,"mime":"application/json"},{"path":"optional-content/5aaec02a14f2865d17c5560ebea83b09b414e699f088af823fc2bb7db07f4fa8.json","sha256":"5aaec02a14f2865d17c5560ebea83b09b414e699f088af823fc2bb7db07f4fa8","size":36357,"mime":"application/json"},{"path":"optional-content/e80c0d617f1f90ab299ee0d26c916f518bddf7ead5d0fba9546881258cb8c200.json","sha256":"e80c0d617f1f90ab299ee0d26c916f518bddf7ead5d0fba9546881258cb8c200","size":34572,"mime":"application/json"},{"path":"art/story-scenes-es/B2-1-es-career-budget-portrait.webp","sha256":"8c488e96abedfa4fa66cbf63da45c132e89f5bd2396dbdeac491e25d88d6432d","size":154092,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-career-burnout-portrait.webp","sha256":"b3d3f809d6b73a6f240c99dc6b46ffeb4e77df6e7a9ba5b6e2da591af5fe4141","size":196392,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-career-investment-portrait.webp","sha256":"e6b8e438b9ec4f377c37e180ebd5cd9cb2be6f3519c4c1fb4408778f9409d89d","size":144228,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-career-plan-portrait.webp","sha256":"9f1b7eddbe5f224c0507191ddd21b58e376a7c0788404927fe190d9a835e88cc","size":131836,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-career-present-portrait.webp","sha256":"d8240d10d86ad79c22fb6f184e870976700ecd7648b9778b948b1e96fc91d710","size":144168,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-everyday-art-evening-portrait.webp","sha256":"c8df6989774b76ff23187e184d7fb9ac1e5e5d43c5b6bc82fefab87ff2895b41","size":151222,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-everyday-art-show-portrait.webp","sha256":"fbdc9843609aa3a4fc60dc596b46cf4404264e9191532bd99b818d86625f3b2d","size":166188,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-everyday-break-portrait.webp","sha256":"9f9fbad0b4d411f7f3455954f52d7980706a9b75bc40745e2fdcd32ff25214da","size":165358,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-everyday-choice-portrait.webp","sha256":"f5c08c56bc05000f447db5293bccade868e62eea7eae4483ed31073e0cf62d04","size":198684,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-exam-g-b2-1-portrait.webp","sha256":"743b11c7cc5d7638b8fc83da26a9685e6d0a206a8897399cba531dfc671bb3cf","size":155552,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-exam-g-b2-10-portrait.webp","sha256":"79e382ec21e57bdad35871c3de922bdb4759cf4a0626027ed3363d4b86ea84f6","size":155624,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-exam-g-b2-2-portrait.webp","sha256":"a2055b39aa82be84564cc4656a0782aec80b93b33ba6b50a1035db1169666802","size":157856,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-exam-g-b2-3-portrait.webp","sha256":"4f58f6086d043f7705434fa322ed97864bb05b378325f2f5a71e7fa42e1de9c0","size":166982,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-exam-g-b2-7-portrait.webp","sha256":"fa259bab75976e4cc483eb4cbcb6c444877351b035d9f7ebf4ef1a034844d617","size":167922,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-immigration-g-b2-1-portrait.webp","sha256":"33a421d7d7eae7ecc9f494e957537d0694054c9b231fb7540d7f770fc19c185b","size":168124,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-immigration-g-b2-10-portrait.webp","sha256":"ca4dfa4ed7463144877cd801e65455a2f74a6205e394dd0dbfa71609893dcbf3","size":176082,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-immigration-g-b2-2-portrait.webp","sha256":"cd7dcc7896d144aa093a147adc0c2e2f35781e2f48bb58081ff41319d1be6a30","size":152688,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-immigration-g-b2-3-portrait.webp","sha256":"7e53cd2eea3e40a6331b875aa42f4a19c23e3d1a0775373a9b0c2b022c1ae536","size":198954,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-immigration-g-b2-7-portrait.webp","sha256":"eebee3c44983454a3f12ae876a31f26569b6f9c27e662fb735f77fbc2b3189fb","size":138372,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-shared-waiting-portrait.webp","sha256":"7def07952f66fcf9e391ae6bb0fb19219a21376e8213e07b818f677ae7819ae8","size":100976,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-travel-guide-portrait.webp","sha256":"a66378f4ccf1350c1ee4ca128dc9e7a737d8018cfe366fc9b7ab680541e4e8aa","size":232566,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-travel-ready-portrait.webp","sha256":"a57bb4feba5851b6b136cbc821aa9bc121ebc4fe84dc5e1fbfdcb7af6164c2fd","size":248612,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-travel-route-portrait.webp","sha256":"c34f4a8f907d1a884911e14e96d87fe0b9602eeeb77d750ba558939af49b4935","size":258276,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-1-es-travel-storm-portrait.webp","sha256":"8a492575df1e65c8d17d00061a647b84a0c65545fd7f5f776061a2c333fd7d96","size":227654,"mime":"image/webp"},{"path":"optional-content/0a0c2aa0ff2ca4eb78ca21e6decd2b49043a1e4d8b906658a12fe48c2fa67e55.json","sha256":"0a0c2aa0ff2ca4eb78ca21e6decd2b49043a1e4d8b906658a12fe48c2fa67e55","size":36895,"mime":"application/json"},{"path":"optional-content/a909c954dc168167ebad271dbf79597878b48ec0afa0468d1a7d41e712366b35.json","sha256":"a909c954dc168167ebad271dbf79597878b48ec0afa0468d1a7d41e712366b35","size":36037,"mime":"application/json"},{"path":"optional-content/85b9bf2d34fb52da7b89e609724035b72379c07212256f4ced6fa14fb461efa7.json","sha256":"85b9bf2d34fb52da7b89e609724035b72379c07212256f4ced6fa14fb461efa7","size":34503,"mime":"application/json"},{"path":"optional-content/683608b87603de5bdec5f84d0b4e7bd5fa7be07947be05373fd39cf4e75eade6.json","sha256":"683608b87603de5bdec5f84d0b4e7bd5fa7be07947be05373fd39cf4e75eade6","size":36072,"mime":"application/json"},{"path":"optional-content/d4e63511b6a467570df2013790d972f165193dd046580d586ccef3d081d9d2df.json","sha256":"d4e63511b6a467570df2013790d972f165193dd046580d586ccef3d081d9d2df","size":35349,"mime":"application/json"},{"path":"optional-content/c80ead56767ff7eab32e4eb0f545a9f2d633c80b8a8abe2c29ac6d46c3bc61d7.json","sha256":"c80ead56767ff7eab32e4eb0f545a9f2d633c80b8a8abe2c29ac6d46c3bc61d7","size":36025,"mime":"application/json"},{"path":"optional-content/26087c5f87ad7f436648c69a86adc4e11296c3a8dcdf46fd4a7951ec231d37ec.json","sha256":"26087c5f87ad7f436648c69a86adc4e11296c3a8dcdf46fd4a7951ec231d37ec","size":33805,"mime":"application/json"},{"path":"optional-content/6b7f69919ff7c8b63f338fd5de2a66a350629b7f1e3c554c2f6886694f9c4b6b.json","sha256":"6b7f69919ff7c8b63f338fd5de2a66a350629b7f1e3c554c2f6886694f9c4b6b","size":35039,"mime":"application/json"},{"path":"optional-content/867b48cd1386e3f27bbbc63fae5f87ec43813d4e64be46b68a558e73d698b6a3.json","sha256":"867b48cd1386e3f27bbbc63fae5f87ec43813d4e64be46b68a558e73d698b6a3","size":34641,"mime":"application/json"},{"path":"optional-content/f5ac49b429ea43978b39fa5f32884566f589758ded35746f98e6451ead770959.json","sha256":"f5ac49b429ea43978b39fa5f32884566f589758ded35746f98e6451ead770959","size":34938,"mime":"application/json"},{"path":"optional-content/0d5098e254c817529a7aaaade0704ed88f0b732daba290c3c5954a01db1aff92.json","sha256":"0d5098e254c817529a7aaaade0704ed88f0b732daba290c3c5954a01db1aff92","size":34623,"mime":"application/json"},{"path":"optional-content/a50c525ad8dafbd45558b1689ba02a750456911dbc7f5677b937718b8eabccab.json","sha256":"a50c525ad8dafbd45558b1689ba02a750456911dbc7f5677b937718b8eabccab","size":34913,"mime":"application/json"},{"path":"optional-content/9028db3d00a5e079f2786d680c4de76e6d23737e2cff3da26d1c12020a87c9e2.json","sha256":"9028db3d00a5e079f2786d680c4de76e6d23737e2cff3da26d1c12020a87c9e2","size":35040,"mime":"application/json"},{"path":"optional-content/645e02f4bc84c90bc2246dd6aae8a5ba9f3bc4b97a366a121fce88892018cbc8.json","sha256":"645e02f4bc84c90bc2246dd6aae8a5ba9f3bc4b97a366a121fce88892018cbc8","size":34862,"mime":"application/json"},{"path":"optional-content/88d03132f6af61e838768d86048cb61e8f4e633a3e6bec3aca819c366bdc6e20.json","sha256":"88d03132f6af61e838768d86048cb61e8f4e633a3e6bec3aca819c366bdc6e20","size":34964,"mime":"application/json"},{"path":"optional-content/e6e5fcdbb29f03033282d35ea786d64b32ae8a22d006065660ca5e19c840de39.json","sha256":"e6e5fcdbb29f03033282d35ea786d64b32ae8a22d006065660ca5e19c840de39","size":35686,"mime":"application/json"},{"path":"optional-content/86776eff667c5d9113417ec452cc036092e0714663659adb805dceed960063e8.json","sha256":"86776eff667c5d9113417ec452cc036092e0714663659adb805dceed960063e8","size":36331,"mime":"application/json"},{"path":"optional-content/297ae9377761c71a4b2fb11b99be35062ff243ef5c960fbd5b3493c382567558.json","sha256":"297ae9377761c71a4b2fb11b99be35062ff243ef5c960fbd5b3493c382567558","size":35120,"mime":"application/json"},{"path":"optional-content/cc62c1d4cfc4203b626aa09b773590448abe2c2c4495d53310b23222d026c4c4.json","sha256":"cc62c1d4cfc4203b626aa09b773590448abe2c2c4495d53310b23222d026c4c4","size":35260,"mime":"application/json"},{"path":"optional-content/a87877e07654f335811595f3661f99c3401ee15aa31e03d5979234345e3b353f.json","sha256":"a87877e07654f335811595f3661f99c3401ee15aa31e03d5979234345e3b353f","size":35873,"mime":"application/json"},{"path":"art/story-scenes-es/B2-2-es-career-call-portrait.webp","sha256":"270652d0fb62be2b27a52c2e8008ab6f46827ba976ba30b6cdf61b9e7a7079b4","size":129056,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-career-investment-portrait.webp","sha256":"14d5fd3014752dc5b2c9bc796c2c7d3c67f579f788758203a617df215f12e048","size":144950,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-career-negotiation-portrait.webp","sha256":"e5a30f967328c6e20f1560a31d54765837ebf66c72f0eca40334e23506b6c828","size":134194,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-career-tech-portrait.webp","sha256":"fe116629a35bad5d9bd6446abe7f6e2ee8437aaa2ef5a5a09cedcbe259e4d046","size":132468,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-everyday-bikelane-portrait.webp","sha256":"1d44463633a08dd8d44777123503a6d8d093ed0c001ebdc04481d444574a766b","size":217440,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-everyday-debate-portrait.webp","sha256":"eb20682e5d48c5563794e03496f80428d12857d51c63db228d99ae25aff7bf3e","size":186166,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-everyday-museum-portrait.webp","sha256":"4a9ec619b4f21f11f7d0a93b1bed7ee414f5490534ebba1f9ef3da6be19b336a","size":181924,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-everyday-square-portrait.webp","sha256":"be0728f0e197b69e88c74d99ce856020a85301057b1bcdab98203f1c4ac84699","size":229096,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-exam-g-b2-4-portrait.webp","sha256":"45bd71c782b7760255795fe27da162f0a26cef0f2a96bea696ce1c0c86d8be49","size":183242,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-exam-g-b2-5-portrait.webp","sha256":"115c2234093859a4611c3df3a6b899b78a088a87d7f97db99fa9d758e0a27acc","size":148094,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-exam-g-b2-6-portrait.webp","sha256":"ab3791060856389bf4d476a968096ac8e8ed55770618015423bab2aead9fc99e","size":178228,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-exam-g-b2-8-portrait.webp","sha256":"76aa2c4d0906833841e89340c9390be26d19ebe244f09c1bae77729f5bc05161","size":177864,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-exam-g-b2-9-portrait.webp","sha256":"62f7f9d10b4155c3efa2173b165d23fb6ea27427319e07c104fd167435b48fe6","size":177590,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-immigration-g-b2-4-portrait.webp","sha256":"580a7e5a54d9e17a035296de9f675b135343fc828e21eaa8da6805297b9d9362","size":197626,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-immigration-g-b2-5-portrait.webp","sha256":"dccad663e3305a57fa1d525c2aa2c0d140330da4b732eb421f86ffdf5ec63e20","size":169700,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-immigration-g-b2-6-portrait.webp","sha256":"01d6f55847a504b4fc149d90dba5460a33ca2ea76940fd8456a969b75ba9ca31","size":133550,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-immigration-g-b2-8-portrait.webp","sha256":"3a078b26d38adae6d207451287fc9c21c180f3c979c192d4608b395145238d7b","size":202252,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-immigration-g-b2-9-portrait.webp","sha256":"fa7726157cd65e0106c6c8be3816d1c80d741e07b94ab1c6573032581dd0a5db","size":188994,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-shared-monday-portrait.webp","sha256":"13f6644cb21c6eb25bc2dfd74ee12270e85fde605a7eb52b9404764e44f5d66a","size":74878,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-travel-coast-portrait.webp","sha256":"4061ac7b8134b91075a64e96b7795744d4c2dd2ace40278852e9e336b24258dd","size":209768,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-travel-refuge-portrait.webp","sha256":"a29721ea046f9bce562cd86a2eab950862555e95b955217e8431bd027c74e43c","size":195204,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-travel-restored-portrait.webp","sha256":"37b90efc633658a25c476bb0f1719ebf757a57e1f8b2040ea6c59ebfc59cd33e","size":226728,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-travel-storm-portrait.webp","sha256":"f256b49c81539c60772b94dc12b7c262abbf42fa85343dfb6d321be71bb16952","size":213710,"mime":"image/webp"},{"path":"art/story-scenes-es/B2-2-es-travel-warning-portrait.webp","sha256":"c7d860d5c6d7975803ffdaf82745ae34de0a6c007684c41f5ced98f2c7d661d9","size":257672,"mime":"image/webp"},{"path":"optional-content/18e08920897ac7617f06a6e7c7f2f4386eed6f7e41e3f84bee235ba84e2bfd37.json","sha256":"18e08920897ac7617f06a6e7c7f2f4386eed6f7e41e3f84bee235ba84e2bfd37","size":39775,"mime":"application/json"},{"path":"optional-content/e09286a2b44d5625a1b6884d5aeb809cb0e47ff0954fc360dd74c473d08126ee.json","sha256":"e09286a2b44d5625a1b6884d5aeb809cb0e47ff0954fc360dd74c473d08126ee","size":42210,"mime":"application/json"},{"path":"optional-content/1e9f66faff6b9993dcfb8ea81c8bd828a4b2b3d2d43f3723d61984b13b0237d7.json","sha256":"1e9f66faff6b9993dcfb8ea81c8bd828a4b2b3d2d43f3723d61984b13b0237d7","size":42306,"mime":"application/json"},{"path":"optional-content/a308277ac8fdb13bed6a2d6a4a281ee26ab957955849e8b117f62033a65e210f.json","sha256":"a308277ac8fdb13bed6a2d6a4a281ee26ab957955849e8b117f62033a65e210f","size":43567,"mime":"application/json"},{"path":"optional-content/d5f04b289241c1e11a82d52168973cd22c1e300c7805a8ed2f20fc7aeb9b8291.json","sha256":"d5f04b289241c1e11a82d52168973cd22c1e300c7805a8ed2f20fc7aeb9b8291","size":40571,"mime":"application/json"},{"path":"optional-content/4017f85a79d308f31739c839d7c6de5fb8ce86e4ca714c88de1420269d6538d1.json","sha256":"4017f85a79d308f31739c839d7c6de5fb8ce86e4ca714c88de1420269d6538d1","size":42248,"mime":"application/json"},{"path":"optional-content/86e702637f903afed1025c458fba2338e1494f31115bce3c05d19e4bd2288a59.json","sha256":"86e702637f903afed1025c458fba2338e1494f31115bce3c05d19e4bd2288a59","size":41720,"mime":"application/json"},{"path":"optional-content/f8be78520190f3cb2eeb678ab97c446e361348fb7ba7a54d95e66734d0726f32.json","sha256":"f8be78520190f3cb2eeb678ab97c446e361348fb7ba7a54d95e66734d0726f32","size":40665,"mime":"application/json"},{"path":"optional-content/439a2abc0e9b289f9c5fccaf8c16a529ac02d9717b9f9bd8cbeaae4333c63794.json","sha256":"439a2abc0e9b289f9c5fccaf8c16a529ac02d9717b9f9bd8cbeaae4333c63794","size":42785,"mime":"application/json"},{"path":"optional-content/fb0305805fcd3ce74c4d81b9f04d0553f5203db7aa6060f8042b8a241ead689d.json","sha256":"fb0305805fcd3ce74c4d81b9f04d0553f5203db7aa6060f8042b8a241ead689d","size":41873,"mime":"application/json"},{"path":"optional-content/ba1e14006904fccb92e95ea9c402d94008921e207bdb1568687c402189897079.json","sha256":"ba1e14006904fccb92e95ea9c402d94008921e207bdb1568687c402189897079","size":42069,"mime":"application/json"},{"path":"optional-content/b4b815e705fc0febf3dc0da0b1bf9975fa0a539a2b13436983aa0d8aa29b8bb0.json","sha256":"b4b815e705fc0febf3dc0da0b1bf9975fa0a539a2b13436983aa0d8aa29b8bb0","size":41279,"mime":"application/json"},{"path":"optional-content/65add0bd04a68d214b7161526585c7433885e4894c98d1678cf889988d751f83.json","sha256":"65add0bd04a68d214b7161526585c7433885e4894c98d1678cf889988d751f83","size":40526,"mime":"application/json"},{"path":"optional-content/cae25b336fcfc8f61025e12b941a065176c13ac7460a9e603b524ed23a1d1397.json","sha256":"cae25b336fcfc8f61025e12b941a065176c13ac7460a9e603b524ed23a1d1397","size":41862,"mime":"application/json"},{"path":"optional-content/8cc25b0b6c96820d32b4d54947e185e6a5c982b26ee1d8971d76b6729a589ea9.json","sha256":"8cc25b0b6c96820d32b4d54947e185e6a5c982b26ee1d8971d76b6729a589ea9","size":42334,"mime":"application/json"},{"path":"optional-content/fc081053ea0876f2216038fe4f4890f088c20c328ab75e54fc765807b41defde.json","sha256":"fc081053ea0876f2216038fe4f4890f088c20c328ab75e54fc765807b41defde","size":43161,"mime":"application/json"},{"path":"optional-content/6dd6503b4debaa44a67ffbb32588265b526c315e42020d4b7cee90a84bebb113.json","sha256":"6dd6503b4debaa44a67ffbb32588265b526c315e42020d4b7cee90a84bebb113","size":41574,"mime":"application/json"},{"path":"optional-content/c968018fa1722c19387311334cbc907b0e502dad3db68e3542007a51683c225f.json","sha256":"c968018fa1722c19387311334cbc907b0e502dad3db68e3542007a51683c225f","size":44782,"mime":"application/json"},{"path":"optional-content/4599fe2dca6fa1c57f96c55fffcbf6c79855f07fd35cf54a086d51f6aea97417.json","sha256":"4599fe2dca6fa1c57f96c55fffcbf6c79855f07fd35cf54a086d51f6aea97417","size":43471,"mime":"application/json"},{"path":"optional-content/de5151c527507ba8aa5c1052ddc16302e6cd0be47f9547a1e02fc24b6aca3812.json","sha256":"de5151c527507ba8aa5c1052ddc16302e6cd0be47f9547a1e02fc24b6aca3812","size":43223,"mime":"application/json"},{"path":"art/story-scenes-es/C1-1-es-career-g-c1-1-portrait.webp","sha256":"5f45455fc9b9fe6d0f6d86e64c572fd96d22d92559b3d546f3897259d371e0c1","size":154272,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-career-g-c1-10-portrait.webp","sha256":"70e55c0dbf2d15262652a1834e21c344eb2d2af606996c2b9ecc12e5ac8c2c36","size":140630,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-career-g-c1-2-portrait.webp","sha256":"72270c517dfb6eefa7bb9e142979d5036cf1d44e4a32a914fb3d7d3b4a6e067b","size":147662,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-career-g-c1-7-portrait.webp","sha256":"11cb451e9c61ad7e532121ff202aaebee2c1d27cec00145319e8380a02d9c85d","size":151420,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-career-g-c1-9-portrait.webp","sha256":"e6f277d73dd7cdc68b83017ada027f0c19af631cdd7489ad1351151e52d8a4e1","size":165760,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-everyday-g-c1-1-portrait.webp","sha256":"49704506f0118dd0686c0796dbf4e4a2657550f5e6da737778ac566b20852c7b","size":215772,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-everyday-g-c1-10-portrait.webp","sha256":"351ceb28353ecb70df144374677e6fa9b4a135b6a84e6eef22e73c896d6f232b","size":185284,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-everyday-g-c1-2-portrait.webp","sha256":"6d2106c78c1ad92c6f912300686971f45086431aef9afdd5d4cc62b13e750a78","size":180494,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-everyday-g-c1-7-portrait.webp","sha256":"4a6d9a63b2a404ca25dbc45c33fb09b4f6e6af91f2c726751c616027075b9baa","size":203956,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-everyday-g-c1-9-portrait.webp","sha256":"e60090e21e26b3a1cffe74b94bf071707ce67bb510980505435ad55ce33f54f3","size":188442,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-exam-ethical-debate-portrait.webp","sha256":"b888687ec0edc45cbdb91b167ab0d4155f89f15bb7d6aa5ed2342cf57e24f9e9","size":124400,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-exam-experiment-delay-portrait.webp","sha256":"9533b4dc4cff43e009d0c154ac630eeb07c56b2ba8c83421a06187391181a563","size":143904,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-exam-missing-ending-portrait.webp","sha256":"5ff0e481a1cdd091daed0380bac72698f0c479acaa409ad0d99a876551be11c2","size":155172,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-exam-research-objections-portrait.webp","sha256":"25faa1f4195ca2bd63ba1fa58aa26b442b64f92714a0895340b6637db46e2bb9","size":136230,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-immigration-community-library-portrait.webp","sha256":"438b5867c715e1d0e8ad6b6691c4ebdc77cb2e7fa52eb63c7b7d95f2a1748cfb","size":175358,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-immigration-lost-invitation-portrait.webp","sha256":"751d01a9f65fb7a9af1de9efb4b5479f6d3340a821410b94e36736e1f80578ee","size":179264,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-immigration-new-neighbors-portrait.webp","sha256":"0230d97db81695bef63105c235a6196144f36856fa5bf936f9d795b81dc6e25e","size":175962,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-immigration-welcome-day-portrait.webp","sha256":"621c266ab6dba4d7d1a7963b3a8e82e1287f3b3cdf1e25e04436661b010860c3","size":187328,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-revisar-la-investigacion-portrait.webp","sha256":"370dbbf634f8393c839350ae11c3e512eb3686b66c052d6a7d88d744dd9d48ff","size":164752,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-travel-g-c1-1-portrait.webp","sha256":"0110877779e57e0648c0fa4d327ebb9128c0f985725bdab5e49ad6b6d94a1a53","size":154088,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-travel-g-c1-10-portrait.webp","sha256":"b88af3ae9194223fc39fca46774b052143e4de04418610f595be6dc57b0b89a4","size":218966,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-travel-g-c1-2-portrait.webp","sha256":"bc1f29209e6786c9060e981ec4f6263d6a5eabc90d7200bbd3156038b33317ef","size":159668,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-travel-g-c1-7-portrait.webp","sha256":"6c22d3c28c08ab45dfbc052bc9622eb436f999a24c969f6e856b55b90d78028c","size":157540,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-travel-g-c1-9-portrait.webp","sha256":"864efb7fbd5240f0c3bf2bf04f82c5abfd0210563d704f605b0cb0abdbf37b5a","size":216208,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-1-es-waiting-for-decision-portrait.webp","sha256":"9fd46260ad8ce46e236132050dbeb35c314257a19aae1e6bcdcd5aec3b2bfa92","size":99922,"mime":"image/webp"},{"path":"optional-content/97dbfb9879fb825a8e76434d973cd2429107d56b32285dd9ac2e12540cdc4351.json","sha256":"97dbfb9879fb825a8e76434d973cd2429107d56b32285dd9ac2e12540cdc4351","size":41746,"mime":"application/json"},{"path":"optional-content/073affb3b4eee40a77ef6a076244297b16ac5691d2bc056726ccd99648f024d2.json","sha256":"073affb3b4eee40a77ef6a076244297b16ac5691d2bc056726ccd99648f024d2","size":42017,"mime":"application/json"},{"path":"optional-content/db39e6da27a74b8e1ad400a65ccb3d59d4f5fac682fe6dbe9ef7a6b5c4cf7fd9.json","sha256":"db39e6da27a74b8e1ad400a65ccb3d59d4f5fac682fe6dbe9ef7a6b5c4cf7fd9","size":42132,"mime":"application/json"},{"path":"optional-content/35de093d19d219035d076933ba554bb8854a17c3a8b36f4bf4ff214fe5bda125.json","sha256":"35de093d19d219035d076933ba554bb8854a17c3a8b36f4bf4ff214fe5bda125","size":40791,"mime":"application/json"},{"path":"optional-content/0fb9fd99db332700500fd239f9f8b903acc6be4ae895aaebb9913358fc6d3b6a.json","sha256":"0fb9fd99db332700500fd239f9f8b903acc6be4ae895aaebb9913358fc6d3b6a","size":41891,"mime":"application/json"},{"path":"optional-content/868a84785272b703ed0d657fdd36779a0c223d6a74c6efae8a7127a7ef11ef04.json","sha256":"868a84785272b703ed0d657fdd36779a0c223d6a74c6efae8a7127a7ef11ef04","size":41493,"mime":"application/json"},{"path":"optional-content/89d2e15c462719fa6082b8814b46d17a8e8e71d0d6119f33bb85ebca8f18374b.json","sha256":"89d2e15c462719fa6082b8814b46d17a8e8e71d0d6119f33bb85ebca8f18374b","size":40072,"mime":"application/json"},{"path":"optional-content/049e6dada5a1a3d3f076434d09233c040ec36326d95a680c3f135f2b52eead61.json","sha256":"049e6dada5a1a3d3f076434d09233c040ec36326d95a680c3f135f2b52eead61","size":41157,"mime":"application/json"},{"path":"optional-content/544274e4639fae654f4fe85097ef9c2c2477d53d22e3d0a456cc0b992baa5bec.json","sha256":"544274e4639fae654f4fe85097ef9c2c2477d53d22e3d0a456cc0b992baa5bec","size":41973,"mime":"application/json"},{"path":"optional-content/6773533f52f6d777bd96867c5c3306705a14d0c8b365945b64c2450450f5e748.json","sha256":"6773533f52f6d777bd96867c5c3306705a14d0c8b365945b64c2450450f5e748","size":42080,"mime":"application/json"},{"path":"optional-content/f72f215c847026346a4b3c46e9ccb39b936c33a8791a0cc3720b5e25ce494a30.json","sha256":"f72f215c847026346a4b3c46e9ccb39b936c33a8791a0cc3720b5e25ce494a30","size":41150,"mime":"application/json"},{"path":"optional-content/8388cd0b94ed8a23f37bfceb6657931f01eb5ebd0d0a48fb407847306a8358db.json","sha256":"8388cd0b94ed8a23f37bfceb6657931f01eb5ebd0d0a48fb407847306a8358db","size":42713,"mime":"application/json"},{"path":"optional-content/d3963c25a7b277a2bbd2fde176cc3d75bf64ad60dace5cc7bc3ed43ecdbc3840.json","sha256":"d3963c25a7b277a2bbd2fde176cc3d75bf64ad60dace5cc7bc3ed43ecdbc3840","size":42152,"mime":"application/json"},{"path":"optional-content/9f3bef9ed56ef74ecba2c5a3ff8b444f0757f526c2369923f83c20c2a83cd082.json","sha256":"9f3bef9ed56ef74ecba2c5a3ff8b444f0757f526c2369923f83c20c2a83cd082","size":42129,"mime":"application/json"},{"path":"optional-content/f065bc00795c27d9b36972a69e9decfe3a87447e5b400ffb327b9c75ffc4fb98.json","sha256":"f065bc00795c27d9b36972a69e9decfe3a87447e5b400ffb327b9c75ffc4fb98","size":41344,"mime":"application/json"},{"path":"optional-content/b23de1e64b6ab8f6044c9b6366860732273566a82612ac49284cf4ed39053be3.json","sha256":"b23de1e64b6ab8f6044c9b6366860732273566a82612ac49284cf4ed39053be3","size":41572,"mime":"application/json"},{"path":"optional-content/b255d90de3ee581677681e27602e3881f5c9f4729940a6fc11d11bb3d1b2fa65.json","sha256":"b255d90de3ee581677681e27602e3881f5c9f4729940a6fc11d11bb3d1b2fa65","size":43508,"mime":"application/json"},{"path":"optional-content/4f3ba2032065072bc7be84e25feca647d355562a77e77333727ad99997ed3436.json","sha256":"4f3ba2032065072bc7be84e25feca647d355562a77e77333727ad99997ed3436","size":44438,"mime":"application/json"},{"path":"optional-content/db4a54ea6ff9baec102a70983c74cafb81328a33ab213b2e96b6929002b43531.json","sha256":"db4a54ea6ff9baec102a70983c74cafb81328a33ab213b2e96b6929002b43531","size":42911,"mime":"application/json"},{"path":"optional-content/eeef45eab273f02bd456355f41d9ebc25f7ce0fb8d6df5b79a218b1e0fc38b78.json","sha256":"eeef45eab273f02bd456355f41d9ebc25f7ce0fb8d6df5b79a218b1e0fc38b78","size":44291,"mime":"application/json"},{"path":"art/story-scenes-es/C1-2-es-career-g-c1-3-portrait.webp","sha256":"52cdca2d7e762fa9a24001c814a7dbb0449420e40816ae7e23cf20cf9b264e2c","size":106612,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-career-g-c1-4-portrait.webp","sha256":"81911e9f3432e0ac80167298876fcbd357418fa97da6aa51c784f7ae90e8cb07","size":158360,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-career-g-c1-5-portrait.webp","sha256":"18e06918036ca5b3e77820c6d424b49947d2ed150fcc4f6e4562c738a6fce9d4","size":153860,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-career-g-c1-6-portrait.webp","sha256":"d63bc2c19b1f48665f2d76682b6fad31e1723af5447b9e728a29f784c0fbc1c2","size":161368,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-career-g-c1-8-portrait.webp","sha256":"f1b5b1209a9b94070ae11322974995775aa673f012a644910a830de2e2af3a38","size":148064,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-everyday-g-c1-3-portrait.webp","sha256":"ec1ca8af9cfe752fce452077b9dc6d1a7ada802d2394f6942e83dc14f49f6e04","size":189554,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-everyday-g-c1-4-portrait.webp","sha256":"5228359fda7994cd7994e5e0a337d7b62c10014184b1c5223489f4fab9efe57a","size":150000,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-everyday-g-c1-5-portrait.webp","sha256":"ef02fab3826f02999c9dcdd2c390312bf401a90d6c6c28ac2ad8e24ab934a1a5","size":153256,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-everyday-g-c1-6-portrait.webp","sha256":"6b04d74b9fc537ff68fa8eefae19255714897ebfc5bd6f1a716018b049e7b594","size":173788,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-everyday-g-c1-8-portrait.webp","sha256":"e93ab2b1cfec41cb256b21972cdca48756b57c468b7a0c35c9acad9a575e0f90","size":190190,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-exam-classroom-switch-portrait.webp","sha256":"fa718bf48357bf498f9426e635d92ffdd653e3c9f03a427899d378573abbd292","size":149474,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-exam-email-professor-portrait.webp","sha256":"ee5019de0f68bc0f2cf597693101ed70da0e69653fb80efdd82b99afd7cd2727","size":128998,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-exam-rehearsal-mistake-portrait.webp","sha256":"369801dd10e11e32b591170d3968e444435541d64f0c7c8e38b476bb407e2e18","size":131084,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-exam-study-results-portrait.webp","sha256":"9e39be113d5ef5e78d593e7edaa997b2ebbbff67e063eefcb1e652f8469d29fd","size":151198,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-identidad-y-diversidad-portrait.webp","sha256":"f875b8fb4a2580954f8790a56c69119cf999939fda5e05f721ebe35ae2c99fd9","size":176266,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-immigration-center-email-portrait.webp","sha256":"fa5dec8eb8a7198d9016a78bf8af2d3c6edbee2d9bd2e3075832baaa0c9533a3","size":169596,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-immigration-project-proposal-portrait.webp","sha256":"bbc39f5940508f93a8ab3af26d15234480b668bb590bb22a4ab69d0a637693d6","size":162410,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-immigration-welcome-misunderstanding-portrait.webp","sha256":"bfea62e5e7beba4191d443ad1a7cc8efee908e11fe8415261cd1c49d12f02011","size":174886,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-immigration-workshop-room-portrait.webp","sha256":"ce860aa85f492d92c3c1b9455783700e3184a2046bedfbabd9a4b08c689b1b81","size":136092,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-revisar-la-tesis-portrait.webp","sha256":"ed49942a720e6476d0e3fd8a0ecb316840a9fa69c180e3c239fb3d0fb9e84a81","size":138164,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-travel-g-c1-3-portrait.webp","sha256":"5bc9f5f4e194e35a8e299cf55a37755aaa165237e58c68ec5bdacc5efe03559a","size":171808,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-travel-g-c1-4-portrait.webp","sha256":"7b680663720c69b0c5dad4747208f51a882fce3cc35c5e7b03e0800029dab741","size":146762,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-travel-g-c1-5-portrait.webp","sha256":"f54cbcd647bec87b84c720bcd749e5e40709eeedfe26df6c8e639a04f1e273bb","size":143846,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-travel-g-c1-6-portrait.webp","sha256":"585edf5dc72f9829c0d3776c7fb8070a6b79644691fa746fe352ecfa54cdb8e4","size":191716,"mime":"image/webp"},{"path":"art/story-scenes-es/C1-2-es-travel-g-c1-8-portrait.webp","sha256":"87b1715fd463444148c719309b646da944c4e93dae99b18037590f230376dbd0","size":184992,"mime":"image/webp"}];
const optionalLookup = new Map(OPTIONAL_ASSETS.map(a=>{
  const u=new URL(a.path,PAGE_URL);
  return [u.origin+u.pathname,Object.freeze({...a,url:u.href})];
}));
const optionalRoot = new URL('optional-content/',PAGE_URL);
const optionalInflight = new Map();
let optionalCommitTail = Promise.resolve();
const optionalKey=a=>new URL('optional-content/.verified-cache-v1/'+a.sha256+'-'+a.size+'.'+(a.mime==='application/json'?'json':'webp'),PAGE_URL).href;
function optionalRoute(req){
  let u; try{u=new URL(req.url)}catch(_){return null}
  if(u.origin!==optionalRoot.origin)return null;
  const a=optionalLookup.get(u.origin+u.pathname);
  const knownPrefix=u.pathname===optionalRoot.pathname.slice(0,-1)||u.pathname.startsWith(optionalRoot.pathname);
  if(!a&&!knownPrefix)return null;
  if(!a||req.method!=='GET'||req.mode==='navigate'||req.headers.has('range')||u.search||u.hash||u.href!==a.url)
    return Promise.resolve(Response.error());
  return optionalAssetResponse(a);
}
async function optionalVerifiedBytes(res,a,network){
  if(!res||res.status!==200||!res.body||(network&&(res.redirected||res.url!==a.url)))throw Error('Optional HTTP mismatch');
  const type=(res.headers.get('Content-Type')||'').split(';')[0].trim().toLowerCase();
  if(type!==a.mime)throw Error('Optional MIME mismatch');
  if(!Number.isSafeInteger(a.size)||a.size<1||a.size>(a.mime==='application/json'?128*1024:512*1024))throw Error('Optional size cap');
  const reader=res.body.getReader(), out=new Uint8Array(a.size);let at=0;
  try{
    for(;;){
      const {done,value}=await reader.read();if(done)break;
      if(!value||at+value.byteLength>a.size)throw Error('Optional body too large');
      out.set(value,at);at+=value.byteLength;
    }
    if(at!==a.size)throw Error('Optional body truncated');
    const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',out))].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(hash!==a.sha256)throw Error('Optional digest mismatch');
    return out;
  }finally{reader.cancel().catch(()=>{});}
}
function optionalCleanResponse(bytes,a){
  // New response contains only the validated decoded bytes, no stale content-encoding.
  return new Response(bytes,{status:200,headers:{'Content-Type':a.mime,'Content-Length':String(a.size),'Cache-Control':'public, max-age=31536000, immutable'}});
}
async function optionalSaveBounded(cache,key,response){
  const job=optionalCommitTail.catch(()=>{}).then(async()=>{
    // Synthetic keys prevent old optional bytes shadowing existing global cacheFirst() art.
    const entries=await cache.keys();let sum=0,valid=[];
    const keyPrefix=new URL('optional-content/.verified-cache-v1/',PAGE_URL).href;
    for(const r of entries){
      const u=r.url;
      const suffix=u.startsWith(keyPrefix)?u.slice(keyPrefix.length):'';
      const m=/^[a-f0-9]{64}-([1-9][0-9]*)\.(json|webp)$/.exec(suffix);
      const size=m&&Number(m[1]);
      if(!m||!Number.isSafeInteger(size)||size>(m[2]==='json'?128*1024:512*1024)){
        if(!await cache.delete(r))throw Error('Optional cache cleanup failed');continue;
      }
      if(r.url===key)continue;
      valid.push({r,size});sum+=size;
    }
    // Cache.keys iteration is insertion order. This is bounded FIFO, not claimed LRU.
    const incoming=Number(/-([1-9][0-9]*)\.(?:json|webp)$/.exec(key)?.[1]);
    if(!Number.isSafeInteger(incoming))throw Error('Invalid cache key');
    let count=valid.length;
    for(const x of valid){
      if(sum+incoming<=OPTIONAL_MAX_BYTES&&count+1<=OPTIONAL_MAX_ENTRIES)break;
      if(!await cache.delete(x.r))throw Error('Optional cache cleanup failed');
      sum-=x.size;count--;
    }
    if(sum+incoming>OPTIONAL_MAX_BYTES||count+1>OPTIONAL_MAX_ENTRIES)throw Error('Optional cache cap');
    await cache.put(key,response);
  });
  optionalCommitTail=job.catch(()=>{});return job;
}
async function optionalLoad(a){
  const key=optionalKey(a);let cache=null;
  try{cache=await caches.open(OPTIONAL_CACHE);}catch(_){}
  if(cache){
    try{
      const hit=await cache.match(key);
      if(hit){try{return optionalCleanResponse(await optionalVerifiedBytes(hit,a,false),a);}
        catch(_){await cache.delete(key);}}
    }catch(_){}
  }
  const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
  try{
    const res=await fetch(new Request(a.url,{credentials:'omit',cache:'no-store',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal}));
    const bytes=await optionalVerifiedBytes(res,a,true), clean=optionalCleanResponse(bytes,a);
    if(cache){try{await optionalSaveBounded(cache,key,clean.clone());}catch(_){}}
    return clean;
  }catch(_){return Response.error();}
  finally{clearTimeout(timer);}
}
function optionalAssetResponse(a){
  const key=optionalKey(a);
  let p=optionalInflight.get(key);
  if(!p){p=optionalLoad(a);optionalInflight.set(key,p);p.finally(()=>{if(optionalInflight.get(key)===p)optionalInflight.delete(key);}).catch(()=>{});}
  return p.then(r=>r.clone(),()=>Response.error());
}


self.addEventListener('fetch', (e) => {
  const optional=optionalRoute(e.request);
  if(optional){e.respondWith(optional);return;}
  if (e.request.mode === 'navigate') {
    if (!isCanonicalPage(e.request.url)) return;
    e.respondWith(pageOpen(e));
    return;
  }
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const requiredArt = requiredReleaseAsset(url);
  if (requiredArt) { e.respondWith(requiredArtCacheFirst(requiredArt)); return; }
  if (url.origin === self.location.origin) {
    // game art and app images: cache-first, filled on first use (the files never change under one name)
    if (AUDIO_RE.test(url.pathname)) { e.respondWith(audioCacheFirst(e.request)); return; }
    if (MANIFEST_RE.test(url.pathname)) { e.respondWith(networkFirst(e.request)); return; }
    if (GAMES_RE.test(url.pathname)) { e.respondWith(staleWhileRevalidate(e)); return; }
    if (VENDOR_RE.test(url.pathname)) { e.respondWith(cacheFirst(e.request)); return; }
    if (/\/fonts\/[^/]+\.woff2$/.test(url.pathname) || ART_RE.test(url.pathname) || PATH_RE.test(url.pathname) || IMG_RE.test(url.pathname)) e.respondWith(cacheFirst(e.request));
    return;
  }
  if (STATIC_HOSTS.includes(url.hostname) || url.href.startsWith(FIREBASE_SDK)) {
    e.respondWith(cacheFirst(e.request));
  } else if (url.hostname === FONT_CSS_HOST) {
    e.respondWith(staleWhileRevalidate(e));
  }
});

/* ---------- Phone notifications (2026-11-15): fe-notify sends {title, body, go, k, id, tag, icon, image}, encrypted for this phone ----------
   icon / image = FE in a goal outfit (notif/<name>-icon.png, notif/<name>-wide.jpg, next to this file; 2026-11-16, FE since 2026-11-19).
   The tap opens the app on the right screen: an open app gets a 'notif-go' message, otherwise the page opens with #n=<go>. */
const NOTIF_ROADS = ['https://notify.thefeschool.com', 'https://fe-notify.farinrasuli.workers.dev'];
async function notifOpened(data){
  // The counter is incremented on the server. Find a working route with a read, then send the tap only once.
  for(const base of NOTIF_ROADS){
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 4000);
    let ready = false;
    try {
      const response = await fetch(base + '/health', {signal: controller.signal});
      if(response.ok){ const health = await response.json(); ready = health.ok && health.service === 'fe-notify'; }
    } catch(e) {}
    finally { clearTimeout(timer); }
    if(ready){
      const opened = new AbortController(), deadline = setTimeout(() => opened.abort(), 4000);
      try { await fetch(base + '/opened', {method:'POST', headers:{'Content-Type':'text/plain'}, body:JSON.stringify({k:data.k, id:data.id}), signal:opened.signal}); }
      catch(e) {}
      finally { clearTimeout(deadline); }
      return;
    }
  }
}
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {body: e.data ? e.data.text() : ''}; }
  const rtl = /[؀-ۿ]/.test((d.title || '') + (d.body || ''));
  e.waitUntil(self.registration.showNotification(d.title || 'FEschool', {
    body: d.body || '', icon: d.icon || 'icon-180.png', image: d.image || undefined, tag: d.tag || undefined, renotify: !!d.tag, dir: rtl ? 'rtl' : 'auto',
    data: {go: d.go || '', k: d.k || '', id: d.id || ''}
  }));
});
/* Cafe Bazaar app (2026-12-03): the Bazaar build opens the page with ?store=bazaar, and that page says so here (message fe-store).
   A notification tapped while no app window is open then opens the page with ?store=bazaar too, so the Bazaar view (no membership or
   course buying) holds there. Kept in IndexedDB, which the cache clean-up on each update leaves alone (one origin: the English and
   Spanish workers share it); refreshed at every Bazaar open, forgotten after 60 days. A browser page never sets it. */
const STORE_DB = 'fe-sw-store', STORE_TTL = 60 * 86400000;
function storeKv(mode, fn) {
  return new Promise((ok, no) => {
    const r = indexedDB.open(STORE_DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
  }).then((db) => new Promise((ok) => {
    const t = db.transaction('kv', mode), req = fn(t.objectStore('kv'));
    t.oncomplete = () => { db.close(); ok(req ? req.result : undefined); };
    t.onerror = t.onabort = () => { db.close(); ok(undefined); };
  })).catch(() => undefined);
}
function storeQuery() {
  return storeKv('readonly', (st) => st.get('store')).then((v) => (v && v.store === 'bazaar' && Date.now() - (Number(v.at) || 0) < STORE_TTL ? '?store=bazaar' : ''));
}
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'fe-store' && d.store === 'bazaar') e.waitUntil(storeKv('readwrite', (st) => st.put({store: 'bazaar', at: Date.now()}, 'store')));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const d = e.notification.data || {};
  const page = self.registration.scope;   // this worker's scope is the app page itself
  e.waitUntil(notifOpened(d));
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({type: 'window', includeUncontrolled: true});
    const open = wins.find((c) => c.url.split('#')[0].split('?')[0] === page.split('?')[0]);
    if (open) { open.postMessage({type: 'notif-go', go: d.go}); return open.focus(); }
    return self.clients.openWindow(page + (await storeQuery()) + (d.go ? '#n=' + encodeURIComponent(d.go) : ''));   // + ?store=bazaar in the Bazaar app
  })());
});
