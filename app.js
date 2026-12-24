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

/* order form */
const form = document.getElementById('f'), err = document.getElementById('err'), born = performance.now();
const btn = form.querySelector('.go'), pics = document.getElementById('files'), thumbs = document.getElementById('thumbs');
let shots = [];
document.querySelectorAll('[data-pick]').forEach((a) => a.addEventListener('click', () => { form.elements.style.value = a.dataset.pick; }));

const shrink = async (file) => { // longest side 2000 px, JPEG, camera data removed
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }), k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
};
pics.addEventListener('change', async () => {
  err.textContent = ''; shots = []; thumbs.replaceChildren();
  const list = [...pics.files];
  if (list.length > 5) err.textContent = '사진은 5장까지 보낼 수 있습니다. 앞의 5장만 담았습니다.';
  btn.disabled = true;
  for (const f of list.slice(0, 5)) {
    try {
      const b = await shrink(f); shots.push(b);
      const i = new Image(); i.src = URL.createObjectURL(b); i.alt = ''; thumbs.append(i);
    } catch { err.textContent = `${f.name} 파일은 열 수 없습니다. JPG나 PNG로 바꿔서 다시 골라 주세요.`; }
  }
  btn.disabled = false;
});

const SAY = {
  shop: '상호 또는 이름을 적어 주세요.', email: '메일 주소를 확인해 주세요. 답장을 이 주소로 보냅니다.', product_url: '상품 링크를 https:// 로 시작하는 주소로 적어 주세요.',
  agree: '개인정보 안내에 동의해야 접수할 수 있습니다.', rate: '짧은 시간에 여러 번 접수되었습니다. 한 시간 뒤에 다시 보내 주세요.', spam: '접수가 너무 빨리 눌렸습니다. 몇 초 뒤에 다시 눌러 주세요.',
};
form.addEventListener('submit', async (e) => {
  e.preventDefault(); err.textContent = '';
  const d = Object.fromEntries(new FormData(form)); d.product_url = d.product_url.trim();
  if (d.product_url && !/^https?:\/\//i.test(d.product_url)) d.product_url = 'https://' + d.product_url;
  const bad = !d.shop.trim() ? 'shop' : !/^\S+@\S+\.[a-z]{2,}$/i.test(d.email.trim()) ? 'email' : !/^https?:\/\/[^\s/]+\.\S+$/i.test(d.product_url) ? 'product_url' : d.agree !== '1' ? 'agree' : '';
  if (bad) { err.textContent = SAY[bad]; form.elements[bad].focus(); return; }
  btn.disabled = true; btn.textContent = '보내는 중';
  try {
    const r = await rpc('submit_order', { p: { ...d, files: shots.length, t: Math.round(performance.now() - born) } });
    if (!r.ok) { err.textContent = SAY[r.error] || '접수하지 못했습니다. 잠시 뒤 다시 눌러 주세요.'; return; }
    let lost = 0;
    for (const [i, b] of shots.entries()) {
      const send = () => fetch(`${API}/storage/v1/object/order-files/${r.id}/${i + 1}.jpg`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'image/jpeg' }, body: b }).then((x) => x.ok, () => false);
      if (!(await send()) && !(await send())) lost++;
    }
    const box = document.getElementById('done'), h = document.createElement('b'), p = document.createElement('p');
    h.append('접수됐어요', document.createElement('br'), `접수번호 ${r.no}`);
    p.textContent = lost ? `내용은 들어왔지만 사진 ${lost}장이 전송되지 않았습니다. 확인 메일을 받으면 답장으로 보내 주세요.` : '내용을 확인하고 적어 주신 메일로 답을 드립니다. 메일이 안 보이면 스팸함도 봐 주세요.';
    box.replaceChildren(h, p); form.hidden = true; box.hidden = false; box.focus();
  } catch { err.textContent = '인터넷 연결이 끊겼거나 접수 창구가 응답하지 않습니다. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; }
  finally { btn.disabled = false; btn.textContent = '접수하기'; }
});
