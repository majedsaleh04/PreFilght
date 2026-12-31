/* Preflight · helpers, geometry, weather and timing */
'use strict';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- Geometry ---------- */
const R = 6371, rad = d => d*Math.PI/180, deg = r => r*180/Math.PI;
function hav(a,b,c,d){const x=Math.sin(rad(c-a)/2)**2+Math.cos(rad(a))*Math.cos(rad(c))*Math.sin(rad(d-b)/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(x)));}
function gc(a,b,n){
  const p1=rad(a.lat),l1=rad(a.lon),p2=rad(b.lat),l2=rad(b.lon),d=hav(a.lat,a.lon,b.lat,b.lon)/R,pts=[];let prev=null;
  for(let i=0;i<=n;i++){const f=i/n;let lat=a.lat,lon=a.lon;
    if(d>1e-9){const A=Math.sin((1-f)*d)/Math.sin(d),B=Math.sin(f*d)/Math.sin(d);
      const x=A*Math.cos(p1)*Math.cos(l1)+B*Math.cos(p2)*Math.cos(l2),y=A*Math.cos(p1)*Math.sin(l1)+B*Math.cos(p2)*Math.sin(l2),z=A*Math.sin(p1)+B*Math.sin(p2);
      lat=deg(Math.atan2(z,Math.hypot(x,y)));lon=deg(Math.atan2(y,x));}
    if(prev!==null){while(lon-prev>180)lon-=360;while(lon-prev<-180)lon+=360;}
    prev=lon;pts.push({lat,lon});}
  return pts;}
const norm = lon => ((lon%360)+540)%360-180;
function inPoly(lat,lon,poly){let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [yi,xi]=poly[i],[yj,xj]=poly[j];if(((yi>lat)!==(yj>lat))&&(lon<(xj-xi)*(lat-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
function hit(z,lat,lon){lon=norm(lon);return z.poly?inPoly(lat,lon,z.poly):hav(lat,lon,z.c[0],z.c[1])<=z.c[2];}
function circlePts(lat,lon,km){const out=[],d=km/R,p=rad(lat),l=rad(lon);for(let i=0;i<=48;i++){const b=2*Math.PI*i/48;const p2=Math.asin(Math.sin(p)*Math.cos(d)+Math.cos(p)*Math.sin(d)*Math.cos(b));const l2=l+Math.atan2(Math.sin(b)*Math.sin(d)*Math.cos(p),Math.cos(d)-Math.sin(p)*Math.sin(p2));out.push([deg(p2),deg(l2)]);}return out;}
const shape = z => z.poly || circlePts(z.c[0],z.c[1],z.c[2]);
function zoneHasCC(z,cc){return (z.cc||[z.id]).includes(cc);}

/* ---------- Weather ---------- */
const WMO = {0:'Clear',1:'Mostly clear',2:'Partly cloudy',3:'Overcast',45:'Fog',48:'Freezing fog',51:'Light drizzle',53:'Drizzle',55:'Heavy drizzle',56:'Freezing drizzle',57:'Freezing drizzle',61:'Light rain',63:'Rain',65:'Heavy rain',66:'Freezing rain',67:'Heavy freezing rain',71:'Light snow',73:'Snow',75:'Heavy snow',77:'Snow grains',80:'Showers',81:'Heavy showers',82:'Violent showers',85:'Snow showers',86:'Heavy snow showers',95:'Thunderstorm',96:'Thunderstorm, hail',99:'Severe thunderstorm'};
async function tfetch(u,ms=15000){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms);try{return await fetch(u,{signal:ac.signal});}finally{clearTimeout(t);}}
async function getWx(lat,lon){
  const u=`https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&hourly=temperature_2m,precipitation_probability,precipitation,snowfall,weather_code,wind_speed_10m,wind_gusts_10m,visibility,cape&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=16&wind_speed_unit=kmh`;
  const r=await tfetch(u); if(!r.ok) throw new Error('weather '+r.status); return r.json();}
function hourAt(j,i){const h=j.hourly;return {time:h.time[i],t:h.temperature_2m[i],pp:h.precipitation_probability[i],pr:h.precipitation[i],sn:h.snowfall[i],code:h.weather_code[i],ws:h.wind_speed_10m[i],wg:h.wind_gusts_10m[i],vis:h.visibility?h.visibility[i]:null,cape:h.cape?h.cape[i]:0};}
function scoreHour(h){
  let s=0;const r=[],c=h.code,fog=c===45||c===48;
  if(c>=95){s+=40;r.push('Thunderstorms forecast: ground stops and holding are likely');}
  else if(c===75||c===86){s+=32;r.push('Heavy snow: de-icing and runway clearing');}
  else if(c===73||c===85){s+=22;r.push('Snow: de-icing likely');}
  else if(c===71||c===77){s+=12;r.push('Light snow');}
  if(c===66||c===67){s+=35;r.push('Freezing rain: major de-icing delays');}else if(c===56||c===57){s+=22;r.push('Freezing drizzle: de-icing likely');}
  if(fog){s+=15;r.push('Fog: airports cut arrival rates');}
  if(c===65||c===82){s+=10;r.push('Heavy rain');}
  const g=Math.round(h.wg||0);
  if(g>=80){s+=38;r.push(`Gusts ${g} km/h: diversions possible`);}else if(g>=60){s+=24;r.push(`Strong gusts ${g} km/h`);}else if(g>=45){s+=12;r.push(`Gusty wind ${g} km/h`);}
  const v=h.vis;if(v!=null){if(v<400){s+=25;r.push('Visibility below 400 m (low-visibility operations)');}else if(v<1000){s+=15;r.push('Visibility below 1 km');}else if(v<3000&&!fog){s+=6;r.push('Reduced visibility');}}
  const frozen=(c>=56&&c<=57)||(c>=66&&c<=77)||c===85||c===86;
  if(h.t<=1&&h.pr>0&&!frozen){s+=10;r.push('Near-freezing precipitation: de-icing possible');}
  if(h.cape>1500&&h.pp>40&&c<95){s+=12;r.push('Unstable air: thunderstorms possible');}
  return {s:Math.min(100,s),r};}
function windowScore(j,i){let best={s:0,r:[]};for(let k=i-2;k<=i+2;k++){if(k<0||k>=j.hourly.time.length)continue;const x=scoreHour(hourAt(j,k));if(x.s>best.s)best=x;}return best;}

/* ---------- Timing ---------- */
const pad=n=>String(n).padStart(2,'0');
const hm=ms=>{const d=new Date(ms);return pad(d.getUTCHours())+':'+pad(d.getUTCMinutes());};
const dayLabel=ms=>new Date(ms).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'short',day:'numeric',month:'short'});
const dur=m=>{m=Math.round(m);const h=Math.floor(m/60),r=m%60;return h?(r?`${h} h ${r} min`:`${h} h`):`${r} min`;};
const hourKey=ms=>new Date(ms).toISOString().slice(0,13)+':00';
function tierOf(a){const p=a.pax??2;return p>=60?{n:'Mega hub',add:45,crowd:45}:p>=40?{n:'Major hub',add:35,crowd:35}:p>=20?{n:'Large airport',add:25,crowd:25}:p>=5?{n:'Mid-size airport',add:15,crowd:15}:{n:'Regional airport',add:0,crowd:5};}
function tripType(o,d){if(o.cc===d.cc)return{k:'dom',n:'Domestic',base:60};if(SCHENGEN.has(o.cc)&&SCHENGEN.has(d.cc))return{k:'sch',n:'Schengen (no passport control)',base:75};if(['GB','IE'].includes(o.cc)&&['GB','IE'].includes(d.cc))return{k:'sch',n:'Common Travel Area',base:75};return{k:'int',n:'International',base:105};}
function season(ms,cc){const d=new Date(ms),m=d.getUTCMonth()+1,day=d.getUTCDate();
  if((m===12&&day>=18)||(m===1&&day<=6))return'Christmas and New Year peak';
  if(m===7||m===8)return'Summer holiday peak';
  if(cc==='US'&&m===11){const first=new Date(Date.UTC(d.getUTCFullYear(),10,1)).getUTCDay();const tg=1+((4-first+7)%7)+21;if(day>=tg-3&&day<=tg+4)return'Thanksgiving travel week';}
  return null;}

/* ---------- Scoring helpers ---------- */
const level=s=>s>=75?{t:'High',c:'var(--high)'}:s>=50?{t:'Elevated',c:'var(--elev)'}:s>=25?{t:'Moderate',c:'var(--mod)'}:{t:'Low',c:'var(--ok)'};
const gauge=(id,title,s,items,extra='')=>{const L=level(s);return `<div class="g fade" id="${id}"><div class="h"><span>${title}</span><b style="color:${L.c}">${Math.round(s)}</b></div><div class="bar"><i style="width:${Math.max(3,s)}%;background:${L.c}"></i></div><div class="lv" style="color:${L.c}">${L.t} risk</div><ul>${items.length?items.map(t=>`<li>${esc(t)}</li>`).join(''):'<li>Nothing significant found</li>'}</ul>${extra}</div>`;};
const SEV=/missile|air ?strike|drone|explosion|blast|bomb|shelling|rocket|attack|killed|airspace (closed|closure|shut)|airport (closed|shut)|interception|intercepted/i;
const DIS=/strike|walkout|protest|unrest|evacuat|closure|cancel|riot|curfew|clash/i;
const sameZone=(a,b)=>a.cc===b.cc||(SCHENGEN.has(a.cc)&&SCHENGEN.has(b.cc));
const mctOf=a=>{const p=a.pax??2;return p>=60?90:p>=40?75:p>=20?60:p>=5?45:35;};
function connection(prev,s,next,lay){
  let need=mctOf(s);const why=[`${tierOf(s).n}: about ${mctOf(s)} min to change planes`];
  const passport=!(sameZone(prev,s)&&sameZone(s,next));
  if(passport){need+=20;why.push('Passport control or transfer security likely');}
  if(s.cc==='US'&&prev.cc!=='US'){need+=60;why.push('Arriving in the US: clear immigration and customs, then re-check bags');}
  let sc,lab;
  if(lay<need){sc=85;lab='Very tight';}else if(lay<need+30){sc=55;lab='Tight';}else if(lay<need+60){sc=30;lab='Workable';}else{sc=10;lab='Comfortable';}
  const notes=[];
  if(lay>=720)notes.push('Overnight layover: check hotel options and whether you need a visa to leave the airport.');
  else if(lay>=360)notes.push('Long layover: check transit visa rules if you plan to leave the airport.');
  if(lay<need)notes.push('Shorter than the typical minimum connection time. On one ticket the airline must rebook you if you miss it; on separate tickets you are on your own.');
  return {need,sc,lab,why,notes,passport};}

