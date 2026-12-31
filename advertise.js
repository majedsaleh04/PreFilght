/* Preflight · advertise page */
'use strict';
{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = n => { try { return new Intl.NumberFormat('en', { style: 'currency', currency: CONFIG.currency, maximumFractionDigits: 0 }).format(n); } catch (e) { return n + ' ' + CONFIG.currency; } };

/* theme (shared setting with the app) */
const setTheme = t => { document.documentElement.dataset.theme = t; document.querySelectorAll('.theme button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === t))); try { localStorage.setItem('preflight-theme', t); } catch (e) {} };
document.querySelectorAll('.theme button').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.t)));
{ let t = null; try { t = localStorage.getItem('preflight-theme'); } catch (e) {} setTheme(t || 'light'); }

/* destination from the app link (advertise.html?dest=AE) */
const dest = (new URLSearchParams(location.search).get('dest') || '').toUpperCase();
if (/^[A-Z]{2}$/.test(dest)) {
  const name = country(dest);
  $('heroTitle').textContent = `Reach travellers heading to ${name}`;
  $('dests').value = name;
}

/* packages */
$('pkgs').innerHTML = CONFIG.packages.map(p => `
  <div class="pk${p.popular ? ' pop' : ''}">${p.popular ? '<span class="tag2">Most popular</span>' : ''}
    <h3>${esc(p.name)}</h3>
    <div class="price">${esc(money(p.price))} <small>/ ${esc(p.period)}</small></div>
    <p>${esc(p.desc)}</p>
    <ul>${p.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    ${/^https:\/\//.test(p.paymentLink || '') ? `<a class="btn" href="${esc(p.paymentLink)}" target="_blank" rel="noopener">Buy now</a><button class="btn alt" type="button" data-pick="${esc(p.id)}">Or send a request</button>`
      : `<button class="btn" type="button" data-pick="${esc(p.id)}">Request this package</button>`}
  </div>`).join('');
$('pkg').innerHTML = CONFIG.packages.map(p => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(money(p.price))}/${esc(p.period)})</option>`).join('');
document.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => {
  $('pkg').value = b.dataset.pick; $('request').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('agency').focus({ preventScroll: true }), 400);
}));
{ const pre = new URLSearchParams(location.search).get('package'); if (pre && CONFIG.packages.some(p => p.id === pre)) $('pkg').value = pre; }

/* live preview */
const P = { agency: 'Your agency name', headline: 'Dubai city & desert breaks', text: 'Hotel, transfers and a desert safari in one package, with local support 24/7.', cta: 'See packages' };
const preview = () => {
  for (const k of ['agency', 'headline', 'text', 'cta']) { const v = $(k).value.trim(); document.querySelector(`[data-p=${k}]`).textContent = v || P[k]; }
  $('hc').textContent = `${$('headline').value.length}/60`; $('tc').textContent = `${$('text').value.length}/160`;
};
['agency', 'headline', 'text', 'cta'].forEach(id => $(id).addEventListener('input', preview));

/* submit */
$('adForm').addEventListener('submit', async e => {
  e.preventDefault(); const err = $('ferr'); err.textContent = '';
  const need = ['agency', 'email', 'site', 'dests', 'headline', 'text'];
  const miss = need.filter(id => !$(id).value.trim());
  if (miss.length) { err.textContent = 'Please fill in all fields marked *.'; $(miss[0]).focus(); return; }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test($('email').value.trim())) { err.textContent = 'Please enter a valid email address.'; $('email').focus(); return; }
  if (!/^https:\/\/[^\s.]+\.[^\s]+$/.test($('site').value.trim())) { err.textContent = 'The ad link must start with https://'; $('site').focus(); return; }
  if (!$('agree').checked) { err.textContent = 'Please confirm the offer is genuine.'; $('agree').focus(); return; }
  const pkg = CONFIG.packages.find(p => p.id === $('pkg').value) || {};
  const data = { agency: $('agency').value.trim(), email: $('email').value.trim(), phone: $('phone').value.trim(), link: $('site').value.trim(),
    package: pkg.name, price: `${money(pkg.price)}/${pkg.period}`, destinations: $('dests').value.trim(), headline: $('headline').value.trim(),
    text: $('text').value.trim(), button: $('cta').value.trim() || 'Learn more', start: $('start').value, message: $('msg').value.trim() };
  const body = Object.entries(data).filter(([, v]) => v).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join('\n');
  const finish = html => { $('adForm').hidden = true; $('done').hidden = false; $('done').innerHTML = html; $('done').scrollIntoView({ behavior: 'smooth', block: 'center' }); };
  if (CONFIG.formEndpoint) {
    $('send').textContent = 'Sending…';
    try {
      const r = await fetch(CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
      if (!r.ok) throw new Error(r.status);
      finish(`<div class="okbox"><h3>Request sent</h3><p>Thanks, ${esc(data.agency)}. We'll reply to ${esc(data.email)} about your ${esc(data.package)} ad.</p></div>`);
      return;
    } catch (x) { $('send').textContent = 'Send request'; err.textContent = 'The request could not be sent. You can try again, or copy it below and send it by email.'; }
  }
  const to = CONFIG.contactEmail;
  const mail = to ? `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent('Advertising request: ' + data.agency)}&body=${encodeURIComponent(body)}` : '';
  finish(`<div class="okbox"><h3>Your request is ready to send</h3>
    <p>${to ? `Send it to <b>${esc(to)}</b> with the button below, or copy the text into an email.` : 'Copy the text below and send it to the site owner.'}</p>
    <pre id="reqText">${esc(body)}</pre>
    <div class="row2">${to ? `<a class="btn" href="${esc(mail)}">Open in email</a>` : ''}<button class="btn alt" type="button" id="copy">Copy request</button><span id="copied" class="sub" style="margin:0"></span></div></div>`);
  $('copy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(body); $('copied').textContent = 'Copied.'; }
    catch (x) { const r = document.createRange(); r.selectNodeContents($('reqText')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('copied').textContent = 'Selected: press Ctrl+C or Cmd+C to copy.'; }
  });
});
}
