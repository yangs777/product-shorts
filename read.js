/* reading pages: carry the search word or the site the visitor came from to the front page, where visits are counted */
const from = document.referrer && new URL(document.referrer).hostname, keep = location.search || (from && from !== location.hostname ? '?utm_source=' + encodeURIComponent(from) : '');
if (keep) for (const a of document.querySelectorAll('a[href^="../"]')) { const u = new URL(a.href); u.search = keep; a.href = u; }
