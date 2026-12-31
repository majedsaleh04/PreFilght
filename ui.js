/* Preflight · form, theme, reset and start-up */
'use strict';

/* ---------- State & inputs ---------- */
const state={from:null,to:null};
const label=a=>`${a.iata} · ${a.city}`;
function search(q){q=q.trim().toLowerCase();if(!q)return[];const res=[];
  for(const a of AIRPORTS.concat(EXTRA)){const c=a.iata.toLowerCase(),ci=(a.city||'').toLowerCase(),n=(a.name||'').toLowerCase();let s=9;
    if(c===q)s=0;else if(c.startsWith(q))s=1;else if(ci.startsWith(q))s=2;else if(n.startsWith(q))s=3;else if(ci.includes(q)||n.includes(q))s=4;else if(country(a.cc).toLowerCase().startsWith(q))s=5;
    if(s<9)res.push([s,-(a.pax??0),a]);}
  res.sort((x,y)=>x[0]-y[0]||x[1]-y[1]);return res.slice(0,8).map(x=>x[2]);}
async function loadExtra(){if(extraState)return;extraState=1;
  try{const r=await fetch('https://cdn.jsdelivr.net/gh/mwgg/Airports@master/airports.json');const j=await r.json();
    for(const k in j){const a=j[k];if(a.iata&&/^[A-Z]{3}$/.test(a.iata)&&!BY.has(a.iata))EXTRA.push({iata:a.iata,name:a.name,city:a.city||a.name,cc:a.country,lat:+a.lat,lon:+a.lon,pax:null,known:false});}
    extraState=2;}catch(e){extraState=3;}}
function combo(key){
  const inp=$(key),ul=$(key+'List');let items=[],act=-1;
  const show=v=>{ul.hidden=!v;inp.setAttribute('aria-expanded',v?'true':'false');};
  const render=()=>{ul.innerHTML=items.map((a,i)=>`<li role="option" data-i="${i}" class="${i===act?'on':''}"><b>${esc(a.iata)}</b><span>${esc(a.city)} · ${esc(a.name)}</span><em>${esc(country(a.cc))}${a.known?'':' · size estimated'}</em></li>`).join('');show(items.length>0);};
  const choose=a=>{state[key]=a;inp.value=label(a);show(false);save();};
  inp.addEventListener('input',()=>{state[key]=null;items=search(inp.value);act=items.length?0:-1;render();});
  inp.addEventListener('focus',()=>{loadExtra();inp.select();});
  inp.addEventListener('keydown',e=>{if(ul.hidden)return;
    if(e.key==='ArrowDown'){act=Math.min(items.length-1,act+1);render();e.preventDefault();}
    else if(e.key==='ArrowUp'){act=Math.max(0,act-1);render();e.preventDefault();}
    else if(e.key==='Enter'&&act>=0){choose(items[act]);e.preventDefault();e.stopImmediatePropagation();}
    else if(e.key==='Escape')show(false);});
  inp.addEventListener('blur',()=>setTimeout(()=>show(false),150));
  ul.addEventListener('mousedown',e=>{const li=e.target.closest('li');if(li){e.preventDefault();choose(items[+li.dataset.i]);}});
  return {set:choose};}
const cFrom=combo('from'),cTo=combo('to'),cS1=combo('s1'),cS2=combo('s2');
function resolve(key){if(state[key])return state[key];const v=$(key).value.trim();const c=v.slice(0,3).toUpperCase();const a=BY.get(c)||EXTRA.find(x=>x.iata===c)||search(v)[0];if(a){state[key]=a;$(key).value=label(a);}return a||null;}
const radio=n=>document.querySelector(`input[name=${n}]:checked`).value==='1';
function save(){try{localStorage.setItem('preflight-v1',JSON.stringify({pp:$('pp').value,res:$('res').value,ret:$('ret').value,from:state.from&&state.from.iata,to:state.to&&state.to.iata,bag:radio('bag'),fast:radio('fast'),help:radio('help'),travel:$('travel').value,stops:+(document.querySelector('input[name=stops]:checked').value),s1:state.s1&&state.s1.iata,s2:state.s2&&state.s2.iata,l1:[$('s1h').value,$('s1m').value],l2:[$('s2h').value,$('s2m').value]}));}catch(e){}}
$('swap').addEventListener('click',()=>{const a=state.from,b=state.to;if(b)cFrom.set(b);else{state.from=null;$('from').value='';}if(a)cTo.set(a);else{state.to=null;$('to').value='';}});

/* ---------- Init ---------- */
$('pp').insertAdjacentHTML('beforeend',passportList().map(([cc,n])=>`<option value="${esc(cc)}">${esc(n)}</option>`).join(''));
$('pp').addEventListener('change',()=>{save();if(lastEntry){lastEntry[0]=$('pp').value;renderEntry(...lastEntry);}});
$('res').insertAdjacentHTML('beforeend',passportList().map(([cc,n])=>`<option value="${esc(cc)}">${esc(n)}</option>`).join(''));
$('res').addEventListener('change',()=>{save();if(lastEntry)renderEntry(...lastEntry);});
$('ret').addEventListener('change',save);
loadVisaLive().then(()=>{if(lastEntry)renderEntry(...lastEntry);});
$('form').addEventListener('submit',e=>{e.preventDefault();analyze();});
$('go').addEventListener('click',()=>analyze());
['from','to','dt','ret','travel','s1','s2','s1h','s1m','s2h','s2m'].forEach(id=>$(id).addEventListener('keydown',e=>{if(e.key==='Enter'&&!(document.getElementById(id+'List')&&!document.getElementById(id+'List').hidden)){e.preventDefault();analyze();}}));
const setTheme=t=>{document.documentElement.dataset.theme=t;document.querySelectorAll('.theme button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.t===t)));try{localStorage.setItem('preflight-theme',t);}catch(e){}if(lastMap)drawMap();};
document.querySelectorAll('.theme button').forEach(b=>b.addEventListener('click',()=>setTheme(b.dataset.t)));
{let t=null;try{t=localStorage.getItem('preflight-theme');}catch(e){}setTheme(t||'light');}
['bag','fast','help'].forEach(n=>document.querySelectorAll(`input[name=${n}]`).forEach(r=>r.addEventListener('change',save)));
$('travel').addEventListener('change',save);
const showStops=()=>{const n=+(document.querySelector('input[name=stops]:checked').value);$('stop1').hidden=n<1;$('stop2').hidden=n<2;};
document.querySelectorAll('input[name=stops]').forEach(r=>r.addEventListener('change',()=>{showStops();save();const n=+r.value;if(r.checked&&n>0){const id='s'+n;if(!state[id])$(id).focus();}}));
['s1h','s1m','s2h','s2m'].forEach(id=>$(id).addEventListener('change',save));
const now=new Date(),tm=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,10,0);
$('dt').value=`${tm.getFullYear()}-${pad(tm.getMonth()+1)}-${pad(tm.getDate())}T10:00`;
const ALL=['from','to','s1','s2'],FIELDS=['pp','res','ret','dt','travel','s1h','s1m','s2h','s2m'],RADIOS=['bag','fast','help','stops'];
const setRadio=(n,v)=>{const el=document.querySelector(`input[name=${n}][value="${v}"]`);if(el)el.checked=true;};
function snapshot(){return {ap:Object.fromEntries(ALL.map(k=>[k,[state[k],$(k).value]])),f:Object.fromEntries(FIELDS.map(k=>[k,$(k).value])),r:Object.fromEntries(RADIOS.map(n=>[n,document.querySelector(`input[name=${n}]:checked`).value])),out:$('out').innerHTML,map:lastMap,ctx};}
function restore(sn){ALL.forEach(k=>{state[k]=sn.ap[k][0];$(k).value=sn.ap[k][1];});FIELDS.forEach(k=>$(k).value=sn.f[k]);RADIOS.forEach(n=>setRadio(n,sn.r[n]));showStops();
  $('out').innerHTML=sn.out;lastMap=sn.map;ctx=sn.ctx;const svg=$('map');if(svg&&lastMap){mapRO.disconnect();mapRO.observe(svg);drawMap();}save();}
$('reset').addEventListener('click',()=>{
  const sn=snapshot();run++;
  ALL.forEach(k=>{state[k]=null;$(k).value='';});
  const n=new Date(),t=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1,10,0);$('dt').value=`${t.getFullYear()}-${pad(t.getMonth()+1)}-${pad(t.getDate())}T10:00`;
  $('travel').value=45;$('pp').value='';$('res').value='';$('ret').value='';['s1h','s2h'].forEach(k=>$(k).value=2);['s1m','s2m'].forEach(k=>$(k).value=0);
  setRadio('bag',1);setRadio('fast',0);setRadio('help',0);setRadio('stops',0);showStops();
  document.querySelectorAll('.list').forEach(u=>u.hidden=true);$('err').textContent='';$('go').textContent='Analyze flight';
  lastMap=null;ctx=null;mapRO.disconnect();
  try{localStorage.removeItem('preflight-v1');}catch(e){}
  $('out').innerHTML='<p class="empty">Everything has been reset. Choose two airports to start a new briefing. <button class="undo" id="undo" type="button">Undo</button></p>';
  $('undo').addEventListener('click',()=>restore(sn));
  window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  $('from').focus({preventScroll:true});});
let saved=null;try{saved=JSON.parse(localStorage.getItem('preflight-v1')||'null');}catch(e){}
const setR=(n,v)=>{const el=document.querySelector(`input[name=${n}][value="${v?1:0}"]`);if(el)el.checked=true;};
if(saved){setR('bag',saved.bag);setR('fast',saved.fast);setR('help',saved.help);if(saved.travel)$('travel').value=saved.travel;}
const f0=BY.get(saved&&saved.from)||BY.get('WAW'),t0=BY.get(saved&&saved.to)||BY.get('DXB');
cFrom.set(f0);cTo.set(t0);
$('pp').value=(saved&&saved.pp!==undefined)?saved.pp:(VISA_ROWS[f0.cc]?f0.cc:'');if(saved&&saved.ret)$('ret').value=saved.ret;if(saved&&saved.res)$('res').value=saved.res;
if(saved){if(saved.s1&&BY.get(saved.s1))cS1.set(BY.get(saved.s1));if(saved.s2&&BY.get(saved.s2))cS2.set(BY.get(saved.s2));
  if(saved.l1){$('s1h').value=saved.l1[0];$('s1m').value=saved.l1[1];}if(saved.l2){$('s2h').value=saved.l2[0];$('s2m').value=saved.l2[1];}
  const sr=document.querySelector(`input[name=stops][value="${saved.stops||0}"]`);if(sr)sr.checked=true;}
showStops();analyze();

/* Installable app: register the service worker when served over http(s) */
if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}
