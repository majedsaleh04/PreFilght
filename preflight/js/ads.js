/* Preflight · sponsored listings (paid agency ads)
   Ads come from js/data/sponsors.js. Every ad is labelled "Sponsored". */
'use strict';

const todayYmd = () => new Date().toISOString().slice(0, 10);
function adsFor(d, placement) {
  const t = todayYmd();
  const w = { banner: 3, featured: 2, standard: 1 };
  return SPONSORS.filter(s =>
      (!s.start || s.start <= t) && (!s.end || s.end >= t) &&
      (s.placements || ['listing']).includes(placement) &&
      (s.everywhere || (s.countries || []).includes(d.cc) || (s.airports || []).includes(d.iata)) &&
      /^https:\/\//.test(s.url || ''))
    .map(s => [s, (w[s.tier] || 1) + Math.random()])     // featured first, then rotate fairly
    .sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
function adUrl(s, d) {
  try {
    const u = new URL(s.url);
    u.searchParams.set('utm_source', CONFIG.utm.source); u.searchParams.set('utm_medium', CONFIG.utm.medium);
    u.searchParams.set('utm_campaign', s.id); u.searchParams.set('utm_content', d.iata);
    return u.toString();
  } catch (e) { return s.url; }
}
function track(event, id, d) {
  try { const k = 'preflight-ads'; const all = JSON.parse(localStorage.getItem(k) || '{}'); const r = all[id] || (all[id] = { views: 0, clicks: 0 });
    r[event === 'click' ? 'clicks' : 'views']++; localStorage.setItem(k, JSON.stringify(all)); } catch (e) {}
  if (CONFIG.analyticsEndpoint && navigator.sendBeacon) {
    try { navigator.sendBeacon(CONFIG.analyticsEndpoint, JSON.stringify({ event, id, dest: d.iata, country: d.cc, at: new Date().toISOString() })); } catch (e) {}
  }
}
const advertiseLink = d => `advertise.html?dest=${encodeURIComponent(d.cc)}`;

function adCard(s, d, sample) {
  const href = sample ? advertiseLink(d) : adUrl(s, d);
  return `<article class="spon${s.tier === 'featured' ? ' feat' : ''}">
    <div class="slab">${sample ? 'Sample ad' : 'Sponsored'}</div>
    <div class="sname">${esc(s.agency)}</div>
    <h4>${esc(s.headline)}</h4>
    <p>${esc(s.text)}</p>
    ${s.perks && s.perks.length ? `<ul>${s.perks.slice(0, 3).map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    <div class="sfoot"><a class="btn" data-ad="${esc(s.id)}" href="${esc(href)}" ${sample ? '' : 'target="_blank" rel="sponsored noopener"'}>${esc(s.cta || 'Learn more')}</a>${s.phone ? `<span>${esc(s.phone)}</span>` : ''}</div>
  </article>`;
}
function sampleAds(d) {
  return [
    { id: 'sample-1', agency: 'Sample listing', tier: 'featured', headline: `${d.city} holiday packages`, text: `A travel agency selling trips to ${d.city} can appear here, in front of travellers who are already planning to go.`, perks: ['Flights + hotel deals', 'Airport transfers', 'Local tours'], cta: 'Advertise here' },
    { id: 'sample-2', agency: 'Sample listing', tier: 'standard', headline: `Tours and day trips in ${country(d.cc)}`, text: 'Tour operators, hotels and transfer companies can reach visitors by destination.', cta: 'See advertising options' }
  ];
}

function renderAds(d) {
  const list = adsFor(d, 'listing'), banner = adsFor(d, 'banner')[0];
  const L = $('adList'), T = $('adTop');
  const useSample = !list.length && CONFIG.showSampleAds;
  if (L) {
    const items = list.length ? list.slice(0, 3) : useSample ? sampleAds(d) : [];
    L.innerHTML = items.length ? `<h3 style="margin:28px 0 4px">Travel agencies for ${esc(d.city)}</h3>
      <p class="sub">Sponsored offers from agencies that advertise on ${esc(CONFIG.siteName)}. <a href="${advertiseLink(d)}">Advertise with us</a></p>
      <div class="spons">${items.map(s => adCard(s, d, !list.length)).join('')}</div>`
      : `<p class="house">Are you a travel agency? <a href="${advertiseLink(d)}">Reach travellers heading to ${esc(d.city)}</a>.</p>`;
    if (list.length) list.slice(0, 3).forEach(s => track('view', s.id, d));
  }
  if (T) {
    if (banner) {
      T.innerHTML = `<a class="banner" data-ad="${esc(banner.id)}" href="${esc(adUrl(banner, d))}" target="_blank" rel="sponsored noopener"><span class="slab">Sponsored</span><b>${esc(banner.headline)}</b><span>${esc(banner.agency)} · ${esc(banner.text)}</span><em>${esc(banner.cta || 'Learn more')}</em></a>`;
      track('view', banner.id, d);
    } else if (CONFIG.showSampleAds) {
      T.innerHTML = `<a class="banner sample" href="${advertiseLink(d)}"><span class="slab">Sample banner</span><b>Your agency's banner for ${esc(d.city)} trips</b><span>Shown in the trip briefing to everyone flying to ${esc(country(d.cc))}.</span><em>Advertise here</em></a>`;
    } else T.innerHTML = '';
  }
  document.querySelectorAll('[data-ad]').forEach(a => a.addEventListener('click', () => {
    const s = SPONSORS.find(x => x.id === a.dataset.ad); if (s) track('click', s.id, d);
  }, { once: true }));
}
