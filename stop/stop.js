const API = 'https://ixixqkqviounmfyphlqv.supabase.co', KEY = 'sb_publishable_FOa5XEADnq9gl5Z2sLHcoA_TtRXDCf8', k = new URLSearchParams(location.search).get('k') || '', go = document.getElementById('go');
const say = (ko, en) => { const e = document.createElement('span'); e.lang = 'en'; e.textContent = en; document.getElementById('s').replaceChildren(ko, document.createElement('br'), e); };
const reply = () => say('처리하지 못했습니다. 다시 눌러 주시거나, 받으신 메일에 "수신거부"라고 답장해 주세요.', 'That did not work. Please press again, or reply "unsubscribe" to the mail.');
go.onclick = async () => {
  go.disabled = true;
  try {
    const r = await fetch(`${API}/rest/v1/rpc/stop_mail`, { method: 'POST', headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ k }) }), d = r.ok ? await r.json() : {};
    if (!d.ok) return reply();
    say('수신거부가 처리되었습니다. 다시 보내지 않습니다.', 'You are unsubscribed. We will not write again. Free of charge.'); go.remove();
  } catch { reply(); } finally { go.disabled = false; }
};
