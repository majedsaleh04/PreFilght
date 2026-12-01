/* Preflight · holiday guide: destination essentials, exchange rate, weather during the stay, top attractions */
'use strict';

const ATTR_YES = /museum|palace|castle|cathedral|church|mosque|temple|shrine|pagoda|park|garden|square|plaza|monument|memorial|tower|beach|gallery|fort|citadel|old town|historic|zoo|aquarium|market|bazaar|souk|theat|opera|basilica|abbey|monastery|ruins|archaeolog|landmark|skyscraper|bridge|island|lake|waterfall|viewpoint|national park|mall|stadium|harbou?r|promenade|heritage|statue|fountain|canal|gate|lighthouse|bay|cave|mountain|amusement|theme park|observation|cultural cent|arts cent|marina|resort|waterfront|botanical|cemetery|mausoleum|tomb/i;
const ATTR_NO = /railway|metro station|train station|bus station|station on|station in|station of|\bairport|street in|road in|avenue in|highway|motorway|neighbou?rhood|district of|district in|suburb|municipality|county|constituency|electoral|school|college|university|hospital|company|\bbank\b|embassy|consulate|ministry|government|airline|football club|sports club|newspaper|radio station|television|disambiguation|village|city in|town in|capital of|list of|human settlement|administrative|parish|ward of|quarter of|area of/i;

async function cityCentre(a) {
  try {
    const r = await tfetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(a.city)}&count=10&language=en&format=json`, 12000);
    const j = await r.json();
    const hits = (j.results || []).filter(x => x.country_code === a.cc).sort((x, y) => (y.population || 0) - (x.population || 0));
    if (hits[0] && hav(hits[0].latitude, hits[0].longitude, a.lat, a.lon) < 120) return { lat: hits[0].latitude, lon: hits[0].longitude };
  } catch (e) {}
  return { lat: a.lat, lon: a.lon };
}

async function attractions(a) {
  const c = await cityCentre(a);
  const u = 'https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch'
    + `&ggscoord=${c.lat.toFixed(5)}|${c.lon.toFixed(5)}&ggsradius=10000&ggslimit=100`
    + '&prop=description|pageimages|pageviews|coordinates&piprop=thumbnail&pithumbsize=480&pilimit=100&pvipdays=30';
  const r = await tfetch(u, 15000); if (!r.ok) throw new Error('wiki ' + r.status);
  const j = await r.json(); const pages = Object.values((j.query && j.query.pages) || {});
  const city = a.city.toLowerCase();
  const list = pages.map(p => {
    const desc = p.description || '', txt = p.title + ' ' + desc;
    const views = Object.values(p.pageviews || {}).reduce((s, v) => s + (v || 0), 0);
    const co = p.coordinates && p.coordinates[0];
    return { title: p.title, desc, views, img: p.thumbnail && p.thumbnail.source, yes: ATTR_YES.test(txt), no: ATTR_NO.test(desc) || p.title.toLowerCase() === city,
      km: co ? hav(c.lat, c.lon, co.lat, co.lon) : null };
  }).filter(x => !x.no);
  const good = list.filter(x => x.yes).sort((x, y) => y.views - x.views);
  const rest = list.filter(x => !x.yes && x.img).sort((x, y) => y.views - x.views);
  return good.concat(good.length < 6 ? rest.slice(0, 6 - good.length) : []).slice(0, 8);
}

async function countryInfo(cc) {
  const r = await tfetch(`https://restcountries.com/v3.1/alpha/${cc}?fields=name,capital,currencies,languages,car,idd`, 12000);
  if (!r.ok) throw new Error('countries ' + r.status);
  return r.json();
}

function stayDays(wx, fromYmd, toYmd) {
  if (!wx || !wx.daily) return null;
  const t = wx.daily.time; const out = [];
  for (let i = 0; i < t.length; i++) if (t[i] >= fromYmd && t[i] <= toYmd) out.push(i);
  return out;
}

async function loadGuide(my, ctxG) {
  const { d, p, arrNaive, retYmd, wxD, offO, offD } = ctxG;
  const box = $('guide'); if (!box) return;
  const arrYmd = new Date(arrNaive).toISOString().slice(0, 10);
  const endYmd = retYmd && retYmd >= arrYmd ? retYmd : new Date(arrNaive + 6 * 864e5).toISOString().slice(0, 10);
  const diffH = (offD - offO) / 3600, diffTxt = diffH === 0 ? 'Same time as home' : `${diffH > 0 ? '+' : '−'}${Math.abs(diffH)} h from ${esc(ctxG.o.city)}`;
  // weather during stay
  let wxHtml;
  const idx = stayDays(wxD, arrYmd, endYmd);
  if (!wxD) wxHtml = '<p class="sub">Live weather could not be loaded.</p>';
  else if (!idx || !idx.length) wxHtml = `<p class="sub">Your stay is beyond the 16-day forecast window. Check back closer to ${esc(dayLabel(arrNaive))}.</p>`;
  else {
    const dl = wxD.daily;
    wxHtml = `<div class="days">${idx.map(i => `<div><small>${esc(new Date(dl.time[i] + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' }))}</small><b>${Math.round(dl.temperature_2m_max[i])}°</b><span>${Math.round(dl.temperature_2m_min[i])}°</span><em>${esc((WMO[dl.weather_code[i]] || '').split(',')[0])}</em><small>${dl.precipitation_probability_max[i] ?? 0}% rain</small></div>`).join('')}</div>
      ${retYmd && idx.length && wxD.daily.time[idx[idx.length - 1]] < endYmd ? '<p class="sub" style="margin-top:8px">The rest of your stay is beyond the 16-day forecast.</p>' : ''}`;
  }
  box.innerHTML = `<h2>Holiday guide: ${esc(d.city)}</h2><p class="sub">What to know, what the weather will do and what to see in ${esc(d.city)}, ${esc(country(d.cc))}.</p>
    <div class="gtop">
      <div class="ess" id="ess"><div class="row"><small>Time difference</small><b>${diffTxt}</b></div><p class="sub" style="margin:6px 0 0"><span class="spin"></span>Loading country facts…</p></div>
      <div class="stay"><h3>Weather during your stay</h3><p class="sub">${esc(dayLabel(arrNaive))}${retYmd ? ' to ' + esc(new Date(endYmd + 'T12:00:00Z').toLocaleDateString('en-GB', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' })) : ', next 7 days'}</p>${wxHtml}</div>
    </div>
    <div id="adList"></div>
    <h3 style="margin:28px 0 4px">Top things to see</h3><p class="sub">The most-read places on Wikipedia within 10 km of the centre of ${esc(d.city)}.</p>
    <div class="attr" id="attr"><p class="sub"><span class="spin"></span>Finding attractions…</p></div>
    <p class="src">Full travel guide: <a href="https://en.wikivoyage.org/wiki/${encodeURIComponent(d.city.replace(/ /g, '_'))}" target="_blank" rel="noopener">${esc(d.city)} on Wikivoyage</a>.</p>`;
  renderAds(d);
  // essentials + exchange rate
  (async () => {
    let html = `<div class="row"><small>Time difference</small><b>${diffTxt}</b></div>`;
    try {
      const [ci, home] = await Promise.all([countryInfo(d.cc), p && p !== d.cc ? countryInfo(p).catch(() => null) : Promise.resolve(null)]);
      if (my !== run) return;
      const cur = Object.entries(ci.currencies || {})[0], langs = Object.values(ci.languages || {});
      const idd = ci.idd && ci.idd.root ? ci.idd.root + ((ci.idd.suffixes || []).length === 1 ? ci.idd.suffixes[0] : '') : '';
      if (ci.capital && ci.capital[0]) html += `<div class="row"><small>Capital</small><b>${esc(ci.capital[0])}</b></div>`;
      if (langs.length) html += `<div class="row"><small>Language${langs.length > 1 ? 's' : ''}</small><b>${esc(langs.slice(0, 3).join(', '))}</b></div>`;
      if (cur) html += `<div class="row"><small>Currency</small><b>${esc(cur[1].name)} (${esc(cur[0])}${cur[1].symbol ? ', ' + esc(cur[1].symbol) : ''})</b></div>`;
      if (ci.car && ci.car.side) html += `<div class="row"><small>Driving</small><b>On the ${esc(ci.car.side)}</b></div>`;
      if (idd) html += `<div class="row"><small>Calling code</small><b>${esc(idd)}</b></div>`;
      const hc = home && Object.keys(home.currencies || {})[0];
      $('ess').innerHTML = html + (cur && hc && hc !== cur[0] ? `<div class="row" id="fx"><small>Exchange rate</small><b><span class="spin"></span></b></div>` : '');
      if (cur && hc && hc !== cur[0]) {
        try {
          const r = await tfetch(`https://open.er-api.com/v6/latest/${encodeURIComponent(hc)}`, 12000); const j = await r.json();
          const rate = j.rates && j.rates[cur[0]];
          if (my !== run || !$('fx')) return;
          if (!rate) throw new Error('no rate');
          const f = n => n >= 100 ? n.toFixed(0) : n >= 1 ? n.toFixed(2) : n >= 0.1 ? n.toFixed(3) : n.toPrecision(3);
          $('fx').innerHTML = `<small>Exchange rate</small><b>1 ${esc(hc)} = ${f(rate)} ${esc(cur[0])}</b><small style="grid-column:2">100 ${esc(cur[0])} ≈ ${f(100 / rate)} ${esc(hc)} · updated daily</small>`;
        } catch (e) { if ($('fx')) $('fx').remove(); }
      }
    } catch (e) { if (my === run && $('ess')) $('ess').innerHTML = html + '<p class="sub" style="margin:6px 0 0">Country facts could not be loaded right now.</p>'; }
  })();
  // attractions
  try {
    const list = await attractions(d);
    if (my !== run || !$('attr')) return;
    $('attr').innerHTML = list.length ? list.map(a => {
      const url = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(a.title.replace(/ /g, '_'));
      const img = a.img && /^https:\/\//.test(a.img) ? `<img src="${esc(a.img)}" alt="" loading="lazy">` : `<div class="ph">${esc(a.title.slice(0, 1))}</div>`;
      return `<a class="ac" href="${esc(url)}" target="_blank" rel="noopener">${img}<div><b>${esc(a.title)}</b><span>${esc(a.desc || 'Landmark')}</span>${a.km != null ? `<small>${a.km < 1 ? Math.round(a.km * 1000) + ' m' : a.km.toFixed(1) + ' km'} from the centre</small>` : ''}</div></a>`;
    }).join('') : `<p class="sub">No well-known attractions were found near the centre of ${esc(d.city)}. Try the Wikivoyage guide below.</p>`;
    $('attr').querySelectorAll('img').forEach(im => im.addEventListener('error', () => { const ph = document.createElement('div'); ph.className = 'ph'; ph.textContent = (im.closest('.ac').querySelector('b') || {}).textContent?.slice(0, 1) || ''; im.replaceWith(ph); }, { once: true }));
  } catch (e) {
    if (my === run && $('attr')) $('attr').innerHTML = '<p class="sub">Attractions could not be loaded right now (Wikipedia did not respond). Try again in a moment.</p>';
  }
}
