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
let wait = null;
function queue(w) {
  wait = w || wait; if (!wait?.texts) return;
  const box = document.querySelector('[data-wait]'); box.hidden = false; box.classList.toggle('ready', !wait.queue); document.getElementById('waitok').hidden = !wait.queue;
  box.textContent = wait.texts[document.getElementById('f').elements.product.value];
}

/* event places left: real numbers from the order table */
rpc('shop_info', {}).then((d) => {
  const n = d.detail_left, g = d.extra_left, $ = (i) => document.getElementById(i);
  if (n > 0) { $('dprice').textContent = '50,000원'; $('devent').textContent = `처음 5분 50,000원, 그 뒤 100,000원. 지금 ${n}자리 남았습니다`; $('dhint').textContent = `50,000원 (${n}자리 남음), 그 뒤에는 100,000원`; }
  else { $('devent').textContent = '글자, 사진 정리, 배치 포함'; $('dhint').textContent = '100,000원'; }
  if (g > 0) $('giftleft').textContent = `먼저 신청하는 10분까지, 지금 ${g}자리 남았습니다.`; else { $('gift').remove(); $('extra').remove(); }
  queue(d.wait);
}).catch(() => {});

/* order form */
const form = document.getElementById('f'), err = document.getElementById('err'), born = performance.now(), btn = form.querySelector('.go');
const slots = document.getElementById('slots'), count = document.getElementById('count');
const NAMES = ['앞', '뒤', '옆', '가까이', '사용하는 모습'], shots = Array(60).fill(null);
/* films start from one photo; GOOD = how many we suggest */
const GOOD = { film15: 5, film45: 10, film120: 20, film180: 30, film300: 40 }, good = () => GOOD[form.elements.product.value] || 5, need = () => (form.elements.product.value === 'detail10' ? 5 : 1); let picked = false;

const kind = () => {
  const p = form.elements.product.value, film = p.startsWith('film'), short = p === 'film15' || p === 'film45', E = (i) => document.getElementById(i), x = E('extra');
  document.getElementById('stylebox').hidden = !film; if (x) x.hidden = !film;
  E('plegend').textContent = p === 'detail10' ? '제품 사진 5장 이상 꼭 필요해요' : `제품 사진 1장부터 됩니다. ${good()}장이면 더 좋아요`;
  E('phint').textContent = '휴대폰 사진도 괜찮아요. 밝은 곳에서, 글자나 필터 없이 찍어 주세요. 여러 장을 한꺼번에 골라도 됩니다.' + (p === 'detail10' ? ' 상세페이지는 10장이면 더 좋습니다.' : ' 짧은 영상도 한 장으로 셉니다. 한 개에 30MB까지, 10개까지입니다.');
  /* upright is suggested for short films only; for longer ones the customer picks */
  E('sizebox').hidden = p === 'detail10'; E('rec').hidden = !short;
  E('sizehint').textContent = short ? '쇼츠와 릴스에 올리는 짧은 영상은 세로를 추천합니다.' : '올릴 곳에 맞는 크기를 골라 주세요.';
  if (!picked) for (const r of form.elements.size) r.checked = short && r.value === '1080x1920';
  E('own').hidden = form.elements.size.value !== 'own'; draw();
  queue();
};
form.addEventListener('change', (e) => { if (e.target.name === 'size') picked = true; if (e.target.name === 'product' || e.target.name === 'size') kind(); });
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
  slots.replaceChildren(); const n = have(), m = need(), clips = form.elements.product.value !== 'detail10', tiles = Math.min(60, Math.max(5, shots.findLastIndex(Boolean) + 2));
  for (let i = 0; i < tiles; i++) {
    const l = document.createElement('label'), t = document.createElement('span'), inp = document.createElement('input');
    l.className = 'slot' + (shots[i] ? ' has' : '') + (i > 4 ? ' more' : ''); t.textContent = NAMES[i] || (shots[i] ? `${i + 1}번째` : '더 넣기') ;
    Object.assign(inp, { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/heic' + (clips ? ',video/mp4,video/quicktime' : '') }); inp.setAttribute('aria-label', `제품 사진 ${t.textContent}`);
    inp.onchange = () => put(i, [...inp.files]);
    if (shots[i]) { const v = shots[i].clip, im = document.createElement(v ? 'video' : 'img'); if (v) Object.assign(im, { muted: true, playsInline: true, preload: 'metadata' }); else im.alt = ''; im.src = shots[i].url + (v ? '#t=0.1' : ''); l.append(im); }
    l.append(t, inp); slots.append(l);
  }
  count.textContent = n < m ? (n ? `${n}장 골랐습니다. ${m - n}장이 더 필요해요.` : `아직 고른 사진이 없습니다. ${m}장은 꼭 필요해요.`) : n < good() && clips ? `${n}장 골랐습니다. 이대로 신청하셔도 됩니다. 사진이 적으면 글자, 배경, 움직임을 더 많이 쓰고, 사진에 안 보이는 쪽은 지어내지 않아요.` : `${n}장 골랐습니다.`;
}
async function put(at, files) {
  err.textContent = ''; btn.disabled = true; count.textContent = '사진을 불러오고 있습니다.';
  for (const f of files) {
    let i = at; if (f !== files[0] || i < 0) i = shots.indexOf(null);
    if (i < 0) { err.textContent = '사진은 60장까지 보낼 수 있습니다.'; break; }
    if (/^video\//.test(f.type) || /\.(mp4|mov)$/i.test(f.name)) {
      const no = form.elements.product.value === 'detail10' ? '상세페이지에는 사진만 보낼 수 있습니다.' : !/\.(mp4|mov)$/i.test(f.name) ? `${f.name} 영상은 받을 수 없습니다. MP4나 MOV로 보내 주세요.` : f.size > 30 * 1048576 ? `${f.name} 영상이 30MB를 넘습니다. 더 짧게 잘라서 골라 주세요.` : shots.filter((s) => s?.clip).length >= 10 ? '짧은 영상은 10개까지 보낼 수 있습니다.' : '';
      if (no) err.textContent = no; else shots[i] = { blob: f, clip: true, url: URL.createObjectURL(f) };
      continue;
    }
    try { const blob = await shrink(f); shots[i] = { blob, url: URL.createObjectURL(blob) }; } catch { err.textContent = `${f.name} 사진은 열 수 없습니다. JPG나 PNG로 바꿔서 다시 골라 주세요.`; }
  }
  btn.disabled = false; draw();
}
kind();

const SAY = {
  photos: '제품 사진이 모자라요. 영상은 1장, 상세페이지는 5장부터입니다.', size: '영상 크기를 골라 주세요. 직접 입력은 240부터 3840까지, 짝수로 적어 주세요.', product: '가격표가 바뀌었습니다. 화면을 새로 고친 뒤 다시 골라 주세요.', shop: '이름 또는 가게 이름을 적어 주세요.', email: '메일 주소를 확인해 주세요. 그림과 영상을 이 주소로 보내 드립니다.', product_url: '제품 주소를 확인해 주세요. 없으면 비워 두세요.',
  nogo: '받지 않는 작업이 아닌지 확인하고 눌러 주세요.', rights: '보내는 사진을 써도 되는지 확인하고 눌러 주세요.', agree: '개인정보 안내에 동의해야 접수할 수 있습니다.',
  wait: '지금은 순서를 기다리셔야 합니다. 안내를 읽고 확인을 눌러 주세요.',
  rate: '짧은 시간에 여러 번 접수되었습니다. 한 시간 뒤에 다시 보내 주세요.', spam: '접수가 너무 빨리 눌렸습니다. 몇 초 뒤에 다시 눌러 주세요.',
};
form.addEventListener('submit', async (e) => {
  e.preventDefault(); err.textContent = '';
  const d = Object.fromEntries(new FormData(form)), pics = shots.filter(Boolean); d.product_url = d.product_url.trim();
  if (d.product_url && !/^https?:\/\//i.test(d.product_url)) d.product_url = 'https://' + d.product_url;
  const m = need(), px = (v) => /^\d{3,4}$/.test(v) && v % 2 === 0 && v >= 240 && v <= 3840, own = d.size === 'own', w = d.size_w.trim(), h = d.size_h.trim(); delete d.size_w; delete d.size_h;
  if (own) d.size = `${w}x${h}`;
  if (d.product === 'detail10') { d.size = ''; if (pics.some((s) => s.clip)) { err.textContent = '상세페이지에는 사진만 보낼 수 있습니다. 영상이 든 칸을 사진으로 바꿔 주세요.'; return; } }
  const bad = d.product !== 'detail10' && (own ? !px(w) || !px(h) : !d.size) ? 'size' : pics.length < m ? 'photos' : d.product_url && !/^https?:\/\/[^\s/]+\.\S+$/i.test(d.product_url) ? 'product_url' : !d.shop.trim() ? 'shop' : !/^\S+@\S+\.[a-z]{2,}$/i.test(d.email.trim()) ? 'email' : ['nogo', 'rights', 'agree'].find((x) => d[x] !== '1') || (!document.getElementById('waitok').hidden && d.wait_ok !== '1' ? 'wait' : '');
  if (bad) { err.textContent = bad === 'photos' ? `제품 사진이 ${m - pics.length}장 더 필요해요.` : SAY[bad]; (bad === 'size' ? (own ? form.elements.size_w : form.elements.size[0]) : bad === 'photos' ? slots.querySelector('.slot:not(.has) input') : form.elements[bad === 'wait' ? 'wait_ok' : bad]).focus(); return; }
  if (!d.product.startsWith('film')) { delete d.extra; d.style = ''; }
  btn.disabled = true; btn.textContent = '보내는 중';
  try {
    const r = await rpc('submit_order', { p: { ...d, kinds: pics.map((s) => (s.clip ? 'v' : 'j')).join(''), files: pics.length, channel: q.get('from') || (src === 'ad' ? 'ad' : 'web'), src: sessionStorage.src, t: Math.round(performance.now() - born) } });
    if (r.wait) queue(r.wait);
    if (!r.ok) { err.textContent = SAY[r.error] || '접수하지 못했습니다. 잠시 뒤 다시 눌러 주세요.'; return; }
    let lost = 0, sent = 0; const rest = [...pics.entries()];
    const line = async () => {
      for (let one; (one = rest.shift());) {
        const [i, { blob, clip }] = one, kind = clip ? 'video/mp4' : 'image/jpeg';
        const send = () => fetch(`${API}/storage/v1/object/order-files/${r.id}/${i + 1}.${clip ? 'mp4' : 'jpg'}`, { method: 'POST', headers: { apikey: KEY, 'content-type': kind }, body: clip ? new Blob([blob], { type: kind }) : blob }).then((x) => x.ok, () => false);
        if (!(await send()) && !(await send())) lost++;
        btn.textContent = `사진 보내는 중 ${++sent}/${pics.length}`;
      }
    };
    btn.textContent = `사진 보내는 중 0/${pics.length}`; await Promise.all([line(), line(), line()]);
    const box = document.getElementById('done'), h = document.createElement('b'), p = document.createElement('p'), l = document.createElement('p'), a = document.createElement('a');
    h.append('접수됐어요', document.createElement('br'), `접수번호 ${r.no}`);
    p.textContent = lost ? `내용은 들어왔지만 사진 ${lost}장이 전송되지 않았습니다. 필요한 사진은 내 주문 화면에서 다시 받겠습니다.` : '사진을 보고 장면 그림을 만들어 메일로 알려 드립니다. 메일이 안 보이면 스팸함도 봐 주세요.';
    a.href = `p/#${r.token}`; a.className = 'pick'; a.textContent = '내 주문 보기'; l.append(a, ' 이 주소를 저장해 두면 언제든 볼 수 있습니다.');
    box.replaceChildren(h, p, l); form.hidden = true; box.hidden = false; box.focus();
  } catch { err.textContent = '인터넷 연결이 끊겼거나 접수 창구가 응답하지 않습니다. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; }
  finally { btn.disabled = false; btn.textContent = '신청하기'; }
});
