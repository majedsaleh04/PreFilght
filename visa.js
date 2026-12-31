/* Preflight · entry requirements (visas, travel authorisations, transit) */
'use strict';

const EEA_CH = new Set('AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE IS LI NO CH'.split(' '));
const ETIAS_AREA = new Set([...SCHENGEN, 'CY']);
/* Official application pages, checked against government and embassy sources (Dec 2026).
   eta = electronic travel authorisation, evisa = online visa, visa = how to apply for a regular visa.
   Only add government sites: look-alike agency sites charge extra fees. */
const APPLY = {
  US: { eta: ['ESTA', 'https://esta.cbp.dhs.gov/'], visa: ['US visitor visa', 'https://travel.state.gov/content/travel/en/us-visas/tourism-visit/visitor.html'] },
  GB: { eta: ['UK ETA', 'https://www.gov.uk/guidance/apply-for-an-electronic-travel-authorisation-eta'], visa: ['UK Standard Visitor visa', 'https://www.gov.uk/standard-visitor'] },
  CA: { eta: ['Canadian eTA', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada/eta.html'], visa: ['Canada visitor visa', 'https://www.canada.ca/en/immigration-refugees-citizenship/services/visit-canada.html'] },
  AU: { eta: ['Australian ETA', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/electronic-travel-authority-601'], evisa: ['Australian eVisitor', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/evisitor-651'], visa: ['Australian Visitor visa', 'https://immi.homeaffairs.gov.au/visas/getting-a-visa/visa-listing/visitor-600'] },
  NZ: { eta: ['NZeTA', 'https://www.immigration.govt.nz/new-zealand-visas/visas/visa/nzeta'] },
  KR: { eta: ['K-ETA', 'https://www.k-eta.go.kr/'] },
  TR: { evisa: ['Türkiye e-Visa', 'https://www.evisa.gov.tr/'] },
  IN: { evisa: ['India e-Visa', 'https://indianvisaonline.gov.in/evisa/tvoa.html'] },
  VN: { evisa: ['Vietnam e-Visa', 'https://evisa.gov.vn/'] },
  EG: { evisa: ['Egypt e-Visa', 'https://www.visa2egypt.gov.eg/'] },
  TH: { evisa: ['Thai e-Visa', 'https://www.thaievisa.go.th/'] },
  LK: { eta: ['Sri Lanka ETA', 'https://www.eta.gov.lk/slvisa/'], evisa: ['Sri Lanka ETA', 'https://www.eta.gov.lk/slvisa/'] },
  KE: { eta: ['Kenya eTA', 'https://www.etakenya.go.ke/'], evisa: ['Kenya eTA', 'https://www.etakenya.go.ke/'] },
  ID: { evisa: ['Indonesia e-Visa / e-VOA', 'https://evisa.imigrasi.go.id/'] },
  SA: { evisa: ['Saudi visa (KSA Visa)', 'https://ksavisa.sa/'] },
  AE: { evisa: ['UAE tourist visa', 'https://u.ae/en/information-and-services/visa-and-emirates-id/types-of-visas/tourist-visa'] },
  KH: { evisa: ['Cambodia e-Visa', 'https://www.evisa.gov.kh/'] },
  RU: { evisa: ['Russia unified e-visa', 'https://evisa.kdmid.ru/'] },
  JP: { evisa: ['JAPAN eVISA', 'https://www.mofa.go.jp/j_info/visit/visa/visaonline.html'] },
  CN: { visa: ['China Online Visa Application', 'https://consular.mfa.gov.cn/VISA/'] },
  TZ: { evisa: ['Tanzania e-Visa', 'https://visa.immigration.go.tz/'] }
};
const SCHENGEN_VISA = ['Schengen visa (European Commission guide)', 'https://home-affairs.ec.europa.eu/policies/schengen/visa-policy/applying-schengen-visa_en'];
const ETA_INFO = Object.fromEntries(Object.entries(APPLY).filter(([, v]) => v.eta).map(([k, v]) => [k, v.eta]));
function applyLink(code, d) {
  const a = APPLY[d] || {};
  let hit = null, label = '';
  if (code === 'T') { hit = a.eta || a.evisa; label = hit && `Apply for the ${hit[0]}`; }
  else if (code === 'E') { hit = a.evisa || a.visa; label = hit && `Apply for the ${hit[0]}`; }
  else if (code === 'A') { hit = a.evisa; label = hit && 'Apply online before you go (optional)'; }
  else if (code === 'R') { hit = a.visa || a.evisa || (SCHENGEN.has(d) ? SCHENGEN_VISA : null); label = hit && `How to apply: ${hit[0]}`; }
  else return null;
  if (hit) { let host = ''; try { host = new URL(hit[1]).hostname.replace(/^www\./, ''); } catch (e) {} return { url: hit[1], label, host, official: true }; }
  let raw = d; try { raw = new Intl.DisplayNames(['en'], { type: 'region' }).of(d) || d; } catch (e) {}
  return { url: 'https://en.wikipedia.org/w/index.php?search=' + encodeURIComponent('Visa policy of ' + raw), label: 'Find the official application page', official: false };
}
const MUST_CLEAR_IMMIGRATION = new Set(['US', 'CA']);

/* --- data: built-in copy, replaced by the latest online copy when it loads --- */
const VISA = { dests: VISA_DESTS, rows: {}, source: `built-in copy (${VISA_DATA_DATE})` };
for (const k in VISA_ROWS) VISA.rows[k] = VISA_ROWS[k].split(',');
const VISA_CODE = { 'visa free': 'F', 'visa on arrival': 'A', 'e-visa': 'E', 'eta': 'T', 'visa required': 'R', 'no admission': 'N', '-1': '-' };
let visaLive = 0, lastEntry = null;
async function loadVisaLive() {
  if (visaLive) return; visaLive = 1;
  try {
    const r = await tfetch('https://cdn.jsdelivr.net/gh/ilyankou/passport-index-dataset@master/passport-index-matrix-iso2.csv', 20000);
    if (!r.ok) throw new Error('visa data ' + r.status);
    const lines = (await r.text()).trim().split(/\r?\n/), head = lines[0].split(',').slice(1).map(s => s.trim());
    if (head.length < 150) throw new Error('unexpected format');
    const rows = {};
    for (const ln of lines.slice(1)) {
      const c = ln.split(','), p = c[0].trim();
      rows[p] = c.slice(1).map(v => { v = v.trim().toLowerCase(); return VISA_CODE[v] || (/^\d+(\.\d+)?$/.test(v) ? String(parseInt(v, 10)) : 'R'); });
    }
    VISA.dests = head; VISA.rows = rows; VISA.source = 'latest online copy';
    visaLive = 2;
  } catch (e) { visaLive = 3; }
}
const passportList = () => Object.keys(VISA_ROWS).map(cc => [cc, country(cc)]).sort((a, b) => a[1].localeCompare(b[1]));

function visaCode(p, d) {
  if (!p || !d) return null;
  if (p === d) return '-';
  const row = VISA.rows[p], i = VISA.dests.indexOf(d);
  if (!row || i < 0) return null;
  return row[i];
}
function describeVisa(code, p, d) {
  if (p && d && p !== d && EEA_CH.has(p) && EEA_CH.has(d))
    return { k: 'free', t: 'Free movement', sub: 'EU, EEA and Swiss citizens can enter with a national ID card or passport, with no time limit for visits.', c: 'var(--ok)' };
  if (code === '-') return { k: 'home', t: 'Your own country', sub: 'No visa needed. You are a citizen.', c: 'var(--ok)' };
  if (code == null) return { k: 'unk', t: 'No data', sub: 'We have no entry information for this combination. Check with the embassy.', c: 'var(--mute)' };
  if (/^\d+$/.test(code)) return { k: 'free', t: 'Visa-free', sub: `You can stay up to ${code} days without a visa.`, days: +code, c: 'var(--ok)' };
  const eta = ETA_INFO[d];
  return ({
    F: { k: 'free', t: 'Visa-free', sub: 'No visa needed for a tourist visit.', c: 'var(--ok)' },
    A: { k: 'voa', t: 'Visa on arrival', sub: 'You get your visa at the airport when you land. A fee may apply, so carry cash or a card.', c: 'var(--mod)' },
    E: { k: 'evisa', t: 'E-visa needed', sub: 'Apply online before you travel and carry a copy of the approval.', c: 'var(--mod)' },
    T: { k: 'eta', t: `${eta ? eta[0] : 'Travel authorisation'} needed`, sub: 'No visa, but you must get an electronic travel authorisation online before you fly.', c: 'var(--mod)' },
    R: { k: 'req', t: 'Visa required', sub: 'Apply at the embassy or consulate (or its online visa portal) well before you travel.', c: 'var(--high)' },
    N: { k: 'no', t: 'Entry not permitted', sub: 'Holders of this passport are currently not admitted.', c: 'var(--high)' }
  })[code] || { k: 'unk', t: 'Check requirements', sub: 'Check with the embassy before you travel.', c: 'var(--mute)' };
}

/* --- render the "Entry requirements" section --- */
/* Residence: living in a country lets you enter it with your residence permit; a residence permit from a
   Schengen country also allows visits to the other Schengen countries (up to 90 days in any 180). */
const EASIER_FOR_RESIDENTS = new Set(['US', 'GB', 'CA', 'AU', 'NZ', 'JP', 'IE', ...SCHENGEN]);
function entryFor(p, r, cc) {
  const code = visaCode(p, cc); let v = describeVisa(code, p, cc), via = null;
  if (r && r !== p && cc && v.k !== 'home' && !(EEA_CH.has(p) && EEA_CH.has(cc))) {
    if (r === cc) { via = 'home'; v = { k: 'res', t: 'No visa needed', sub: `You live in ${country(cc)}, so you can enter with your residence permit and passport.`, c: 'var(--ok)' }; }
    else if (SCHENGEN.has(r) && SCHENGEN.has(cc) && v.k !== 'free') { via = 'schengen'; v = { k: 'res', t: 'Visa-free with your residence permit', sub: `Your ${country(r)} residence permit lets you visit other Schengen countries without a visa, for up to 90 days in any 180.`, days: 90, c: 'var(--ok)' }; }
    else if (SCHENGEN.has(r) && SCHENGEN.has(cc)) via = 'schengen-also';
  }
  return { code, v, via };
}
function renderEntry(p, nodes, stayNights, retBad) {
  const r = ($('res') && $('res').value) || '';
  const box = $('entry'); if (!box) return;
  const d = nodes[nodes.length - 1];
  const head = `<h2>Entry requirements</h2><p class="sub">Visa rules for your passport, at your destination and at every stop.</p>`;
  if (!p) {
    box.innerHTML = head + `<div class="visa"><p>Choose your passport in the form above to see whether you need a visa for ${esc(country(d.cc))}.</p></div>`;
    const f = $('factEntry'); if (f) f.textContent = '';
    return;
  }
  const { code, v, via } = entryFor(p, r, d.cc);
  const free = (p !== d.cc && EEA_CH.has(p) && EEA_CH.has(d.cc)) || via === 'home' || via === 'schengen';
  const ap = free ? null : applyLink(code, d.cc);
  const notes = [];
  if (via === 'home') notes.push(['info', `Carry your valid ${country(d.cc)} residence permit (or residence card) together with your passport. If it expires before you return, you may need a visa or re-entry permit.`]);
  if (via === 'schengen') notes.push(['info', 'Carry your residence permit and passport. The permit must be valid for the whole trip, and the 90-day limit counts all Schengen countries other than the one you live in.']);
  if (ap && r && r !== p && EASIER_FOR_RESIDENTS.has(r) && ['R', 'E', 'A'].includes(code))
    notes.push(['info', `As a resident of ${country(r)}, you may qualify for easier entry: some countries waive visas or offer e-visas to people living in the US, UK, Schengen area and similar countries. Check the official site.`]);
  if (ap) notes.push(['warn', 'Only apply on the official government website. Look-alike "visa service" sites often appear first in search results and charge extra fees.']);
  if (v.days && stayNights != null) {
    if (stayNights > v.days) notes.push(['warn', `Your ${stayNights}-night stay is longer than the ${v.days} days allowed visa-free. You will need a visa or an extension.`]);
    else notes.push(['ok', `Your ${stayNights}-night stay fits within the ${v.days}-day limit.`]);
  }
  if (retBad) notes.push(['warn', 'Your return date is before you land, so the stay length was ignored.']);
  if (ETIAS_AREA.has(d.cc) && !EEA_CH.has(p) && v.k === 'free' && !(r && (r === d.cc || SCHENGEN.has(r))))
    notes.push(['info', 'Coming later: the EU plans a €20 online travel authorisation (ETIAS) for visa-free visitors. It is not in operation yet and no start date has been set, so you do not need it for now.']);
  if (SCHENGEN.has(d.cc) && !EEA_CH.has(p) && v.k === 'free' && !via)
    notes.push(['info', 'The visa-free limit for Schengen countries is 90 days in any 180, counted across all Schengen countries together.']);
  if (v.k !== 'home' && via !== 'home') notes.push(['info', 'Make sure your passport is valid for at least 6 months beyond your trip and has blank pages. Many countries insist on this.']);
  // stops
  const stopRows = nodes.slice(1, -1).filter((s, i, a) => s.cc !== d.cc && a.findIndex(x => x.cc === s.cc) === i).map(s => {
    const { code: c, v: sv } = entryFor(p, r, s.cc);
    let rule;
    if (sv.k === 'res') rule = 'Covered by your residence permit, so you could leave the airport during your layover.';
    else if (sv.k === 'home' || sv.k === 'free' || sv.k === 'voa') rule = 'You could leave the airport during your layover if there is time.';
    else if (MUST_CLEAR_IMMIGRATION.has(s.cc)) { rule = `${country(s.cc)} has no airside transit: every connecting passenger goes through immigration, so you need this even just to change planes.`; const al = applyLink(c, s.cc); if (al) rule += `\u0001${al.url}\u0002${al.label}`; }
    else rule = 'Usually not needed if you stay airside and your flights are on one ticket. Some countries require an airport transit visa for certain passports, so check before you book.';
    const [txt, lk] = rule.split('\u0001'); const [lu, ll] = (lk || '').split('\u0002');
    return `<div class="ad"><span class="lvl" style="background:${sv.c}">${esc(sv.t)}</span><div><b>Stop in ${esc(country(s.cc))} (${esc(s.iata)})</b><p>${esc(txt)}</p>${lu && /^https:\/\//.test(lu) ? `<p><a href="${esc(lu)}" target="_blank" rel="noopener">${esc(ll)}</a></p>` : ''}</div></div>`;
  }).join('');
  box.innerHTML = head + `
    <div class="visa fade">
      <div class="vmain" style="border-color:${v.c}">
        <div class="vlab">${esc(country(p))} passport${r && r !== p ? ` · lives in ${esc(country(r))}` : ''} → ${esc(country(d.cc))}</div>
        <div class="vbig" style="color:${v.c}">${esc(v.t)}</div>
        <p>${esc(v.sub)}</p>
        ${ap ? `<div class="apply"><a class="btn" href="${esc(ap.url)}" target="_blank" rel="noopener">${esc(ap.label)}</a>
          <small>${ap.official ? `Official government site: <b>${esc(ap.host)}</b>` : `We don't have a verified link for ${esc(country(d.cc))} yet. This opens the visa policy page on Wikipedia, which lists the official portal. Check the address before you pay.`}</small></div>` : ''}
      </div>
      <div class="vnotes">${notes.map(([k, t]) => `<p class="vn ${k}">${esc(t)}</p>`).join('')}</div>
    </div>
    ${stopRows ? `<h3 style="margin:20px 0 10px">Transit at your stops</h3><div class="adv">${stopRows}</div>` : ''}
    <p class="src">Visa data: Passport Index dataset, ${esc(VISA.source)}. Rules change often: confirm with the embassy or the <a href="https://www.iatatravelcentre.com/" target="_blank" rel="noopener">IATA Travel Centre</a> before you book.</p>`;
  const f = $('factEntry');
  if (f) f.innerHTML = `Entry <b style="color:${v.c}">${esc(v.t)}${v.days ? ` · ${v.days} days` : ''}</b>`;
}
