/* Preflight · analysis, rendering and news */
'use strict';

/* ---------- Main analysis ---------- */
let run=0,ctx=null,firstRun=true;
async function analyze(){
  const btn=$('go');
  try{await analyzeInner();}
  catch(e){console.error(e);$('err').textContent='Something went wrong while building the briefing: '+(e&&e.message||e)+'. Please try again.';}
  finally{btn.textContent='Analyze flight';}}
const stopCount=()=>+(document.querySelector('input[name=stops]:checked').value);
const layMin=i=>Math.max(0,(+$('s'+i+'h').value||0)*60+(+$('s'+i+'m').value||0));
async function analyzeInner(){
  document.querySelectorAll('.list').forEach(u=>u.hidden=true);
  const err=$('err');err.textContent='';
  const o=resolve('from'),d=resolve('to');
  if(!o||!d){err.textContent='Pick both airports from the list (type a city, airport name or 3-letter code).';return;}
  const nS=stopCount(),stops=[],lays=[];
  for(let i=1;i<=nS;i++){const s=resolve('s'+i);if(!s){err.textContent=`Pick an airport for stop ${i}.`;return;}stops.push(s);lays.push(layMin(i));}
  const nodes=[o,...stops,d];
  for(let i=0;i<nodes.length-1;i++)if(nodes[i].iata===nodes[i+1].iata){err.textContent=`Two consecutive airports are the same (${nodes[i].iata}).`;return;}
  if(lays.some(l=>l<15)){err.textContent='Each layover needs to be at least 15 minutes.';return;}
  const dtv=$('dt').value;if(!dtv){err.textContent='Choose a departure date and time.';return;}
  const pp=$('pp').value,retYmd=$('ret').value||null;
  save();const my=++run;$('go').textContent='Analyzing…';
  const [ds,ts]=dtv.split('T'),[Yr,Mo,Da]=ds.split('-').map(Number),[hh,mi]=ts.split(':').map(Number);
  const depNaive=Date.UTC(Yr,Mo-1,Da,hh,mi);
  // legs
  const legs=[];let lastLon=null;
  for(let i=0;i<nodes.length-1;i++){const a=nodes[i],b=nodes[i+1],dist=hav(a.lat,a.lon,b.lat,b.lon);let pts=gc(a,b,Math.max(30,Math.round(dist/40)));
    if(lastLon!==null){const k=Math.round((lastLon-pts[0].lon)/360)*360;if(k)pts=pts.map(p=>({lat:p.lat,lon:p.lon+k}));}
    lastLon=pts[pts.length-1].lon;legs.push({a,b,dist,min:dist/13.5+30,pts,mid:pts[Math.floor(pts.length/2)]});}
  const totalDist=legs.reduce((s,l)=>s+l.dist,0);
  // airspace
  const endBy=nodes.map(n=>ZONES.filter(z=>zoneHasCC(z,n.cc)||hit(z,n.lat,n.lon)));
  const endIds=new Set(endBy.flat().map(z=>z.id));
  const over=ZONES.filter(z=>!endIds.has(z.id)&&legs.some(l=>l.pts.some((p,i)=>i>0&&i<l.pts.length-1&&hit(z,p.lat,p.lon))));
  const flagged=new Set([...endIds,...over.map(z=>z.id)]);
  $('out').innerHTML=`<p class="empty"><span class="spin"></span>Fetching live weather for ${nodes.map(n=>esc(n.iata)).join(', ')} and the route…</p>`;
  // weather (airports + leg midpoints)
  const uniq=[...new Map(nodes.map(n=>[n.iata,n])).values()];
  const res=await Promise.allSettled([...uniq.map(n=>getWx(n.lat,n.lon)),...legs.map(l=>getWx(l.mid.lat,norm(l.mid.lon)))]);
  if(my!==run)return;
  const val=r=>r.status==='fulfilled'?r.value:null;
  const WX={};uniq.forEach((n,i)=>WX[n.iata]=val(res[i]));legs.forEach((l,i)=>l.wm=val(res[uniq.length+i]));
  const off=n=>WX[n.iata]?WX[n.iata].utc_offset_seconds:Math.round(n.lon/15)*3600;
  let t=depNaive-off(o)*1000;const depUTC=t;
  legs.forEach((l,i)=>{l.depUTC=t;l.arrUTC=t+l.min*60000;l.depNaive=t+off(l.a)*1000;l.arrNaive=l.arrUTC+off(l.b)*1000;
    const mo=l.wm?l.wm.utc_offset_seconds:Math.round(norm(l.mid.lon)/15)*3600;l.midNaive=t+l.min*30000+mo*1000;t=l.arrUTC+(lays[i]||0)*60000;});
  const arrNaive=legs[legs.length-1].arrNaive,journeyMin=(legs[legs.length-1].arrUTC-depUTC)/60000;
  const idx=(n,naive)=>WX[n.iata]?WX[n.iata].hourly.time.indexOf(hourKey(naive)):-1;
  // weather events per airport
  const ev=nodes.map((n,i)=>{const j=WX[n.iata];const arr=i>0?legs[i-1].arrNaive:null,dep=i<legs.length?legs[i].depNaive:null;
    const iA=arr!=null?idx(n,arr):-1,iD=dep!=null?idx(n,dep):-1;const sA=iA>=0?windowScore(j,iA):null,sD=iD>=0?windowScore(j,iD):null;
    const best=[sA,sD].filter(Boolean).sort((x,y)=>y.s-x.s)[0]||null;return {n,j,iA,iD,s:best?best.s:0,r:best?best.r:[],known:!!(sA||sD)};});
  const scores=ev.map(e=>e.s).sort((x,y)=>y-x);
  let enr=null;legs.forEach(l=>{if(!l.wm)return;const i=l.wm.hourly.time.indexOf(hourKey(l.midNaive));if(i<0)return;const h=hourAt(l.wm,i);if(!enr&&(h.code>=95||(h.cape>1000&&h.pp>40)))enr=`Convective weather midway between ${l.a.iata} and ${l.b.iata}: expect turbulence or deviations`;});
  const W=Math.min(100,(scores[0]||0)+0.3*(scores[1]||0)+(enr?10:0));
  const wItems=[];ev.forEach(e=>e.r.forEach(x=>wItems.push(`${e.n.iata}: ${x}`)));if(enr)wItems.push(enr);
  if(!wItems.length){if(uniq.some(n=>!WX[n.iata]))wItems.push('Live weather could not be reached for one or more airports.');else if(ev.some(e=>!e.known))wItems.push('Forecasts reach 16 days ahead. Check again closer to the date.');}
  // conflict
  const ep=Math.max(0,...endBy.flat().map(z=>({1:80,2:50,3:22})[z.lvl]));
  const ov=Math.max(0,...over.map(z=>({1:35,2:20,3:8})[z.lvl]));
  const cBase=ep?Math.min(100,ep+ov*0.5):ov;
  const cItems=[];const seenZ=new Set();
  nodes.forEach((n,i)=>endBy[i].forEach(z=>{const k=n.iata+z.id;if(seenZ.has(k))return;seenZ.add(k);cItems.push(`${n.iata} is in ${z.name}: ${LV[z.lvl].t.toLowerCase()} advisory`);}));
  over.forEach(z=>cItems.push(`Direct route crosses ${z.name} (${LV[z.lvl].t.toLowerCase()}); airlines usually route around it`));
  // connections
  const conns=stops.map((s,i)=>{const c=connection(nodes[i],s,nodes[i+2],lays[i]);
    const up=Math.max(...ev.slice(0,i+2).map(e=>e.s));const add=Math.min(20,Math.round(up*0.4));
    if(add>=8)c.why.push(`Weather earlier in the trip could delay your arrival into ${s.iata}`);c.score=Math.min(100,c.sc+add);c.s=s;c.lay=lays[i];return c;});
  const X=conns.length?Math.max(...conns.map(c=>c.score)):0;
  const xItems=conns.map(c=>`${c.s.iata}: ${dur(c.lay)} layover, ${c.lab.toLowerCase()} (typical minimum about ${dur(c.need)})`);
  // check-in (first leg)
  const first=nodes[1];let tt=tripType(o,first);
  if(tt.k==='dom'&&!sameZone(o,d))tt={k:'sch',n:'Domestic first leg of an international trip',base:75};
  const tier=tierOf(o),bag=radio('bag'),fast=radio('fast'),help=radio('help'),travel=Math.max(0,+$('travel').value||0);
  const dow=new Date(depNaive).getUTCDay(),hr=new Date(depNaive).getUTCHours(),seas=season(depNaive,o.cc);
  const peakH=(hr>=5&&hr<9)?'Morning departure peak':(hr>=15&&hr<19)?'Evening departure peak':null;
  const peakD=dow===5?'Friday travel peak':dow===0?'Sunday travel peak':null;
  const winter=ev[0].r.some(x=>/snow|freez|de-icing/i.test(x));
  const lines=[[`${tt.n} flight: minimum processing time`,tt.base],[`${tier.n} (${o.pax?'about '+o.pax+'M':'size estimated'} passengers a year)`,tier.add]];
  lines.push(bag?['Checked bag drop',15]:['Carry-on only',0]);
  if(fast&&(o.pax??2)>=5)lines.push(['Fast-track or PreCheck security',-15]);
  if(peakH)lines.push([peakH,15]);if(peakD)lines.push([peakD,10]);if(seas)lines.push([seas,15]);
  if(first.cc==='US'&&o.cc!=='US')lines.push(['US-bound: extra screening or preclearance',20]);
  if(o.cc==='IL')lines.push(['Tel Aviv (TLV) departure security screening',45]);
  if(endBy[0].some(z=>z.lvl<=2))lines.push(['Heightened security at origin',20]);
  if(winter)lines.push(['Winter weather: slower roads and queues',15]);
  if(help)lines.push(['Assistance, kids or extra help',20]);
  let total=lines.reduce((a,l)=>a+l[1],0);total=Math.max(tt.base,Math.ceil(total/5)*5);
  const atAirport=depNaive-total*60000,leave=atAirport-travel*60000;
  // crowds
  const bigStop=stops.filter(s=>(s.pax??0)>=40);
  const K=Math.min(100,tier.crowd+(peakH?15:0)+(peakD?8:0)+(seas?20:0)+(winter?10:0)+bigStop.length*5);
  const kItems=[`${o.iata}: ${tier.n.toLowerCase()}${o.pax?`, about ${o.pax}M passengers a year`:''}`];if(peakH)kItems.push(peakH);if(peakD)kItems.push(peakD);if(seas)kItems.push(seas);
  bigStop.forEach(s=>kItems.push(`Connecting through ${s.iata}, a busy hub`));
  ctx={W,cBase,cItems,K,kItems,wItems,X,xItems,hasStops:conns.length>0,news:{sev:0,dis:0}};
  const past=depUTC<Date.now();
  const cut=tt.k==='int'?60:45;
  const allDown=uniq.every(n=>!WX[n.iata]);const stampT=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});
  const routeTxt=nodes.map(n=>esc(n.iata)).join(' → ');
  const midTxt=nS?`${nS} stop${nS>1?'s':''} · ${stops.map(s=>esc(s.iata)).join(', ')}`:'Direct';
  const dots=nodes.map((n,i)=>{const x=4+192*i/(nodes.length-1);const st=i>0&&i<nodes.length-1;return `<circle cx="${x}" cy="12" r="${st?5:4}" fill="${st?'none':'currentColor'}" stroke="currentColor" stroke-width="2"/>`;}).join('');
  // itinerary rows
  const itin=[];legs.forEach((l,i)=>{
    itin.push(`<li class="leg"><div class="tm"><b>${hm(l.depNaive)}</b><small>${dayLabel(l.depNaive)}</small></div><div><b>${esc(l.a.iata)} → ${esc(l.b.iata)}</b> <span class="m">${esc(l.a.city)} to ${esc(l.b.city)}</span><p>Flight ${i+1} · about ${dur(l.min)} · ${Math.round(l.dist).toLocaleString('en')} km · lands ${hm(l.arrNaive)} ${dayLabel(l.arrNaive)!==dayLabel(l.depNaive)?dayLabel(l.arrNaive)+' ':''}local</p></div></li>`);
    if(i<conns.length){const c=conns[i],L=level(c.score);
      itin.push(`<li class="lay"><div class="tm"><b>${dur(c.lay)}</b><small>layover</small></div><div><b>Connection in ${esc(c.s.city)} (${esc(c.s.iata)})</b> <span class="chip" style="background:${L.c};font-size:13px;padding:2px 10px">${c.lab}</span><p>${c.why.map(esc).join(' · ')}. Typical minimum: about ${dur(c.need)}.</p>${c.notes.map(n=>`<p class="note">${esc(n)}</p>`).join('')}</div></li>`);}});
  itin.push(`<li class="leg end"><div class="tm"><b>${hm(arrNaive)}</b><small>${dayLabel(arrNaive)}</small></div><div><b>Arrive ${esc(d.city)} (${esc(d.iata)})</b><p>Total journey about ${dur(journeyMin)} door to gate${nS?`, including ${dur(lays.reduce((a,b)=>a+b,0))} on the ground`:''}.</p></div></li>`);
  $('out').innerHTML=`
  <p class="stamp">Briefing for ${routeTxt} · updated ${stampT}</p>
  ${allDown?'<p class="err">Live weather could not be reached. If you are viewing this inside a preview window, download the file and open it directly in Chrome, Safari, Edge or Firefox, which allows the live data to load.</p>':''}
  ${past?'<p class="err">That departure time is in the past. Live data reflects current conditions.</p>':''}
  <div class="verdict fade">
    <div>
      <div class="strip">
        <div><div class="code">${esc(o.iata)}</div><div class="city">${esc(o.city)}, ${esc(country(o.cc))}</div></div>
        <div class="mid">${midTxt}<svg viewBox="0 0 200 24" preserveAspectRatio="none"><path d="M4 12H196" stroke="currentColor" stroke-dasharray="4 5" stroke-width="2" fill="none" opacity=".6"/>${dots}</svg>${dur(journeyMin)} · ${Math.round(totalDist).toLocaleString('en')} km</div>
        <div class="r"><div class="code">${esc(d.iata)}</div><div class="city">${esc(d.city)}, ${esc(country(d.cc))}</div></div>
      </div>
      <div class="facts"><span>Departs <b>${dayLabel(depNaive)}, ${hm(depNaive)}</b></span><span>Lands about <b>${dayLabel(arrNaive)}, ${hm(arrNaive)}</b> local</span><span><b>${sameZone(o,d)?(o.cc===d.cc?'Domestic':'Schengen'):'International'}</b></span><span id="factEntry"></span></div>
      <div id="overall" style="margin-top:18px"></div>
    </div>
    <div class="time">
      <div class="lab">Be at ${esc(o.name)} by</div>
      <div class="hero">${hm(atAirport)}</div>
      <p><b>${dur(total)}</b> before departure${travel?`. Leave home by <b>${hm(leave)}</b> (${travel} min trip).`:'.'}</p>
      <table class="bk"><tbody>${lines.map(l=>`<tr><td>${esc(l[0])}</td><td>${l[1]>0?'+':l[1]<0?'−':''}${Math.abs(l[1])} min</td></tr>`).join('')}<tr class="tot"><td>Recommended buffer</td><td>${dur(total)}</td></tr></tbody></table>
      <p style="color:var(--mute);font-size:14px;margin-top:10px">Bag drop usually closes about ${cut} minutes before departure. Your airline's own cut-off takes priority.</p>
    </div>
  </div>
  <div class="gauges" id="gauges"></div>
  <div id="adTop"></div>
  <section class="sec" id="entry"></section>
  <section class="sec" id="guide"></section>
  <section class="sec"><h2>Your itinerary</h2><p class="sub">${nS?'Each flight and connection, with local times. Connection times are compared with typical minimums for each airport.':'One direct flight, with local times at each end.'}</p><ol class="itin">${itin.join('')}</ol></section>
  <section class="sec"><h2>Route and airspace</h2><p class="sub">Direct great-circle path for each flight, with conflict-zone advisories shown as hatched areas. Real flight paths often bend around restricted airspace.</p>
    <div class="chart"><div class="fig"><svg id="map" role="img" aria-label="Route map ${routeTxt} with airspace advisories"></svg></div>
    <div class="legend"><div><span class="sw" style="background:repeating-linear-gradient(45deg,var(--mag) 0 2px,transparent 2px 6px);border:2px solid var(--mag)"></span>Level 1: do not fly</div>
      <div><span class="sw" style="background:repeating-linear-gradient(45deg,var(--elev) 0 2px,transparent 2px 6px);border:2px solid var(--elev)"></span>Level 2: danger</div>
      <div><span class="sw" style="border:2px dashed var(--mod)"></span>Level 3: caution</div>
      <div><span class="sw" style="height:4px;background:var(--sky)"></span>Your route</div>
      ${nS?'<div><span class="sw" style="background:var(--sky);border-radius:50%;width:16px;margin:0 5px"></span>Stop</div>':''}</div></div>
  </section>
  <section class="sec"><h2>Weather at every airport</h2><p class="sub">Live forecast for when you are at each airport. Conditions two hours either side are included in the score.</p>
    <div class="wx">${ev.map((e,i)=>{const role=i===0?'Departure':i===nodes.length-1?'Arrival':`Stop ${i}`;
      if(i===0)return wxCard(e.n,e.j,e.iD,role);if(i===nodes.length-1)return wxCard(e.n,e.j,e.iA,role);
      let extra='';if(e.j&&e.iD>=0){const h=hourAt(e.j,e.iD);extra=`<p class="note">At your next departure (${esc(h.time.slice(11,16))}): ${esc(WMO[h.code]||'n/a')}, ${Math.round(h.t)}°C, gusts ${Math.round(h.wg)} km/h.</p>`;}
      return wxCard(e.n,e.j,e.iA,role+' · landing',extra);}).join('')}</div></section>
  <section class="sec cols">
    <div><h2>Airspace advisories</h2><p class="sub">Published conflict-zone warnings that touch this trip.</p><div class="adv">${advList(nodes,endBy,over)}</div></div>
    <div><h2>Recent news</h2><p class="sub">Security and disruption headlines for ${nodes.slice().reverse().map(n=>esc(n.city)).filter((v,i,a)=>a.indexOf(v)===i).join(', ')} from the last 72 hours.</p><div id="news"><p class="empty" style="padding:12px 0;text-align:left"><span class="spin"></span>Searching news…</p></div></div>
  </section>
  <details><summary>How Preflight works it out</summary>
    <p><b>Weather</b> uses the Open-Meteo forecast for each airport at the times you are there, scoring thunderstorms, snow, freezing rain, fog, low visibility and gusts within two hours of each departure and landing, plus storm risk midway along each flight.</p>
    <p><b>Airspace and conflict</b> compares every airport, including stops, and points every 40 km along each flight with conflict-zone advisories from EASA, Safe Airspace and the FAA (current as of 30 November 2026). Live headlines from GDELT add to the score when they mention attacks, closures or strikes.</p>
    <p><b>Connections</b> compare each layover with a typical minimum connection time for that airport's size, adding time when you are likely to pass passport control or transfer security, and an hour when first arriving in the US. Bad weather earlier in the trip raises the risk of a missed connection.</p>
    <p><b>Airport timing</b> starts from a minimum for the first flight's trip type, then adds time for airport size, bags, peak hours and days, holiday seasons, extra security and winter weather.</p>
    <p>Flight times are estimated from distance at an average of 810 km/h plus 30 minutes for taxi, climb and approach. Your airline's schedule is more accurate if you have it.</p></details>`;
  renderGauges();
  lastMap={legs:legs.map(l=>l.pts),nodes,flagged};const svg=$('map');mapRO.disconnect();mapRO.observe(svg);drawMap();
  if(!firstRun)$('out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  const arrYmd=new Date(arrNaive).toISOString().slice(0,10);let nights=null,retBad=false;
  if(retYmd){nights=Math.round((Date.parse(retYmd)-Date.parse(arrYmd))/864e5);if(nights<0){retBad=true;nights=null;}}
  lastEntry=[pp,nodes,nights,retBad];renderEntry(...lastEntry);
  loadGuide(my,{o,d,p:pp,arrNaive,retYmd:retBad?null:retYmd,wxD:WX[d.iata],offO:off(o),offD:off(d)});
  firstRun=false;loadNews(my,nodes);}

function renderGauges(){
  const c=ctx,n=c.news,newsAdd=Math.min(18,n.sev*3)+Math.min(8,n.dis*2),C=Math.min(100,c.cBase+newsAdd);
  const ci=c.cItems.slice();if(n.sev||n.dis)ci.push(`${n.sev+n.dis} recent security or disruption headlines (see news)`);
  const vals=[c.W,C,c.K];if(c.hasStops)vals.push(c.X);
  const ov=Math.round(Math.min(100,Math.max(c.W,C,c.K*.8,c.hasStops?c.X:0)*.75+vals.reduce((a,b)=>a+b,0)/vals.length*.25));const L=level(ov);
  $('gauges').innerHTML=gauge('gw','Weather',c.W,c.wItems)+gauge('gc','Conflict and security',C,ci)+(c.hasStops?gauge('gx','Connections',c.X,c.xItems):'')+gauge('gk','Crowds and delays',c.K,c.kItems);
  $('gauges').style.gridTemplateColumns=c.hasStops?'repeat(auto-fit,minmax(240px,1fr))':'';
  $('overall').innerHTML=`<span class="chip" style="background:${L.c}">${L.t} risk · ${ov}/100</span> <span style="color:var(--mute);margin-left:6px">Overall disruption outlook</span>`;}

function wxCard(a,j,i,role,extra=''){
  if(!j)return `<div class="wc"><div class="lab">${role} · ${esc(a.iata)}</div><p>Live weather couldn't be loaded. Check your connection and try again.</p></div>`;
  if(i<0){const cu=j.current||{};return `<div class="wc"><div class="lab">${role} · ${esc(a.iata)}</div><div class="top2"><h3>${esc(a.city)}</h3><div class="t">${Math.round(cu.temperature_2m)}°</div></div><p style="color:var(--mute)">This part of the trip is beyond the 16-day forecast window. Current conditions: ${esc(WMO[cu.weather_code]||'n/a')}, wind ${Math.round(cu.wind_speed_10m)} km/h.</p></div>`;}
  const h=hourAt(j,i);const hrs=[];for(let k=i-2;k<=i+3;k++){if(k<0||k>=j.hourly.time.length)continue;const x=hourAt(j,k);hrs.push(`<div class="${k===i?'now':''}">${esc(x.time.slice(11,16))}<b>${Math.round(x.t)}°</b>${esc((WMO[x.code]||'').split(',')[0])}<br>${x.pp??0}%</div>`);}
  const vis=h.vis==null?'n/a':h.vis>=10000?'10+ km':h.vis>=1000?(h.vis/1000).toFixed(1)+' km':Math.round(h.vis)+' m';
  return `<div class="wc fade"><div class="lab">${role} · ${esc(a.iata)} · ${esc(h.time.replace('T',' '))} local</div>
   <div class="top2"><div><h3>${esc(a.city)}</h3><div style="font-weight:600;margin-top:4px">${esc(WMO[h.code]||'Unknown')}</div></div><div class="t">${Math.round(h.t)}°C</div></div>
   <div class="kv"><div><small>Wind</small><b>${Math.round(h.ws)} km/h</b></div><div><small>Gusts</small><b>${Math.round(h.wg)} km/h</b></div><div><small>Visibility</small><b>${vis}</b></div><div><small>Rain/snow chance</small><b>${h.pp??0}%</b></div></div>
   <div class="hrs">${hrs.join('')}</div>${extra}</div>`;}

function advList(nodes,endBy,over){
  const rows=[];const add=(z,where)=>rows.push(`<div class="ad"><span class="lvl" style="background:${LV[z.lvl].c}">L${z.lvl} · ${LV[z.lvl].t}</span><div><b>${esc(z.name)}</b> <span style="color:var(--mute)">· ${esc(where)}</span><p>${esc(z.note)}</p></div></div>`);
  const last=nodes.length-1;
  nodes.forEach((n,i)=>endBy[i].forEach(z=>add(z,i===0?`departure (${n.iata})`:i===last?`arrival (${n.iata})`:`stop (${n.iata})`)));
  over.forEach(z=>add(z,'on the direct route'));
  return rows.length?rows.join(''):`<div class="ad"><span class="lvl" style="background:var(--ok)">Clear</span><div><b>No active advisories</b><p>No airport on this trip and no part of the direct route touches a published conflict zone.</p></div></div>`;}

async function gdelt(place,ctry,cc){
  const alt=cc==='IL'?' OR "Israel"':'';
  const q=`(missile OR airstrike OR drone OR explosion OR attack OR "airspace" OR "airport closed" OR protest OR strike OR evacuation) ("${place}" OR "${ctry}"${alt}) sourcelang:english`;
  const u='https://api.gdeltproject.org/api/v2/doc/doc?query='+encodeURIComponent(q)+'&mode=artlist&maxrecords=12&timespan=72h&sort=datedesc&format=json';
  const r=await tfetch(u,20000);if(!r.ok)throw new Error('news');const t=await r.text();try{return (JSON.parse(t).articles)||[];}catch(e){return [];}}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function loadNews(my,nodes){
  const box=()=>$('news');let arts=[],failed=false;
  const order=[nodes[nodes.length-1],nodes[0],...nodes.slice(1,-1)];const seenC=new Set(),targets=[];
  for(const n of order){if(seenC.has(n.city))continue;seenC.add(n.city);targets.push([n.city,country(n.cc),n.cc]);}
  for(let k=0;k<targets.length;k++){if(k)await wait(5500);if(my!==run)return;
    try{const a=await gdelt(...targets[k]);a.forEach(x=>x._place=targets[k][0]);arts=arts.concat(a);}catch(e){failed=true;}}
  if(my!==run||!box())return;
  const seen=new Set();arts=arts.filter(a=>{const k=(a.title||'').toLowerCase();if(!k||seen.has(k))return false;seen.add(k);return true;});
  let sev=0,dis=0;arts.forEach(a=>{a._sev=SEV.test(a.title);a._dis=!a._sev&&DIS.test(a.title);if(a._sev)sev++;else if(a._dis)dis++;});
  arts.sort((x,y)=>(y._sev-x._sev)||(y._dis-x._dis));
  ctx.news={sev,dis};renderGauges();
  if(!arts.length){box().innerHTML=`<p class="sub">${failed?'The live news service did not respond (it allows one request every few seconds). Try again shortly.':'No security or disruption headlines found for these places in the last 72 hours.'}</p>`;return;}
  const when=s=>{const m=/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/.exec(s||'');return m?new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5])).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'';};
  box().innerHTML=`<ul class="news">${arts.slice(0,12).map(a=>{const t=esc(a.title);const link=/^https:\/\//.test(a.url||'')?`<a href="${esc(a.url)}" target="_blank" rel="noopener">${t}</a>`:t;
    const tag=a._sev?'<span class="tag" style="background:var(--high)">Security</span>':a._dis?'<span class="tag" style="background:var(--mod)">Disruption</span>':'';
    return `<li><span>${tag}${link}</span><small>${esc(a.domain)} · ${esc(when(a.seendate))} · ${esc(a._place)}</small></li>`;}).join('')}</ul><p class="sub" style="margin-top:10px;font-size:14px">Headlines are matched by keyword and may include unrelated stories.</p>`;}

