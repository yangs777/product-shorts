const EN = document.documentElement.lang === 'en', T = (ko, en) => (EN ? en : ko);
const B = EN ? '../' : '';
const API = 'https://ixixqkqviounmfyphlqv.supabase.co', KEY = 'sb_publishable_FOa5XEADnq9gl5Z2sLHcoA_TtRXDCf8';
const rpc = async (name, body) => {
  const r = await fetch(`${API}/rest/v1/rpc/${name}`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error('http ' + r.status);
  return r.json();
};

/* films: silent and playing only while on screen, sound on tap */
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting: on }) => {
  if (!on) { v.pause(); if (!v.muted) quiet(v); return; }
  if (!v.src) v.src = v.dataset.src;
  if (!calm) v.play().catch(() => {});
}), { threshold: 0.35 });
const quiet = (v) => { v.muted = true; v.closest('.scr').classList.remove('on'); v.nextElementSibling.textContent = T('소리 켜기', 'Sound on'); };
document.querySelectorAll('.scr').forEach((f) => {
  const v = document.createElement('video'), b = document.createElement('button');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `${B}v/${f.dataset.v}.jpg` });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.src = `${B}v/${f.dataset.v}.mp4`;
  b.type = 'button'; b.textContent = T('소리 켜기', 'Sound on');
  b.onclick = () => {
    if (!v.muted) return quiet(v);
    document.querySelectorAll('.scr.on video').forEach(quiet);
    if (!v.src) v.src = v.dataset.src;
    v.muted = false; v.currentTime = 0; v.play(); f.classList.add('on'); b.textContent = T('소리 끄기', 'Sound off');
  };
  const w = document.createElement('div'); w.className = 'pic'; w.append(v, b); f.prepend(w); seen.observe(v);
});

/* where the visit came from: counted per day and search word, nothing about the person */
const q = new URLSearchParams(location.search), host = document.referrer && new URL(document.referrer).hostname;
const src = q.get('from') || (q.get('n_media') ? 'ad' : '') || q.get('utm_source') || (host && host !== location.hostname ? host : '') || 'direct', kw = q.get('n_query') || q.get('n_keyword') || q.get('utm_term') || '';
if (!sessionStorage.src) { sessionStorage.src = src + (kw ? ' | ' + kw : ''); if (!navigator.webdriver) rpc('hit', { src, kw }).catch(() => {}); }

/* order queue: shown and agreed to before ordering, text comes from the shop's own order list */
let wait = null;
function queue(w) {
  wait = w || wait; if (!wait?.texts) return;
  const box = document.querySelector('[data-wait]'); box.hidden = false; box.classList.toggle('ready', !wait.queue); document.getElementById('waitok').hidden = !wait.queue;
  box.textContent = (EN ? wait.texts_en || {} : wait.texts)[document.getElementById('f').elements.product.value];
}

/* event places left: real numbers from the order table */
rpc('shop_info', {}).then((d) => {
  if (EN) { const open = d.en_open || q.has('try'); form.hidden = !open; document.getElementById('soon').hidden = open; if (open) document.querySelectorAll('[data-open]').forEach((e) => { e.textContent = e.dataset.open; }); if (open) queue(d.wait); return; }
  first = d.event_first || {}; if (event() || tale()) kind();
  const n = d.detail_left, g = d.extra_left, $ = (i) => document.getElementById(i);
  if (n > 0) { $('dprice').textContent = '50,000원'; $('devent').textContent = `처음 5분 50,000원, 그 뒤 100,000원. 지금 ${n}자리 남았습니다`; $('dhint').textContent = `50,000원 (${n}자리 남음), 그 뒤에는 100,000원`; }
  else { $('devent').textContent = '글자, 사진 정리, 배치 포함'; $('dhint').textContent = '100,000원'; }
  if (g > 0) $('giftleft').textContent = `먼저 신청하는 10분까지, 지금 ${g}자리 남았습니다.`; else { $('gift').remove(); $('extra').remove(); }
  queue(d.wait);
}).catch(() => {});

/* order form */
const form = document.getElementById('f'), err = document.getElementById('err'), born = performance.now(), btn = form.querySelector('.go');
const slots = document.getElementById('slots'), count = document.getElementById('count');
const NAMES = [T('앞', 'Front'), T('뒤', 'Back'), T('옆', 'Side'), T('가까이', 'Close-up'), T('사용하는 모습', 'In use')], shots = Array(60).fill(null);
/* films start from one photo; GOOD = how many we suggest */
const GOOD = { film15: 5, film45: 10, film120: 20, film180: 30, film300: 40, event60: 15, event180: 40, event300: 60 }, LEAST = { detail10: 5, event60: 10, event180: 20, event300: 30 }, good = () => GOOD[form.elements.product.value] || 5, greet = () => form.elements.product.value === 'film15' && form.elements.style.value.startsWith('신년 인사'), need = () => (tale() ? 0 : greet() && !form.elements.style.value.endsWith('가게용') ? 3 : LEAST[form.elements.product.value] || 1), event = () => form.elements.product.value.startsWith('event'), tale = () => form.elements.product.value.startsWith('tale'); let first = {}; let picked = false;

const kind = () => {
  const p = form.elements.product.value, film = p.startsWith('film'), short = p === 'film15' || p === 'film45', E = (i) => document.getElementById(i), x = E('extra');
  document.getElementById('stylebox').hidden = !film; if (x) x.hidden = !film;
  E('plegend').textContent = p === 'detail10' ? '제품 사진 5장 이상 꼭 필요해요' : T(`제품 사진 1장부터 됩니다. ${good()}장이면 더 좋아요`, `One photo is enough. ${good()} are better`);
  const ev = event(), box = E('evbox');
  if (box) {
    box.hidden = !ev; E('urlbox').hidden = E('refbox').hidden = ev;
    ['phint', 'wishhint'].forEach((i) => E(i)?.classList.remove('zh'));
    E('wishhint').textContent = ev ? '언제 어떻게 만났는지, 기억나는 여행, 꼭 넣을 말. 적어 주신 일만 자막으로 씁니다. 지어내지 않습니다.' : '크기, 들어 있는 것, 좋은 점, 빼고 싶은 말';
    if (ev && first[p]) { form.elements.ev_date.min = first[p]; E('evhint').textContent = `지금은 ${+first[p].slice(5, 7)}월 ${+first[p].slice(8, 10)}일 행사부터 됩니다. 더 급하면 카카오톡으로 물어봐 주세요.`; }
  }
  if (ev) E('plegend').textContent = `사진 ${need()}장부터 됩니다. ${good()}장이면 더 좋아요`;
  E('phint').textContent = ev ? '메신저로 받은 사진은 작아져 있습니다. 휴대폰에 있는 원본을 골라 주세요. 여러 장을 한꺼번에 골라도 됩니다. 한 줄로 이어지게 오래된 사진부터 골라 주시면 좋습니다.' : T('휴대폰 사진도 괜찮아요. 밝은 곳에서, 글자나 필터 없이 찍어 주세요. 여러 장을 한꺼번에 골라도 됩니다.', 'Phone photos are fine. Take them in good light, without text or filters. You can choose several at once.') + (p === 'detail10' ? ' 상세페이지는 10장이면 더 좋습니다.' : T(' 짧은 영상도 한 장으로 셉니다. 한 개에 30MB까지, 10개까지입니다.', ' A short clip counts as one photo: up to 30 MB each, up to 10 clips.'));
  /* upright is suggested for short videos only; for longer ones the customer picks */
  E('sizebox').hidden = p === 'detail10' || ev; E('rec').hidden = !short;
  E('sizehint').textContent = short ? T('쇼츠와 릴스에 올리는 짧은 영상은 세로를 추천합니다.', 'For Shorts, Reels and TikTok we suggest vertical.') : T('올릴 곳에 맞는 크기를 골라 주세요.', 'Choose the shape that fits where you will post it.');
  if (!picked) for (const r of form.elements.size) r.checked = short && r.value === '1080x1920';
  /* new-year greetings: one finished upright film, names and photos change */
  const gr = greet(), home = gr && need() === 3; if (box && !ev) E('refbox').hidden = E('urlbox').hidden = false; if (x && gr) x.hidden = true;
  if (gr) {
    form.elements.size.value = '1080x1920'; E('sizebox').hidden = E('refbox').hidden = true; E('urlbox').hidden = home;
    E('plegend').textContent = home ? '가족 사진 3장이 필요합니다' : '가게나 상품 사진 1장부터 3장까지 넣습니다';
    E('phint').textContent = '메신저로 받은 사진은 작아져 있습니다. 휴대폰에 있는 원본을 골라 주세요.';
    const cn = form.elements.style.value.endsWith('중국어');
    if (cn) { E('plegend').textContent = '가족 사진 3장이 필요합니다'; E('phint').textContent = '需要3张家人照片，请选手机里的原图。'; ['phint', 'wishhint'].forEach((i) => E(i).classList.add('zh')); E('wishhint').textContent = '请用中文写：收件人、寄件人、祝福语、每张照片的一句话。我们会照原样放进视频。'; }
    else E('wishhint').textContent = home ? '받는 분, 보내는 사람, 인사말, 사진마다 짧은 한마디. 적어 주신 글자 그대로 넣습니다. 예: 할머니 할아버지께, 하린이 하윤이가' : '간판에 쓸 가게 이름, 인사말, 쉬는 날과 여는 시간, 문의 방법. 적어 주신 글자 그대로 넣습니다.';
  }
  /* our-story films: an interview instead of photos */
  const tl = E('tlbox');
  if (tl) {
    const on = tale(); tl.hidden = !on; E('picbox').hidden = on;
    E('rightstext').textContent = on ? '이야기에 나오는 분께 영상으로 만들어도 되는지 확인했습니다. 깜짝 선물이라 아직 말하지 못했다면 실명 대신 별명으로 신청합니다. 만 14세 미만은 보호자가 신청합니다.' : '보내는 사진을 영상과 그림에 써도 됩니다.';
    E('agreewhat').textContent = on ? '적어 준 이야기' : '제품 자료';
    if (on) {
      E('sizebox').hidden = E('urlbox').hidden = E('refbox').hidden = true; E('wishhint').textContent = '빼야 할 이야기, 원하는 분위기, 그 밖에 하실 말씀. 없으면 비워 두세요.';
      if (first[p]) { form.elements.tl_day.min = first[p]; E('tlhint').textContent = `정해진 날이 없으면 비워 두세요. 지금은 ${+first[p].slice(5, 7)}월 ${+first[p].slice(8, 10)}일부터 맞출 수 있습니다.`; }
    }
  }
  E('own').hidden = form.elements.size.value !== 'own' || !!tl && tale(); draw();
  queue();
};
form.addEventListener('change', (e) => { if (e.target.name === 'size') picked = true; if (['product', 'size', 'style'].includes(e.target.name)) kind(); });
document.querySelectorAll('[data-pick],[data-product]').forEach((a) => a.addEventListener('click', () => {
  if (a.dataset.product) form.elements.product.value = a.dataset.product;
  if (a.dataset.pick) { form.elements.style.value = a.dataset.pick; if (!/^film/.test(form.elements.product.value)) form.elements.product.value = 'film15'; }
  kind();
}));

const shrink = async (file) => { // longest side 2000 px, JPEG, camera data removed
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
};
const have = () => shots.filter(Boolean).length;
function draw() {
  slots.replaceChildren(); const n = have(), m = need(), ev = event(), gr = greet(), clips = form.elements.product.value !== 'detail10' && !ev && !gr, tiles = Math.min(60, Math.max(gr ? 3 : ev ? 10 : 5, shots.findLastIndex(Boolean) + (gr ? 1 : 2)));
  for (let i = 0; i < tiles; i++) {
    const l = document.createElement('label'), t = document.createElement('span'), inp = document.createElement('input');
    l.className = 'slot' + (shots[i] ? ' has' : '') + (i > 4 ? ' more' : ''); t.textContent = (gr && `사진 ${i + 1}`) || (!ev && NAMES[i]) || (ev && !shots[i] ? '사진' : shots[i] ? T(`${i + 1}번째`, `No. ${i + 1}`) : T('더 넣기', 'Add more'));
    Object.assign(inp, { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/heic' + (clips ? ',video/mp4,video/quicktime' : '') }); inp.setAttribute('aria-label', T(`제품 사진 ${t.textContent}`, `Photo: ${t.textContent}`));
    inp.onchange = () => put(i, [...inp.files]);
    if (shots[i]) { const v = shots[i].clip, im = document.createElement(v ? 'video' : 'img'); if (v) Object.assign(im, { muted: true, playsInline: true, preload: 'metadata' }); else im.alt = ''; im.src = shots[i].url + (v ? '#t=0.1' : ''); l.append(im); }
    l.append(t, inp); slots.append(l);
  }
  count.textContent = gr && n >= m ? (n > 3 ? `${n}장 골랐습니다. 앞에서부터 3장을 씁니다.` : `${n}장 골랐습니다. 이대로 신청하시면 됩니다.`) : EN ? (n ? `${n} chosen.${n < good() ? ' You can send your request like this. With fewer photos we use more text, backgrounds and motion, and we never invent a side the photo does not show.' : ''}` : 'No photo chosen yet. We need at least one.') : n < m ? (n ? `${n}장 골랐습니다. ${m - n}장이 더 필요해요.` : `아직 고른 사진이 없습니다. ${m}장은 꼭 필요해요.`) : n < good() && ev ? `${n}장 골랐습니다. 이대로 신청하셔도 되고, ${good()}장이면 장면이 더 다양해집니다.` : n < good() && clips ? `${n}장 골랐습니다. 이대로 신청하셔도 됩니다. 사진이 적으면 글자, 배경, 움직임을 더 많이 쓰고, 사진에 안 보이는 쪽은 지어내지 않아요.` : `${n}장 골랐습니다.`;
}
async function put(at, files) {
  err.textContent = ''; btn.disabled = true; count.textContent = T('사진을 불러오고 있습니다.', 'Loading your photos.');
  for (const f of files) {
    let i = at; if (f !== files[0] || i < 0) i = shots.indexOf(null);
    if (i < 0) { err.textContent = T('사진은 60장까지 보낼 수 있습니다.', 'You can send up to 60 photos.'); break; }
    if (/^video\//.test(f.type) || /\.(mp4|mov)$/i.test(f.name)) {
      const no = event() ? '행사 영상에는 사진만 넣을 수 있습니다.' : greet() ? '신년 인사에는 사진만 넣을 수 있습니다.' : form.elements.product.value === 'detail10' ? '상세페이지에는 사진만 보낼 수 있습니다.' : !/\.(mp4|mov)$/i.test(f.name) ? T(`${f.name} 영상은 받을 수 없습니다. MP4나 MOV로 보내 주세요.`, `We cannot take ${f.name}. Please send MP4 or MOV.`) : f.size > 30 * 1048576 ? T(`${f.name} 영상이 30MB를 넘습니다. 더 짧게 잘라서 골라 주세요.`, `${f.name} is over 30 MB. Please trim it and choose it again.`) : shots.filter((s) => s?.clip).length >= 10 ? T('짧은 영상은 10개까지 보낼 수 있습니다.', 'You can send up to 10 clips.') : '';
      if (no) err.textContent = no; else shots[i] = { blob: f, clip: true, url: URL.createObjectURL(f) };
      continue;
    }
    try { const blob = await shrink(f); shots[i] = { blob, url: URL.createObjectURL(blob) }; } catch { err.textContent = T(`${f.name} 사진은 열 수 없습니다. JPG나 PNG로 바꿔서 다시 골라 주세요.`, `We cannot open ${f.name}. Please save it as JPG or PNG and choose it again.`); }
  }
  btn.disabled = false; draw();
}
kind();

const SAY = {
  photos: T('제품 사진이 모자라요. 영상은 1장, 상세페이지는 5장부터입니다.', 'Please add at least one photo.'), size: T('영상 크기를 골라 주세요. 직접 입력은 240부터 3840까지, 짝수로 적어 주세요.', 'Please choose a shape. Your own size must be even numbers from 240 to 3840.'), product: T('가격표가 바뀌었습니다. 화면을 새로 고친 뒤 다시 골라 주세요.', 'Our price list has changed. Please reload the page and choose again.'), shop: T('이름 또는 가게 이름을 적어 주세요.', 'Please write your name or shop name.'), email: T('메일 주소를 확인해 주세요. 그림과 영상을 이 주소로 보내 드립니다.', 'Please check your email address. We send your scenes and video there.'), product_url: T('제품 주소를 확인해 주세요. 없으면 비워 두세요.', 'Please check the link, or leave it empty.'),
  nogo: T('받지 않는 작업이 아닌지 확인하고 눌러 주세요.', 'Please confirm that your video is not on the list of work we do not take.'), rights: T('보내는 사진을 써도 되는지 확인하고 눌러 주세요.', 'Please confirm that we may use the photos you send.'), agree: T('개인정보 안내에 동의해야 접수할 수 있습니다.', 'We need your OK to the privacy note to take your request.'),
  wait: T('지금은 순서를 기다리셔야 합니다. 안내를 읽고 확인을 눌러 주세요.', 'There is a waiting line right now. Please read the note and tick the box.'),
  tl_who: '두 주인공의 이름을 적어 주세요. 별명도 됩니다.', tl_look: '두 주인공의 나이대, 머리, 얼굴을 모두 골라 주세요.', tl_met: '처음 만난 이야기를 한 줄 이상 적어 주세요.', tl_fun: '가장 웃겼던 일을 한 줄 이상 적어 주세요.', tl_line: '영화에 꼭 들어갈 한마디를 적어 주세요.', tl_day: '필요한 날을 다시 골라 주세요.', tl_soon: '그날까지는 맞출 수 없습니다. 날짜를 바꾸거나 위의 카카오톡으로 물어봐 주세요.',
  ev_kind: '어떤 행사인지 골라 주세요.', ev_names: '영상에 나올 이름을 적어 주세요.', ev_date: '행사 날짜를 골라 주세요.', ev_soon: '행사일이 너무 가까워 맞출 수 없습니다. 급하면 위의 카카오톡으로 물어봐 주세요.',
  rate: T('짧은 시간에 여러 번 접수되었습니다. 한 시간 뒤에 다시 보내 주세요.', 'We got several requests in a short time. Please try again in an hour.'), spam: T('접수가 너무 빨리 눌렸습니다. 몇 초 뒤에 다시 눌러 주세요.', 'That was very quick. Please press again in a few seconds.'), closed: 'We are not taking orders on this page yet.',
};
form.addEventListener('submit', async (e) => {
  e.preventDefault(); err.textContent = '';
  const d = Object.fromEntries(new FormData(form)), tl = tale(), pics = tl ? [] : shots.filter(Boolean); d.product_url = d.product_url.trim();
  if (d.product_url && !/^https?:\/\//i.test(d.product_url)) d.product_url = 'https://' + d.product_url;
  const m = need(), px = (v) => /^\d{3,4}$/.test(v) && v % 2 === 0 && v >= 240 && v <= 3840, own = d.size === 'own' && !event() && !tl, w = d.size_w.trim(), h = d.size_h.trim(); delete d.size_w; delete d.size_h;
  if (own) d.size = `${w}x${h}`;
  const ev = event(); if (!ev) for (const x of ['ev_kind', 'ev_date', 'ev_names', 'ev_place', 'ev_song']) delete d[x]; else { d.product_url = d.refs = ''; d.size = '1920x1080'; }
  if (d.product === 'detail10' || ev) { if (!ev) d.size = ''; if (pics.some((s) => s.clip)) { err.textContent = `${ev ? '행사 영상' : '상세페이지'}에는 사진만 보낼 수 있습니다. 영상이 든 칸을 사진으로 바꿔 주세요.`; return; } }
  let noLook = '';
  if (tl) {
    const who = (k) => (d[`tl_${k}_name`].trim() ? [d[`tl_${k}_name`].trim(), d[`tl_${k}_who`], d[`tl_${k}_age`], d[`tl_${k}_hair`], d[`tl_${k}_face`], d[`tl_${k}_wear`].trim()].filter(Boolean).join(' / ') : '');
    noLook = ['a', 'b'].flatMap((k) => ['age', 'hair', 'face'].map((x) => `tl_${k}_${x}`)).find((x) => !d[x]);
    d.tl_one = who('a'); d.tl_two = who('b'); d.product_url = d.refs = ''; d.size = '1920x1080';
  }
  for (const x of Object.keys(d)) if (/^tl_[ab]_/.test(x) || (!tl && x.startsWith('tl_'))) delete d[x];
  const short = (x) => d[x].trim().length < 10;
  const bad = tl && (!d.tl_one || !d.tl_two) ? 'tl_who' : tl && noLook ? 'tl_look' : tl && d.tl_day && first[d.product] && d.tl_day < first[d.product] ? 'tl_soon' : tl && short('tl_met') ? 'tl_met' : tl && short('tl_fun') ? 'tl_fun' : tl && !d.tl_line.trim() ? 'tl_line' : ev && !d.ev_date ? 'ev_date' : ev && first[d.product] && d.ev_date < first[d.product] ? 'ev_soon' : ev && !d.ev_names.trim() ? 'ev_names' : d.product !== 'detail10' && (own ? !px(w) || !px(h) : !d.size) ? 'size' : pics.length < m ? 'photos' : d.product_url && !/^https?:\/\/[^\s/]+\.\S+$/i.test(d.product_url) ? 'product_url' : !d.shop.trim() ? 'shop' : !/^\S+@\S+\.[a-z]{2,}$/i.test(d.email.trim()) ? 'email' : ['nogo', 'rights', 'agree'].find((x) => d[x] !== '1') || (!document.getElementById('waitok').hidden && d.wait_ok !== '1' ? 'wait' : '');
  if (bad) { err.textContent = bad === 'photos' ? T(`${ev ? '사진이' : '제품 사진이'} ${m - pics.length}장 더 필요해요.`, 'Please add at least one photo.') : SAY[bad]; (bad === 'size' ? (own ? form.elements.size_w : form.elements.size[0]) : bad === 'photos' ? slots.querySelector('.slot:not(.has) input') : form.elements[bad === 'wait' ? 'wait_ok' : bad === 'ev_soon' ? 'ev_date' : bad === 'tl_soon' ? 'tl_day' : bad === 'tl_look' ? noLook : bad === 'tl_who' ? (d.tl_one ? 'tl_b_name' : 'tl_a_name') : bad]).focus(); return; }
  if (!d.product.startsWith('film')) { delete d.extra; d.style = ''; }
  if (greet() && pics.some((s) => s.clip)) { err.textContent = '신년 인사에는 사진만 보낼 수 있습니다. 영상이 든 칸을 사진으로 바꿔 주세요.'; return; }
  if (greet()) { delete d.extra; d.refs = ''; d.size = '1080x1920'; }
  btn.disabled = true; btn.textContent = T('보내는 중', 'Sending');
  try {
    const r = await rpc('submit_order', { p: { ...d, lang: EN ? 'en' : 'ko', kinds: pics.map((s) => (s.clip ? 'v' : 'j')).join(''), files: pics.length, channel: q.get('from') || (src === 'ad' ? 'ad' : 'web'), src: sessionStorage.src, t: Math.round(performance.now() - born) } });
    if (r.wait) queue(r.wait); if (r.first) { first[d.product] = r.first; kind(); }
    if (!r.ok) { err.textContent = SAY[r.error] || T('접수하지 못했습니다. 잠시 뒤 다시 눌러 주세요.', 'That did not go through. Please try again in a moment.'); return; }
    let lost = 0, sent = 0; const rest = [...pics.entries()];
    const line = async () => {
      for (let one; (one = rest.shift());) {
        const [i, { blob, clip }] = one, kind = clip ? 'video/mp4' : 'image/jpeg';
        const send = () => fetch(`${API}/storage/v1/object/order-files/${r.id}/${i + 1}.${clip ? 'mp4' : 'jpg'}`, { method: 'POST', headers: { apikey: KEY, 'content-type': kind }, body: clip ? new Blob([blob], { type: kind }) : blob }).then((x) => x.ok, () => false);
        if (!(await send()) && !(await send())) lost++;
        btn.textContent = `${T('사진 보내는 중', 'Sending photos')} ${++sent}/${pics.length}`;
      }
    };
    if (pics.length) btn.textContent = `${T('사진 보내는 중', 'Sending photos')} 0/${pics.length}`; await Promise.all([line(), line(), line()]);
    const box = document.getElementById('done'), h = document.createElement('b'), p = document.createElement('p'), l = document.createElement('p'), a = document.createElement('a');
    h.append(T('접수됐어요', 'We got your request'), document.createElement('br'), `${T('접수번호', 'Order number')} ${r.no}`);
    p.textContent = lost ? T(`내용은 들어왔지만 사진 ${lost}장이 전송되지 않았습니다. 필요한 사진은 내 주문 화면에서 다시 받겠습니다.`, `Your text arrived, but ${lost} photo(s) did not. If we need them, you can add them on your order page.`) : tl ? '적어 주신 이야기로 주인공 그림과 포스터를 만들어 2일 안에 메일로 알려 드립니다. 메일이 안 보이면 스팸함도 봐 주세요.' : T('사진을 보고 장면 그림을 만들어 메일로 알려 드립니다. 메일이 안 보이면 스팸함도 봐 주세요.', 'We look at your photos, draw your scenes and mail you. If you do not see our mail, please check your spam folder.');
    a.href = `p/#${r.token}`; a.className = 'pick'; a.textContent = T('내 주문 보기', 'See my order'); l.append(a, T(' 이 주소를 저장해 두면 언제든 볼 수 있습니다.', ' Save this address and you can come back any time.'));
    box.replaceChildren(h, p, l); form.hidden = true; box.hidden = false; box.focus();
  } catch { err.textContent = T('인터넷 연결이 끊겼거나 접수 창구가 응답하지 않습니다. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.', 'The connection was lost or our server did not answer. What you wrote is still here, so please press again in a moment.'); }
  finally { btn.disabled = false; btn.textContent = T('신청하기', 'Send my request'); }
});
if (/^(newyear|zh)$/.test(q.get('pick')) && [...form.elements.style.options].some((o) => o.value.startsWith('신년 인사'))) { form.elements.style.value = q.get('pick') === 'zh' ? '신년 인사 중국어' : '신년 인사 가게용'; kind(); }
if (q.get('pick') === 'story' && [...form.elements.product].some((r) => r.value === 'tale60')) { form.elements.product.value = 'tale60'; kind(); }
const EV = { wedding: '결혼식', propose: '프로포즈', dol: '돌잔치', chilsun: '환갑·칠순' }[q.get('pick')];
if (EV && form.elements.ev_kind) { form.elements.product.value = 'event180'; form.elements.ev_kind.value = EV; kind(); const all = [...form.elements.product], ev = all.filter((r) => r.value.startsWith('event')).map((r) => r.closest('label')); all[0].closest('label').before(...ev); }
