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
const quiet = (v) => { v.muted = true; v.closest('.scr').classList.remove('on'); v.nextElementSibling.textContent = '소리 켜기'; };
document.querySelectorAll('.scr').forEach((f) => {
  const v = document.createElement('video'), b = document.createElement('button');
  Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', poster: `v/${f.dataset.v}.jpg` });
  v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.src = `v/${f.dataset.v}.mp4`;
  b.type = 'button'; b.textContent = '소리 켜기';
  b.onclick = () => {
    if (!v.muted) return quiet(v);
    document.querySelectorAll('.scr.on video').forEach(quiet);
    if (!v.src) v.src = v.dataset.src;
    v.muted = false; v.currentTime = 0; v.play(); f.classList.add('on'); b.textContent = '소리 끄기';
  };
  const w = document.createElement('div'); w.className = 'pic'; w.append(v, b); f.prepend(w); seen.observe(v);
});

/* where the visit came from: counted per day and search word, nothing about the person */
const q = new URLSearchParams(location.search), host = document.referrer && new URL(document.referrer).hostname;
const src = q.get('from') || (q.get('n_media') ? 'ad' : '') || q.get('utm_source') || (host && host !== location.hostname ? host : '') || 'direct', kw = q.get('n_query') || q.get('n_keyword') || q.get('utm_term') || '';
if (!sessionStorage.src) { sessionStorage.src = src + (kw ? ' | ' + kw : ''); rpc('hit', { src, kw }).catch(() => {}); }

/* order queue: shown and agreed to before ordering, text comes from the shop's own order list */
function queue(text) {
  const on = !!text, box = document.querySelector('[data-wait]'); box.hidden = document.getElementById('waitok').hidden = !on; box.textContent = text || '';
}

/* today's places are taken: said before the form, the form stays closed */
function full(text) {
  if (!text) return; const box = document.querySelector('[data-full]'); box.hidden = false; box.textContent = text; document.getElementById('f').hidden = true;
}

/* event places left: real numbers from the order table */
rpc('shop_info', {}).then((d) => {
  const n = d.detail_left, g = d.extra_left, $ = (i) => document.getElementById(i);
  if (n > 0) { $('dprice').textContent = '50,000원'; $('devent').textContent = `처음 5분 50,000원, 그 뒤 100,000원. 지금 ${n}자리 남았습니다`; $('dhint').textContent = `50,000원 (${n}자리 남음), 그 뒤에는 100,000원`; }
  else { $('devent').textContent = '글자, 사진 정리, 배치 포함'; $('dhint').textContent = '100,000원'; }
  if (g > 0) $('giftleft').textContent = `먼저 신청하는 10분까지, 지금 ${g}자리 남았습니다.`; else { $('gift').remove(); $('extra').remove(); }
  queue(d.wait); full(d.full);
}).catch(() => {});

/* order form */
const form = document.getElementById('f'), err = document.getElementById('err'), born = performance.now(), btn = form.querySelector('.go');
const slots = document.getElementById('slots'), count = document.getElementById('count');
const NAMES = ['앞', '뒤', '옆', '가까이', '사용하는 모습'], shots = Array(10).fill(null);

const kind = () => {
  const p = form.elements.product.value, film = p === 'film15' || p === 'film30', x = document.getElementById('extra');
  document.getElementById('stylebox').hidden = !film; if (x) x.hidden = !film;
  document.getElementById('phint').textContent = '휴대폰 사진도 괜찮아요. 밝은 곳에서, 글자나 필터 없이 찍어 주세요. 여러 장을 한꺼번에 골라도 됩니다.' + (p === 'detail10' ? ' 상세페이지는 10장이면 더 좋습니다.' : '');
};
form.addEventListener('change', (e) => { if (e.target.name === 'product') kind(); });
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
  slots.replaceChildren(); const n = have(), tiles = Math.min(10, Math.max(5, n + 1));
  for (let i = 0; i < tiles; i++) {
    const l = document.createElement('label'), t = document.createElement('span'), inp = document.createElement('input');
    l.className = 'slot' + (shots[i] ? ' has' : '') + (i > 4 ? ' more' : ''); t.textContent = NAMES[i] || (shots[i] ? `${i + 1}번째` : '더 넣기');
    Object.assign(inp, { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/heic' }); inp.setAttribute('aria-label', `제품 사진 ${t.textContent}`);
    inp.onchange = () => put(i, [...inp.files]);
    if (shots[i]) { const im = new Image(); im.src = shots[i].url; im.alt = ''; l.append(im); }
    l.append(t, inp); slots.append(l);
  }
  count.textContent = n >= 5 ? `${n}장 골랐습니다.` : `${n}장 골랐습니다. ${5 - n}장이 더 필요해요.`;
}
async function put(at, files) {
  err.textContent = ''; btn.disabled = true; count.textContent = '사진을 불러오고 있습니다.';
  for (const f of files) {
    let i = at; if (f !== files[0] || i < 0) i = shots.indexOf(null);
    if (i < 0) { err.textContent = '사진은 10장까지 보낼 수 있습니다.'; break; }
    try { const blob = await shrink(f); shots[i] = { blob, url: URL.createObjectURL(blob) }; } catch { err.textContent = `${f.name} 사진은 열 수 없습니다. JPG나 PNG로 바꿔서 다시 골라 주세요.`; }
  }
  btn.disabled = false; draw();
}
draw(); kind();

const SAY = {
  photos: '제품 사진이 5장 이상 필요해요.', shop: '이름 또는 가게 이름을 적어 주세요.', email: '메일 주소를 확인해 주세요. 그림과 영상을 이 주소로 보내 드립니다.', product_url: '제품 주소를 확인해 주세요. 없으면 비워 두세요.',
  nogo: '받지 않는 작업이 아닌지 확인하고 눌러 주세요.', rights: '보내는 사진을 써도 되는지 확인하고 눌러 주세요.', agree: '개인정보 안내에 동의해야 접수할 수 있습니다.',
  wait: '지금은 순서를 기다리셔야 합니다. 안내를 읽고 확인을 눌러 주세요.',
  rate: '짧은 시간에 여러 번 접수되었습니다. 한 시간 뒤에 다시 보내 주세요.', spam: '접수가 너무 빨리 눌렸습니다. 몇 초 뒤에 다시 눌러 주세요.',
};
form.addEventListener('submit', async (e) => {
  e.preventDefault(); err.textContent = '';
  const d = Object.fromEntries(new FormData(form)), pics = shots.filter(Boolean); d.product_url = d.product_url.trim();
  if (d.product_url && !/^https?:\/\//i.test(d.product_url)) d.product_url = 'https://' + d.product_url;
  const bad = pics.length < 5 ? 'photos' : d.product_url && !/^https?:\/\/[^\s/]+\.\S+$/i.test(d.product_url) ? 'product_url' : !d.shop.trim() ? 'shop' : !/^\S+@\S+\.[a-z]{2,}$/i.test(d.email.trim()) ? 'email' : ['nogo', 'rights', 'agree'].find((x) => d[x] !== '1') || (!document.getElementById('waitok').hidden && d.wait_ok !== '1' ? 'wait' : '');
  if (bad) { err.textContent = bad === 'photos' ? `제품 사진이 ${5 - pics.length}장 더 필요해요.` : SAY[bad]; (bad === 'photos' ? slots.querySelector('.slot:not(.has) input') : form.elements[bad === 'wait' ? 'wait_ok' : bad]).focus(); return; }
  if (!/^film/.test(d.product)) { delete d.extra; d.style = ''; }
  btn.disabled = true; btn.textContent = '보내는 중';
  try {
    const r = await rpc('submit_order', { p: { ...d, files: pics.length, channel: q.get('from') || (src === 'ad' ? 'ad' : 'web'), src: sessionStorage.src, t: Math.round(performance.now() - born) } });
    if (r.wait) queue(r.wait);
    if (r.full) { full(r.full); document.querySelector('[data-full]').scrollIntoView({ block: 'center' }); return; }
    if (!r.ok) { err.textContent = SAY[r.error] || '접수하지 못했습니다. 잠시 뒤 다시 눌러 주세요.'; return; }
    let lost = 0;
    for (const [i, { blob }] of pics.entries()) {
      btn.textContent = `사진 보내는 중 ${i + 1}/${pics.length}`;
      const send = () => fetch(`${API}/storage/v1/object/order-files/${r.id}/${i + 1}.jpg`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'image/jpeg' }, body: blob }).then((x) => x.ok, () => false);
      if (!(await send()) && !(await send())) lost++;
    }
    const box = document.getElementById('done'), h = document.createElement('b'), p = document.createElement('p'), l = document.createElement('p'), a = document.createElement('a');
    h.append('접수됐어요', document.createElement('br'), `접수번호 ${r.no}`);
    p.textContent = lost ? `내용은 들어왔지만 사진 ${lost}장이 전송되지 않았습니다. 메일을 받으면 답장으로 보내 주세요.` : '사진을 보고 장면 그림을 만들어 메일로 알려 드립니다. 메일이 안 보이면 스팸함도 봐 주세요.';
    a.href = `p/#${r.token}`; a.className = 'pick'; a.textContent = '내 주문 보기'; l.append(a, ' 이 주소를 저장해 두면 언제든 볼 수 있습니다.');
    box.replaceChildren(h, p, l); form.hidden = true; box.hidden = false; box.focus();
  } catch { err.textContent = '인터넷 연결이 끊겼거나 접수 창구가 응답하지 않습니다. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; }
  finally { btn.disabled = false; btn.textContent = '신청하기'; }
});
