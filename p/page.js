const API = 'https://ixixqkqviounmfyphlqv.supabase.co', KEY = 'sb_publishable_FOa5XEADnq9gl5Z2sLHcoA_TtRXDCf8', k = location.hash.slice(1), $ = (i) => document.getElementById(i);
const rpc = (n, b) => fetch(`${API}/rest/v1/rpc/${n}`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => { if (!r.ok) throw 0; return r.json(); });
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [a, v] of Object.entries(attrs)) a in e && a !== 'list' ? (e[a] = v) : e.setAttribute(a, v); e.append(...kids); return e; };
const won = (n) => n.toLocaleString('ko-KR') + '원', day = (t) => { const d = new Date(t); return `${d.getMonth() + 1}월 ${d.getDate()}일`; };
const WHAT = { film15: '쇼핑 쇼츠 15초', film45: '쇼핑 쇼츠 45초', film120: '상품 영상 2분', film180: '상품 영상 3분', film300: '상품 영상 5분', detail10: '상세페이지 그림 10장', story3d: '3D 이야기' };
const SHAPE = { '1080x1920': '세로 9:16', '1920x1080': '가로 16:9', '1080x1080': '정사각 1:1' }, sizeKo = (s) => `${SHAPE[s] || '직접 정한 크기'} (${s.replace('x', '×')})`;
const STEPS = ['접수', '그림 보기', '입금', '미리보기', '받기'], AT = { new: 0, taken: 0, story: 1, story_fix: 1, await_pay: 2, paid: 3, draft: 3, revision: 3, confirmed: 4, done: 4, closed: 5 };
const say = (h, s = '') => { $('h').textContent = h; $('s').textContent = s; };
let busy = false;

const shrink = async (file) => {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), q = Math.min(1, 2000 / Math.max(b.width, b.height)), c = el('canvas', { width: Math.round(b.width * q), height: Math.round(b.height * q) });
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
};

/* what to change: words and up to five pictures */
function fixForm(act, button, video, more) {   // more: we asked for pictures, words are optional
  const note = el('textarea', { name: 'note', maxLength: 1000 }), pics = el('input', { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/heic' }), e = el('p', { className: 'err', role: 'alert' }), go = el('button', { className: 'go line', type: 'submit' }, more ? '사진 보내기' : '고칠 내용 보내기');
  const label = el('label', {}, more ? '하실 말씀' : '고칠 곳', el('span', { className: 'hint' }, more ? '없는 사진이 있으면 없다고 적어 주세요.' : '한 번에 모아서 적어 주세요.'), note), f = el('form', { noValidate: true }, label);
  if (video) f.append(el('button', { type: 'button', className: 'small', onclick: () => { note.value += `${note.value && !note.value.endsWith('\n') ? '\n' : ''}${Math.floor(video.currentTime)}초: `; note.focus(); } }, '지금 보는 장면의 시간 넣기'));
  f[more ? 'prepend' : 'append'](el('label', {}, '사진 첨부', el('span', { className: 'hint' }, more ? '한 번에 5장까지 고를 수 있습니다.' : '바꿀 사진이 있으면 5장까지. 영상은 주소를 위에 적어 주세요.'), pics)); f.append(e, go);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); if (busy) return; const text = note.value.trim(); if (!text && !(more && pics.files.length)) { e.textContent = more ? '사진을 고르거나 하실 말씀을 적어 주세요.' : '고칠 곳을 적어 주세요.'; note.focus(); return; }
    busy = go.disabled = true; go.textContent = '보내는 중';
    try {
      const list = []; for (const p of [...pics.files].slice(0, 5)) try { list.push(await shrink(p)); } catch { e.textContent = `${p.name} 사진은 열 수 없습니다. 빼고 다시 보내 주세요.`; return; }
      const d = await rpc('page_act', { k, act, p: { note: text, files: list.length } });
      if (!d.ok) { e.textContent = '이미 요청을 받았거나 고칠 수 있는 횟수를 다 썼습니다.'; return; }
      let lost = 0; for (const [i, b] of list.entries()) if (!(await fetch(`${API}/storage/v1/object/order-files/${d.id}/${d.tag}_${i + 1}.jpg`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'image/jpeg' }, body: b }).then((r) => r.ok, () => false))) lost++;
      await load(); if (lost) $('s').textContent += ` 사진 ${lost}장이 전송되지 않았습니다. 받은 메일에 답장으로 보내 주세요.`;
    } catch { e.textContent = '보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.'; }
    finally { busy = go.disabled = false; go.textContent = more ? '사진 보내기' : '고칠 내용 보내기'; }
  };
  return more ? f : el('details', { className: 'fix' }, el('summary', {}, button), f);
}
function okForm(act, button, fields, pick, wrong) {
  const e = el('p', { className: 'err', role: 'alert' }), go = el('button', { className: 'go', type: 'submit' }, button), f = el('form', { noValidate: true, className: 'ok' }, ...fields, e, go);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); if (busy) return; const p = pick(f); if (!p) { e.textContent = wrong; return; }
    busy = go.disabled = true;
    try { const d = await rpc('page_act', { k, act, p }); if (d.ok) { await load(); scrollTo(0, 0); } else e.textContent = d.error === 'wait' ? '그사이 기다리는 순서가 생겼습니다. 화면을 새로 고쳐 확인해 주세요.' : '이미 처리되었습니다. 화면을 새로 고쳐 주세요.'; }
    catch { e.textContent = '보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.'; } finally { busy = go.disabled = false; }
  };
  return f;
}
const media = (m, controls) => {
  const out = []; let v = null;
  if (m.v) { v = el('video', { src: m.v, controls: true, playsInline: true, preload: 'metadata' }); v.setAttribute('controlslist', 'nodownload'); v.oncontextmenu = () => !!controls; out.push(el('div', { className: 'player' }, v)); }
  if (m.imgs?.length) out.push(el('div', { className: 'pages' }, ...m.imgs.map((u, i) => el('img', { src: u, alt: `상세페이지 그림 ${i + 1}`, loading: 'lazy' }))));
  return [out, v];
};

/* a long film lies on the server in pieces: fetched in order and saved as one file */
function joined(urls, name) {
  const go = el('button', { type: 'button', className: 'go' }, '영상 내려받기'), msg = el('p', { className: 'hint', role: 'status' }, '긴 영상이라 받는 데 시간이 걸립니다. 컴퓨터에서 와이파이로 받으시면 편합니다.');
  go.onclick = async () => {
    go.disabled = true;
    try {
      const got = []; for (const [i, u] of urls.entries()) { go.textContent = `받는 중 ${Math.round(i / urls.length * 100)}%`; const r = await fetch(u); if (!r.ok) throw 0; got.push(await r.blob()); }
      const a = el('a', { href: URL.createObjectURL(new Blob(got, { type: 'video/mp4' })), download: name }); document.body.append(a); a.click(); a.remove(); msg.textContent = '저장했습니다. 내려받기 폴더에서 열어 보세요.';
    } catch { msg.textContent = '받다가 끊겼습니다. 다시 눌러 주세요.'; }
    finally { go.disabled = false; go.textContent = '영상 내려받기'; }
  };
  return el('div', { className: 'joined' }, go, msg);
}

/* everything agreed on, right above the button. DAYS and OFF: same as config.json and shop.py */
const DAYS = { film15: 3, film45: 5, film120: 7, film180: 7, film300: 10, detail10: 5, story3d: 7 }, OFF = ['12-25', '1-1', '2-8', '2-9', '3-1'];
const iso = (t) => `${+t.slice(5, 7)}월 ${+t.slice(8, 10)}일`;
const workday = (n) => { const t = new Date(); while (n) { t.setDate(t.getDate() + 1); if (t.getDay() % 6 && !OFF.includes(`${t.getMonth() + 1}-${t.getDate()}`)) n--; } return t; };
function summary(d) {
  const film = d.product !== 'detail10', n = DAYS[d.product], row = (a, ...b) => el('div', {}, el('dt', {}, a), el('dd', {}, ...b));
  return el('dl', { className: 'terms sumup' },
    row('만들 것', film ? `${WHAT[d.product]} 1편${d.size ? `, ${sizeKo(d.size)}` : ''}` : `${WHAT[d.product]} (가로 780픽셀)`, d.extra ? ', 상세페이지 그림 5장 무료' : ''),
    row('금액', el('b', {}, won(d.price))),
    row('고칠 수 있는 것', film ? '글자, 사진, 색, 음악, 장면 순서를 2번까지 고칩니다. 다른 제품이나 다른 영상 종류로 바꾸면 새 주문입니다.' : '글자, 사진, 색, 배치를 2번까지 고칩니다. 다른 제품으로 바꾸면 새 주문입니다.', d.extra ? ' 무료 그림 5장은 수정이 없습니다.' : ''),
    row('미리보기 날짜', d.wait?.queue ? `예상 ${iso(d.wait.new[d.product].preview)}. 순서가 되어 만들기 시작한 날부터 영업일 ${n}일 안에 보내 드립니다.` : `입금 확인 뒤 영업일 ${n}일. 오늘 입금이 확인되면 ${day(workday(n))}까지입니다.`),
    row('들어 있지 않은 것', '촬영, 모델, 성우 목소리, 채널에 대신 올리는 일. ', el('a', { href: '../#nogo', target: '_blank' }, '받지 않는 작업 보기')),
    row('환불', '만들기 시작하기 전에는 모두 돌려 드립니다. 미리보기를 보낸 뒤에는 돌려 드리는 대신 2번까지 고쳐 드립니다.'),
    row('입금 기한', '확정하고 3일입니다. 지나면 맡아 둔 자리를 풉니다.'));
}

function waiting(l, fix) {
  if (fix) say(`고칠 내용을 받았습니다. 대기 ${l.place}번째입니다`, '빈자리가 나면 가장 먼저 고치고 메일로 알려 드립니다.');
  else say(`입금을 확인했습니다. 대기 ${l.place}번째입니다`, '순서가 되면 메일로 알려 드립니다. 앞 주문이 끝날 때마다 이 화면의 날짜도 새로 계산됩니다.');
  const row = (a, b) => el('div', {}, el('dt', {}, a), el('dd', {}, b));
  return [el('dl', { className: 'terms sumup' }, row('앞에 있는 주문', `${l.ahead}건`), row(fix ? '고치기 시작 예상' : '만들기 시작 예상', iso(l.start)), row(fix ? '고친 미리보기 예상' : '미리보기 예상', iso(l.preview)), ...(fix ? [] : [row('취소', '만들기 시작하기 전에는 취소하실 수 있고 모두 돌려 드립니다. 받은 메일에 답장해 주세요.')]))];
}

const VIEW = {
  new: () => say('접수됐어요', '사진을 보고 있습니다. 장면 그림이 준비되면 메일로 알려 드립니다. 아직 내실 돈은 없습니다.'),
  taken(d) {
    if (!d.ask) return VIEW.new();
    say('사진이 조금 더 필요합니다', '장면 그림을 만들기 전에 아래 사진을 올려 주세요. 아직 내실 돈은 없습니다.');
    return [el('ul', { className: 'memo asklist' }, ...d.ask.map((x) => el('li', {}, x))), fixForm('photos', '', null, true)];
  },
  story(d) {
    say('이렇게 만들려고 합니다', '그림과 문구를 보고 골라 주세요. 여기까지는 무료입니다.');
    const st = d.story, b = [el('ol', { className: 'scenes' }, ...st.scenes.map((x, i) => el('li', {}, el('img', { src: x.img, alt: `${i + 1}번째 장면` }), el('p', {}, x.text))))];
    if (st.note) b.push(el('p', { className: 'memo' }, st.note));
    if (d.price) b.push(okForm('story_ok', '이대로 만들어 주세요', [el('h2', {}, '확정하기 전에 확인해 주세요'), summary(d),
      el('label', {}, '입금하실 분 이름', el('span', { className: 'hint' }, '통장에 찍힐 이름을 똑같이 적어 주세요. 누르면 입금 안내를 메일로 보내 드립니다.'), el('input', { type: 'text', name: 'payer', maxLength: 30, autocomplete: 'name' })),
      ...(d.wait?.texts ? [el('p', { className: d.wait.queue ? 'wait' : 'wait ready' }, d.wait.texts[d.product])] : []), ...(d.wait?.queue ? [ el('label', { className: 'agree' }, el('input', { type: 'checkbox', name: 'wait_ok' }), el('span', {}, '순서와 시작 예상일을 확인했고, 기다리겠습니다.'))] : [])],
      (f) => f.elements.payer.value.trim() && (!d.wait?.queue || f.elements.wait_ok.checked) && { payer: f.elements.payer.value.trim(), wait_ok: d.wait?.queue ? '1' : '0' }, d.wait?.queue ? '입금하실 분 이름을 적고, 기다리는 순서를 확인해 주세요.' : '입금하실 분 이름을 적어 주세요.'));
    if (d.story_left > 0) b.push(fixForm('story_fix', '고치고 싶어요')); else b.push(el('p', { className: 'note' }, '그림은 한 번 고쳤습니다. 더 바꾸고 싶으면 받은 메일에 답장해 주세요.'));
    return b;
  },
  story_fix: () => say('고칠 내용을 받았습니다', '그림을 다시 만들어 메일로 알려 드립니다.'),
  await_pay(d) {
    say('입금을 기다리고 있습니다', `${won(d.price)}을 "${d.payer}" 이름으로 보내 주세요. 확인되면 메일로 알려 드립니다. ${d.wait?.queue ? `지금 입금하시면 대기 순서로 들어가고, 만들기 시작 예상일은 ${iso(d.wait.new[d.product].start)}입니다. ` : ''}${d.released ? '3일이 지나 맡아 둔 자리는 풀었습니다. 지금 입금하셔도 같은 금액으로 만들고, 순서는 입금이 확인된 때부터 다시 잡습니다.' : d.hold ? `${day(d.hold)}까지 자리를 맡아 둡니다.` : ''}`);
    if (!d.pay) return [el('p', { className: 'memo' }, '입금 안내를 준비하고 있습니다. 10분쯤 뒤에 이 화면을 새로 고쳐 주세요. 메일로도 보내 드립니다.')];
    const pic = () => el('img', { src: d.pay.img, alt: '입금 안내 그림', width: 864, height: 1152 }); if (!d.pay.num) return [el('div', { className: 'card' }, pic())];
    /* a tap anywhere on the picture copies the number; it is shown as text only when copying fails */
    const msg = el('p', { className: 'copied', role: 'status' }, ''), num = el('b', { className: 'num', hidden: true }, d.pay.num), card = el('button', { type: 'button', className: 'card' }, pic(), msg); card.setAttribute('aria-label', '계좌번호 복사하기'); let t;
    card.onclick = async () => {
      let ok = false;
      try { await navigator.clipboard.writeText(d.pay.num); ok = true; } catch { num.hidden = false; getSelection().selectAllChildren(num); try { ok = document.execCommand('copy'); } catch { /* the number stays selected */ } if (ok) num.hidden = true; }
      msg.textContent = ok ? '계좌번호를 복사했어요' : '아래 번호를 길게 눌러 복사해 주세요'; msg.classList.add('on'); clearTimeout(t); t = setTimeout(() => msg.classList.remove('on'), 2500);
    };
    return [card, el('p', { className: 'tapline' }, '그림을 누르면 계좌번호가 복사돼요'), num];
  },
  paid: (d) => d.line ? waiting(d.line) : say('입금을 확인했습니다. 만들고 있습니다', d.due ? `${day(d.due)}까지 미리보기를 보내 드립니다.` : '미리보기가 준비되면 메일로 알려 드립니다.'),
  draft(d) {
    say('미리보기가 나왔습니다', `보기용이라 글자가 겹쳐 있고 화질이 낮습니다. 확정하면 깨끗한 원본을 드립니다. 고치기는 ${d.left}번 남았습니다.`);
    const keep = el('p', { className: 'memo' }, d.parked ? '그동안 다음 주문을 먼저 만들고 있어요. ' : '한 시간 안에 답이 없으면 그동안 다음 주문을 먼저 만들고 있을게요. ', '주문과 파일, 남은 수정 횟수는 그대로 있으니 편하실 때 답해 주세요. 확정하시면 원본을 바로 드리고, 고칠 곳을 적어 주시면 다음 빈자리에서 가장 먼저 고칩니다.');
    const [b, v] = media(d.draft), r = (val, t, h, on) => el('label', {}, el('input', { type: 'radio', name: 'delivery', value: val, checked: on }), el('span', {}, t, el('span', { className: 'hint' }, h)));
    b.push(keep);
    if (d.left > 0) b.push(fixForm('fix', '고쳐 주세요', v));
    b.push(okForm('ok', '확정하기', [el('fieldset', {}, el('legend', {}, '원본을 어떻게 받을까요?'), el('div', { className: 'radio' }, r('mail', '메일로 받기', '받는 주소를 메일로 보냅니다. 7일 뒤 지웁니다.', true), r('web', '이 화면에서 받기', '바로 내려받습니다. 3일 뒤 지웁니다.'))),
      el('label', { className: 'agree' }, el('input', { type: 'checkbox', name: 'show' }), el('span', {}, '이 영상을 상품극장 견본으로 보여 줘도 됩니다. (선택)')), el('p', { className: 'hint' }, '확정하면 더 고칠 수 없습니다.')],
      (f) => ({ delivery: f.elements.delivery.value, show: f.elements.show.checked ? '1' : '0' }), ''));
    return b;
  },
  revision: (d) => d.line ? waiting(d.line, true) : say('고칠 내용을 받았습니다', '고친 미리보기가 준비되면 메일로 알려 드립니다.'),
  confirmed: (d) => say('확정했습니다', d.delivery === 'kakao' ? '카카오톡 대화방으로 원본을 보내 드립니다.' : '원본을 준비하고 있습니다. 준비되면 메일로 알려 드립니다.'),
  done(d) {
    const f = d.final;
    if (d.delivery === 'kakao') return say('카카오톡으로 보내 드렸습니다', '파일을 꼭 저장해 주세요. 놓치셨으면 30일 안에 한 번 다시 드립니다.');
    say('원본이 준비됐습니다', `${day(f.until)}에 지웁니다. 그 전에 꼭 저장해 주세요.`); const parts = Array.isArray(f.v) && f.v, [b] = media(parts ? { ...f, v: null } : f, true), n = (u, x) => `${u}&download=${encodeURIComponent(`shorts-${d.no}${x}`)}`;
    const links = [...(parts ? [joined(parts, `shorts-${d.no}.mp4`)] : f.v ? [el('a', { className: 'go get', href: n(f.v, '.mp4') }, '영상 내려받기')] : []), ...(f.imgs || []).map((u, i) => el('a', { className: 'pick', href: n(u, `-${String(i + 1).padStart(2, '0')}.jpg`) }, `그림 ${i + 1} 내려받기`))];
    return [el('div', { className: 'links' }, ...links), ...b];
  },
  closed: () => say('파일을 지웠습니다', '약속한 날짜가 지나 원본을 지웠습니다. 놓치셨으면 받은 메일에 답장해 주세요. 30일 안에 한 번 다시 드립니다.'),
  refused: () => say('이번 작업은 맡기 어렵습니다', '자세한 내용은 메일로 알려 드렸습니다. 내실 돈은 없습니다.'),
  cancelled: () => say('취소된 주문입니다', '다시 만들고 싶으면 새로 신청해 주세요.'),
};

async function load() {
  let d; try { d = await rpc('page_get', { k }); } catch { return say('주문을 불러오지 못했습니다', '인터넷 연결을 확인하고 새로 고침해 주세요.'); }
  if (!d.ok) return say('주문을 찾을 수 없습니다', '메일에 있는 주소를 그대로 눌러 주세요. 접수하고 90일이 지나면 자료를 지웁니다.');
  const at = AT[d.status]; $('track').hidden = at === undefined;
  $('track').replaceChildren(...STEPS.map((t, i) => el('li', { className: i < at ? 'past' : i === at ? 'now' : '' }, t)));
  const [w, h] = (d.size || '1080x1920').split('x'); $('body').style.setProperty('--ar', w / h); $('body').classList.toggle('wide', +w > +h);
  $('body').replaceChildren(...(VIEW[d.status](d) || [])); $('foot').textContent = `접수번호 ${d.no}. ${WHAT[d.product]}${d.size ? `, ${sizeKo(d.size)}` : ''}. 이 화면은 주소를 아는 사람만 볼 수 있습니다.`;
}
load();
