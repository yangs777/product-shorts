/* reading pages: a visit that starts here is counted here (per day and source, nothing about the person), and the links keep the source for the order */
const API = 'https://ixixqkqviounmfyphlqv.supabase.co', KEY = 'sb_publishable_FOa5XEADnq9gl5Z2sLHcoA_TtRXDCf8';
const q = new URLSearchParams(location.search), host = document.referrer && new URL(document.referrer).hostname, out = host && host !== location.hostname ? host : '';
const src = q.get('from') || (q.get('n_media') ? 'ad' : '') || q.get('utm_source') || out || 'direct', kw = q.get('n_query') || q.get('n_keyword') || q.get('utm_term') || '';
if (!sessionStorage.src) {
  sessionStorage.src = src + (kw ? ' | ' + kw : '');
  if (!navigator.webdriver) fetch(`${API}/rest/v1/rpc/hit`, { method: 'POST', keepalive: true, headers: { apikey: KEY, 'content-type': 'application/json' }, body: JSON.stringify({ src, kw }) }).catch(() => {});
}
if (!location.search && out) q.set('utm_source', out);
if ([...q].length) for (const a of document.querySelectorAll('a[href^="../"]')) { const u = new URL(a.href); for (const [k, v] of q) if (!u.searchParams.has(k)) u.searchParams.set(k, v); a.href = u; }
