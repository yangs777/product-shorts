const EN = document.documentElement.lang === 'en', T = (ko, en) => (EN ? en : ko);
const API = 'https://ixixqkqviounmfyphlqv.supabase.co', KEY = 'sb_publishable_FOa5XEADnq9gl5Z2sLHcoA_TtRXDCf8', k = location.hash.slice(1), $ = (i) => document.getElementById(i);
const rpc = (n, b) => fetch(`${API}/rest/v1/rpc/${n}`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => { if (!r.ok) throw 0; return r.json(); });
const el = (tag, attrs = {}, ...kids) => { const e = document.createElement(tag); for (const [a, v] of Object.entries(attrs)) a in e && a !== 'list' ? (e[a] = v) : e.setAttribute(a, v); e.append(...kids); return e; };
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), md = (m, d) => T(`${m}월 ${d}일`, `${MON[m - 1]} ${d}`);
const won = (n) => T(n.toLocaleString('ko-KR') + '원', '$' + n), day = (t) => { const d = new Date(t); return md(d.getMonth() + 1, d.getDate()); };
const WHAT = { film15: T('쇼핑 쇼츠 15초', '15-second video'), film45: T('쇼핑 쇼츠 45초', '45-second video'), film120: T('상품 영상 2분', '2-minute video'), film180: T('상품 영상 3분', '3-minute video'), film300: T('상품 영상 5분', '5-minute video'), detail10: '상세페이지 그림 10장', story3d: '3D 이야기', event60: '행사 영상 1분', event180: '행사 영상 3분', event300: '행사 영상 5분', tale60: '우리 이야기 영화 1분', tale180: '우리 이야기 영화 3분' }, tale = (d) => d.product.startsWith('tale');
const SHAPE = { '1080x1920': T('세로 9:16', 'vertical 9:16'), '1920x1080': T('가로 16:9', 'widescreen 16:9'), '1080x1080': T('정사각 1:1', 'square 1:1') }, sizeKo = (s) => `${SHAPE[s] || T('직접 정한 크기', 'your own size')} (${s.replace('x', '×')})`;
const STEPS = T(['접수', '그림 보기', '입금', '미리보기', '받기'], ['Request', 'Scenes', 'Payment', 'Preview', 'Done']), AT = { new: 0, taken: 0, story: 1, story_fix: 1, await_pay: 2, paid: 3, draft: 3, revision: 3, confirmed: 4, done: 4, closed: 5 };
const say = (h, s = '') => { $('h').textContent = h; $('s').textContent = s; };
let busy = false;

const shrink = async (file) => {
  const b = await createImageBitmap(file, { imageOrientation: 'from-image' }), q = Math.min(1, 2000 / Math.max(b.width, b.height)), c = el('canvas', { width: Math.round(b.width * q), height: Math.round(b.height * q) });
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(b, 0, 0, c.width, c.height);
  return new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.88));
};

/* what to change: words and up to five pictures */
function fixForm(act, button, video, more) {   // more: we asked for pictures, words are optional
  const note = el('textarea', { name: 'note', maxLength: 1000 }), pics = el('input', { type: 'file', multiple: true, accept: 'image/jpeg,image/png,image/webp,image/heic' }), e = el('p', { className: 'err', role: 'alert' }), go = el('button', { className: 'go line', type: 'submit' }, more ? T('사진 보내기', 'Send photos') : T('고칠 내용 보내기', 'Send my changes'));
  const label = el('label', {}, more ? T('하실 말씀', 'Your message') : T('고칠 곳', 'What should change?'), el('span', { className: 'hint' }, more ? T('없는 사진이 있으면 없다고 적어 주세요.', 'If you do not have one of these photos, just say so.') : T('한 번에 모아서 적어 주세요.', 'Please list everything in one go.')), note), f = el('form', { noValidate: true }, label);
  if (video) f.append(el('button', { type: 'button', className: 'small', onclick: () => { note.value += `${note.value && !note.value.endsWith('\n') ? '\n' : ''}${Math.floor(video.currentTime)}${T('초', ' s')}: `; note.focus(); } }, T('지금 보는 장면의 시간 넣기', 'Add the time of the scene I am watching')));
  f[more ? 'prepend' : 'append'](el('label', {}, T('사진 첨부', 'Add photos'), el('span', { className: 'hint' }, more ? T('한 번에 5장까지 고를 수 있습니다.', 'Up to 5 at a time.') : T('바꿀 사진이 있으면 5장까지. 영상은 주소를 위에 적어 주세요.', 'Up to 5, if you want to swap photos. For a video, paste its link above.')), pics)); f.append(e, go);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); if (busy) return; const text = note.value.trim(); if (!text && !(more && pics.files.length)) { e.textContent = more ? T('사진을 고르거나 하실 말씀을 적어 주세요.', 'Please choose photos or write a message.') : T('고칠 곳을 적어 주세요.', 'Please write what should change.'); note.focus(); return; }
    busy = go.disabled = true; go.textContent = T('보내는 중', 'Sending');
    try {
      const list = []; for (const p of [...pics.files].slice(0, 5)) try { list.push(await shrink(p)); } catch { e.textContent = T(`${p.name} 사진은 열 수 없습니다. 빼고 다시 보내 주세요.`, `We cannot open ${p.name}. Please leave it out and send again.`); return; }
      const d = await rpc('page_act', { k, act, p: { note: text, files: list.length } });
      if (!d.ok) { e.textContent = T('이미 요청을 받았거나 고칠 수 있는 횟수를 다 썼습니다.', 'We already have your request, or all changes are used up.'); return; }
      let lost = 0; for (const [i, b] of list.entries()) if (!(await fetch(`${API}/storage/v1/object/order-files/${d.id}/${d.tag}_${i + 1}.jpg`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'image/jpeg' }, body: b }).then((r) => r.ok, () => false))) lost++;
      await load(); if (lost) $('s').textContent += T(` 사진 ${lost}장이 전송되지 않았습니다. 받은 메일에 답장으로 보내 주세요.`, ` ${lost} photo(s) did not arrive. Please reply to our mail and tell us.`);
    } catch { e.textContent = T('보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.', 'That did not go through. Please try again in a moment.'); }
    finally { busy = go.disabled = false; go.textContent = more ? T('사진 보내기', 'Send photos') : T('고칠 내용 보내기', 'Send my changes'); }
  };
  return more ? f : el('details', { className: 'fix' }, el('summary', {}, button), f);
}
function okForm(act, button, fields, pick, wrong) {
  const e = el('p', { className: 'err', role: 'alert' }), go = el('button', { className: 'go', type: 'submit' }, button), f = el('form', { noValidate: true, className: 'ok' }, ...fields, e, go);
  f.onsubmit = async (ev) => {
    ev.preventDefault(); if (busy) return; const p = pick(f); if (!p) { e.textContent = wrong; return; }
    busy = go.disabled = true;
    try { const d = await rpc('page_act', { k, act, p }); if (d.ok) { await load(); scrollTo(0, 0); } else e.textContent = d.error === 'wait' ? T('그사이 기다리는 순서가 생겼습니다. 화면을 새로 고쳐 확인해 주세요.', 'A waiting line has formed in the meantime. Please reload the page and check.') : T('이미 처리되었습니다. 화면을 새로 고쳐 주세요.', 'This is already done. Please reload the page.'); }
    catch { e.textContent = T('보내지 못했습니다. 잠시 뒤 다시 눌러 주세요.', 'That did not go through. Please try again in a moment.'); } finally { busy = go.disabled = false; }
  };
  return f;
}
const media = (m, controls) => {
  const out = []; let v = null;
  if (m.v) { v = el('video', { src: m.v, controls: true, playsInline: true, preload: 'metadata' }); v.setAttribute('controlslist', 'nodownload'); v.oncontextmenu = () => !!controls; out.push(el('div', { className: 'player' }, v)); }
  if (m.imgs?.length) out.push(el('div', { className: 'pages' }, ...m.imgs.map((u, i) => el('img', { src: u, alt: `상세페이지 그림 ${i + 1}`, loading: 'lazy' }))));
  return [out, v];
};

/* a long video lies on the server in pieces: fetched in order and saved as one file */
function joined(urls, name) {
  const go = el('button', { type: 'button', className: 'go' }, T('영상 내려받기', 'Download the video')), msg = el('p', { className: 'hint', role: 'status' }, T('긴 영상이라 받는 데 시간이 걸립니다. 컴퓨터에서 와이파이로 받으시면 편합니다.', 'This is a long video, so the download takes a while. A computer on Wi-Fi works best.'));
  go.onclick = async () => {
    go.disabled = true;
    try {
      const got = []; for (const [i, u] of urls.entries()) { go.textContent = T(`받는 중 ${Math.round(i / urls.length * 100)}%`, `Downloading ${Math.round(i / urls.length * 100)}%`); const r = await fetch(u); if (!r.ok) throw 0; got.push(await r.blob()); }
      const a = el('a', { href: URL.createObjectURL(new Blob(got, { type: 'video/mp4' })), download: name }); document.body.append(a); a.click(); a.remove(); msg.textContent = T('저장했습니다. 내려받기 폴더에서 열어 보세요.', 'Saved. Look in your downloads folder.');
    } catch { msg.textContent = T('받다가 끊겼습니다. 다시 눌러 주세요.', 'The download was cut off. Please press again.'); }
    finally { go.disabled = false; go.textContent = T('영상 내려받기', 'Download the video'); }
  };
  return el('div', { className: 'joined' }, go, msg);
}

/* everything agreed on, right above the button. DAYS: same as config.json, weekends count */
const DAYS = { film15: 1, film45: 2, film120: 3, film180: 3, film300: 5, detail10: 2, story3d: 7, event60: 2, event180: 3, event300: 5, tale60: 3, tale180: 5 };
const iso = (t) => md(+t.slice(5, 7), +t.slice(8, 10));
const later = (n) => { const t = new Date(); t.setDate(t.getDate() + n); return t; };
function summary(d) {
  const film = d.product !== 'detail10', times = d.limit === 1 ? '한 번' : '두 번', n = DAYS[d.product], e = d.event?.date && d.event, last = e && new Date(new Date(`${e.date}T12:00:00`) - (n + 2) * 864e5), row = (a, ...b) => el('div', {}, el('dt', {}, a), el('dd', {}, ...b));
  return el('dl', { className: 'terms sumup' },
    row(T('만들 것', 'You get'), film ? T(`${WHAT[d.product]} 1편${d.size ? `, ${sizeKo(d.size)}` : ''}`, `One ${WHAT[d.product]}, ${sizeKo(d.size)}`) : `${WHAT[d.product]} (가로 780픽셀)`, d.extra ? ', 상세페이지 그림 5장 무료' : ''),
    ...(e ? [row('행사', `${e.kind}, ${iso(e.date)}`), row('나올 이름', e.names), ...(e.place ? [row('시간과 장소', e.place)] : []), row('노래', e.song || '저희가 골라 드립니다')] : []),
    ...(tale(d) ? [row('함께 드리는 것', '제목이 들어간 포스터 그림 1장'), ...(d.event?.need ? [row('필요한 날', iso(d.event.need))] : [])] : []),
    row(T('금액', 'Price'), el('b', {}, won(d.price))),
    row(T('고칠 수 있는 것', 'Changes'), e ? `글자, 사진, 음악, 장면 순서를 ${times} 고칠 수 있습니다. 이름과 날짜를 저희가 잘못 넣었으면 횟수에 넣지 않습니다.` : tale(d) ? `글자, 음악, 장면 순서와 그림 ${d.product === 'tale60' ? 3 : 5}장까지 ${times} 고칠 수 있습니다. 이름이나 글자를 저희가 잘못 넣었으면 횟수에 넣지 않습니다. 이야기를 새로 바꾸면 새 주문입니다.` : film ? T(`글자, 사진, 색, 음악, 장면 순서를 ${times} 고칠 수 있습니다. 다른 제품이나 다른 영상 종류로 바꾸면 새 주문입니다.`, 'Two rounds: text, photos, colors, music and the order of the scenes. A different product or a different style is a new order.') : `글자, 사진, 색, 배치를 ${times} 고칠 수 있습니다. 다른 제품으로 바꾸면 새 주문입니다.`, d.extra ? ' 무료 그림 5장은 수정이 없습니다.' : ''),
    row(T('미리보기 날짜', 'Preview'), d.wait?.queue ? T(`예상 ${iso(d.wait.new[d.product].preview)}. 순서가 되어 만들기 시작하면 늦어도 ${n}일 안에 보내 드립니다.`, `Expected ${iso(d.wait.new[d.product].preview)}. Once we start on your video, it takes ${n * 24} hours at most.`) : T(`입금을 확인하고 늦어도 ${n}일 안. 오늘 확인되면 ${day(later(n))}까지입니다. 주말도 똑같이 셉니다.`, `Within ${n * 24} hours after we confirm your payment. Weekends count too.`)),
    row(T('들어 있지 않은 것', 'Not included'), tale(d) ? '목소리, 인물이 직접 걷거나 말하는 움직임, 인쇄. ' : T('촬영, 모델, 성우 목소리, 채널에 대신 올리는 일. ', 'Filming, models, voice actors, posting on your channels. '), el('a', { href: '../#nogo', target: '_blank' }, T('받지 않는 작업 보기', 'Work we do not take'))),
    row(T('환불', 'Refunds'), T(`만들기 시작하기 전에는 모두 돌려 드립니다. 미리보기를 보낸 뒤에는 돌려 드리는 대신 ${times} 고쳐 드립니다.`, 'A full refund until we start. After the preview is sent there is no refund, but two rounds of changes.')),
    row(T('입금 기한', 'Pay within'), T(`확정하고 3일입니다. 지나면 맡아 둔 자리를 풉니다.${e ? ` 행사일에 맞추려면 늦어도 ${day(last)}까지 입금해 주셔야 합니다.` : ''}`, '3 days after you approve. After that we release your place.')));
}

function waiting(l, fix) {
  if (fix) say(T(`고칠 내용을 받았습니다. 대기 ${l.place}번째입니다`, `We got your changes. You are number ${l.place} in line`), T('빈자리가 나면 가장 먼저 고치고 메일로 알려 드립니다.', 'They go first as soon as a place is free. You get a mail.'));
  else say(T(`입금을 확인했습니다. 대기 ${l.place}번째입니다`, `Payment received. You are number ${l.place} in line`), T('순서가 되면 메일로 알려 드립니다. 앞 주문이 끝날 때마다 이 화면의 날짜도 새로 계산됩니다.', 'You get a mail when it is your turn. The dates here are updated each time an order before yours is finished.'));
  const row = (a, b) => el('div', {}, el('dt', {}, a), el('dd', {}, b));
  return [el('dl', { className: 'terms sumup' }, row(T('앞에 있는 주문', 'Orders before yours'), T(`${l.ahead}건`, String(l.ahead))), row(T(fix ? '고치기 시작 예상' : '만들기 시작 예상', 'Expected start'), iso(l.start)), row(T(fix ? '고친 미리보기 예상' : '미리보기 예상', 'Expected preview'), iso(l.preview)), ...(fix ? [] : [row(T('취소', 'Cancel'), T('만들기 시작하기 전에는 취소하실 수 있고 모두 돌려 드립니다. 받은 메일에 답장해 주세요.', 'You can cancel for a full refund until we start. Just reply to our mail.'))]))];
}

const VIEW = {
  new: (d) => say(T('접수됐어요', 'We got your request'), d && tale(d) ? '적어 주신 이야기를 읽고 있습니다. 주인공 그림과 포스터가 준비되면 메일로 알려 드립니다. 아직 내실 돈은 없습니다.' : T('사진을 보고 있습니다. 장면 그림이 준비되면 메일로 알려 드립니다. 아직 내실 돈은 없습니다.', 'We are looking at your photos. You get a mail when your scenes are ready. There is nothing to pay yet.')),
  taken(d) {
    if (!d.ask) return VIEW.new(d);
    say(T('사진이 조금 더 필요합니다', 'We need a few more photos'), T('장면 그림을 만들기 전에 아래 사진을 올려 주세요. 아직 내실 돈은 없습니다.', 'Please add these photos before we draw your scenes. There is nothing to pay yet.'));
    return [el('ul', { className: 'memo asklist' }, ...d.ask.map((x) => el('li', {}, x))), fixForm('photos', '', null, true)];
  },
  story(d) {
    say(T('이렇게 만들려고 합니다', 'This is how your video could look'), tale(d) ? '주인공 그림과 포스터, 아래 장면 목록을 보고 골라 주세요. 여기까지는 무료입니다.' : T('그림과 문구를 보고 골라 주세요. 여기까지는 무료입니다.', 'Look at the pictures and the text, then choose. Everything up to here is free.'));
    const st = d.story, b = [el('ol', { className: 'scenes' }, ...st.scenes.map((x, i) => el('li', {}, el('img', { src: x.img, alt: T(`${i + 1}번째 장면`, `Scene ${i + 1}`) }), el('p', {}, x.text))))];
    if (st.note) b.push(el('p', { className: 'memo' }, st.note));
    if (d.price) b.push(okForm('story_ok', T('이대로 만들어 주세요', 'Make it like this'), [el('h2', {}, T('확정하기 전에 확인해 주세요', 'Please check before you approve')), summary(d),
      ...(EN ? [el('p', { className: 'hint' }, 'You pay with PayPal on the next screen.')] : []), ...(EN ? [] : [el('label', {}, '입금하실 분 이름', el('span', { className: 'hint' }, '통장에 찍힐 이름을 똑같이 적어 주세요. 누르면 입금 안내를 메일로 보내 드립니다.'), el('input', { type: 'text', name: 'payer', maxLength: 30, autocomplete: 'name' }))]),
      ...(d.wait?.texts ? [el('p', { className: d.wait.queue ? 'wait' : 'wait ready' }, T(d.wait.texts, d.wait.texts_en)[d.product])] : []), ...(d.wait?.queue ? [ el('label', { className: 'agree' }, el('input', { type: 'checkbox', name: 'wait_ok' }), el('span', {}, T('순서와 시작 예상일을 확인했고, 기다리겠습니다.', 'I have seen my place in line and the expected start, and I will wait.')))] : [])],
      (f) => (EN || f.elements.payer.value.trim()) && (!d.wait?.queue || f.elements.wait_ok.checked) && { payer: EN ? 'PayPal' : f.elements.payer.value.trim(), wait_ok: d.wait?.queue ? '1' : '0' }, d.wait?.queue ? T('입금하실 분 이름을 적고, 기다리는 순서를 확인해 주세요.', 'Please confirm the waiting line first.') : '입금하실 분 이름을 적어 주세요.'));
    if (d.story_left > 0) b.push(fixForm('story_fix', T('고치고 싶어요', 'I would like a change'))); else b.push(el('p', { className: 'note' }, T('그림은 한 번 고쳤습니다. 더 바꾸고 싶으면 받은 메일에 답장해 주세요.', 'The scenes were changed once. If you need more, please reply to our mail.')));
    return b;
  },
  story_fix: () => say(T('고칠 내용을 받았습니다', 'We got your changes'), T('그림을 다시 만들어 메일로 알려 드립니다.', 'We are drawing the scenes again. You get a mail when they are ready.')),
  await_pay(d) {
    if (EN) {
      say(`Please pay $${d.price} with PayPal`, `Write the order number in the PayPal note, so we can match your payment. You get a mail when it is confirmed. ${d.wait?.queue ? `If you pay now you join the waiting line, and we expect to start on ${iso(d.wait.new[d.product].start)}. ` : ''}${d.released ? 'Three days have passed, so we released your place. You can still pay the same price, and your place in line starts when the payment is confirmed.' : d.hold ? `We hold your place until ${day(d.hold)}.` : ''}`);
      if (!/^https:\/\/paypal\.me\//.test(d.pay?.url)) return [el('p', { className: 'memo' }, 'We are getting your payment link ready. Please reload this page in about 10 minutes. You also get it by mail.')];
      const msg = el('span', { className: 'hint', role: 'status' }, 'Tap to copy'), no = el('button', { type: 'button', className: 'go line no' }, d.no, msg);
      no.onclick = async () => { try { await navigator.clipboard.writeText(d.no); msg.textContent = 'Copied'; } catch { getSelection().selectAllChildren(no); msg.textContent = 'Please copy it by hand'; } };
      return [el('ol', { className: 'paysteps' }, el('li', {}, el('b', {}, 'Copy your order number'), no), el('li', {}, el('b', {}, `Pay $${d.price} USD`), el('a', { className: 'go', href: d.pay.url, target: '_blank', rel: 'noopener noreferrer' }, 'Open PayPal'), el('span', { className: 'hint' }, 'The amount is already filled in. Paste the order number into the note.')), el('li', {}, el('b', {}, 'Wait for our mail'), el('span', { className: 'hint' }, 'We check payments ourselves, within 24 hours. A screenshot is not needed.')))];
    }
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
  paid: (d) => d.line ? waiting(d.line) : say(T('입금을 확인했습니다. 만들고 있습니다', 'Payment received. We are making your video'), d.due ? T(`${day(d.due)}까지 미리보기를 보내 드립니다.`, `You get your preview by ${day(d.due)}.`) : T('미리보기가 준비되면 메일로 알려 드립니다.', 'You get a mail when the preview is ready.')),
  draft(d) {
    say(T('미리보기가 나왔습니다', 'Your preview is ready'), T(`보기용이라 글자가 겹쳐 있고 화질이 낮습니다. 확정하면 깨끗한 원본을 드립니다. 고치기는 ${d.left}번 남았습니다.`, `This is a preview with a mark over it and lower quality. When you approve, you get the clean video. Changes left: ${d.left}.`));
    const keep = el('p', { className: 'memo' }, d.parked ? T('그동안 다음 주문을 먼저 만들고 있어요. ', 'We are working on the next order in the meantime. ') : T('한 시간 안에 답이 없으면 그동안 다음 주문을 먼저 만들고 있을게요. ', 'If we do not hear from you within an hour, we work on the next order in the meantime. '), T('주문과 파일, 남은 수정 횟수는 그대로 있으니 편하실 때 답해 주세요. 확정하시면 원본을 바로 드리고, 고칠 곳을 적어 주시면 다음 빈자리에서 가장 먼저 고칩니다.', 'Your order, files and remaining changes stay as they are, so answer whenever it suits you. If you approve, you get the video right away. If you ask for a change, it goes first in the next free place.'));
    const [b, v] = media(d.draft), r = (val, t, h, on) => el('label', {}, el('input', { type: 'radio', name: 'delivery', value: val, checked: on }), el('span', {}, t, el('span', { className: 'hint' }, h)));
    b.push(keep);
    if (d.left > 0) b.push(fixForm('fix', T('고쳐 주세요', 'Ask for changes'), v));
    b.push(okForm('ok', T('확정하기', 'Approve'), [el('fieldset', {}, el('legend', {}, T('원본을 어떻게 받을까요?', 'How would you like to get the video?')), el('div', { className: 'radio' }, r('mail', T('메일로 받기', 'By mail'), T('받는 주소를 메일로 보냅니다. 7일 뒤 지웁니다.', 'We mail you a link. Deleted after 7 days.'), true), r('web', T('이 화면에서 받기', 'On this page'), T('바로 내려받습니다. 3일 뒤 지웁니다.', 'Download it here. Deleted after 3 days.')))),
      el('label', { className: 'agree' }, el('input', { type: 'checkbox', name: 'show' }), el('span', {}, T('이 영상을 상품극장 견본으로 보여 줘도 됩니다. (선택)', 'You may show this video as a sample of your work. (optional)'))), el('p', { className: 'hint' }, T('확정하면 더 고칠 수 없습니다.', 'After you approve, no more changes are possible.'))],
      (f) => ({ delivery: f.elements.delivery.value, show: f.elements.show.checked ? '1' : '0' }), ''));
    return b;
  },
  revision: (d) => d.line ? waiting(d.line, true) : say(T('고칠 내용을 받았습니다', 'We got your changes'), T('고친 미리보기가 준비되면 메일로 알려 드립니다.', 'You get a mail when the new preview is ready.')),
  confirmed: (d) => say(T('확정했습니다', 'Approved'), d.delivery === 'kakao' ? '카카오톡 대화방으로 원본을 보내 드립니다.' : T('원본을 준비하고 있습니다. 준비되면 메일로 알려 드립니다.', 'We are getting your video ready. You get a mail in a few minutes.')),
  done(d) {
    const f = d.final;
    if (d.delivery === 'kakao') return say('카카오톡으로 보내 드렸습니다', '파일을 꼭 저장해 주세요. 놓치셨으면 30일 안에 한 번 다시 드립니다.');
    say(T('원본이 준비됐습니다', 'Your video is ready'), T(`${day(f.until)}에 지웁니다. 그 전에 꼭 저장해 주세요.`, `We delete it on ${day(f.until)}. Please save it before then.`)); const parts = Array.isArray(f.v) && f.v, [b] = media(parts ? { ...f, v: null } : f, true), n = (u, x) => `${u}&download=${encodeURIComponent(`shorts-${d.no}${x}`)}`;
    const links = [...(parts ? [joined(parts, `shorts-${d.no}.mp4`)] : f.v ? [el('a', { className: 'go get', href: n(f.v, '.mp4') }, T('영상 내려받기', 'Download the video'))] : []), ...(f.imgs || []).map((u, i) => el('a', { className: 'pick', href: n(u, `-${String(i + 1).padStart(2, '0')}.jpg`) }, tale(d) ? '포스터 내려받기' : `그림 ${i + 1} 내려받기`))];
    return [el('div', { className: 'links' }, ...links), ...b];
  },
  closed: () => say(T('파일을 지웠습니다', 'Your files are deleted'), T('약속한 날짜가 지나 원본을 지웠습니다. 놓치셨으면 받은 메일에 답장해 주세요. 30일 안에 한 번 다시 드립니다.', 'The date we told you has passed, so we deleted the video. If you missed it, reply to our mail. We send it once more within 30 days.')),
  refused: () => say(T('이번 작업은 맡기 어렵습니다', 'We cannot take this one'), T('자세한 내용은 메일로 알려 드렸습니다. 내실 돈은 없습니다.', 'Please see our mail. You owe nothing.')),
  cancelled: () => say(T('취소된 주문입니다', 'This order is cancelled'), T('다시 만들고 싶으면 새로 신청해 주세요.', 'If you want to try again, please send a new request.')),
};

async function load() {
  let d; try { d = await rpc('page_get', { k }); } catch { return say(T('주문을 불러오지 못했습니다', 'We could not load your order'), T('인터넷 연결을 확인하고 새로 고침해 주세요.', 'Please check your connection and reload.')); }
  if (!d.ok) return say(T('주문을 찾을 수 없습니다', 'We cannot find this order'), T('메일에 있는 주소를 그대로 눌러 주세요. 접수하고 90일이 지나면 자료를 지웁니다.', 'Please use the link exactly as it is in our mail. We delete orders after 90 days.'));
  if ((d.lang === 'en') !== EN) return location.replace(new URL((EN ? '../../p/' : '../en/p/') + location.hash, location.href));
  const at = AT[d.status]; $('track').hidden = at === undefined;
  $('track').replaceChildren(...STEPS.map((t, i) => el('li', { className: i < at ? 'past' : i === at ? 'now' : '' }, t)));
  const [w, h] = (d.size || '1080x1920').split('x'); $('body').style.setProperty('--ar', w / h); $('body').classList.toggle('wide', +w > +h);
  $('body').replaceChildren(...(VIEW[d.status](d) || [])); $('foot').textContent = T(`접수번호 ${d.no}. ${WHAT[d.product]}${d.size ? `, ${sizeKo(d.size)}` : ''}. 이 화면은 주소를 아는 사람만 볼 수 있습니다.`, `Order ${d.no}. ${WHAT[d.product]}, ${sizeKo(d.size)}. Only people with this address can see this page. Dates are in your local time.`);
}
load();
