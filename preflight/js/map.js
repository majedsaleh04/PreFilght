/* Preflight · route map */
'use strict';

/* ---------- World map (optional; loads if online) ---------- */
let WORLD=null;
(function loadWorld(){const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/topojson-client@3.1.0/dist/topojson-client.min.js';
  s.onload=async()=>{try{const r=await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/countries-110m.json');const w=await r.json();
    const f=topojson.feature(w,w.objects.countries).features;WORLD=[];
    for(const ft of f){const g=ft.geometry;if(!g)continue;const polys=g.type==='Polygon'?[g.coordinates]:g.coordinates;
      for(const p of polys)for(const ring of p){let mn=999,mx=-999;for(const q of ring){if(q[0]<mn)mn=q[0];if(q[0]>mx)mx=q[0];}WORLD.push({ring,mn,mx});}}
    if(lastMap)drawMap();}catch(e){}};
  document.head.appendChild(s);})();

/* ---------- Map ---------- */
let lastMap=null;const mapRO=new ResizeObserver(()=>{if(lastMap)drawMap();});
function drawMap(){
  const svg=document.getElementById('map');if(!svg||!lastMap)return;
  const {legs,nodes,flagged}=lastMap,W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const all=legs.flat();
  let lo=Math.min(...all.map(p=>p.lon)),hi=Math.max(...all.map(p=>p.lon)),la=Math.min(...all.map(p=>p.lat)),ha=Math.max(...all.map(p=>p.lat));
  let lonC=(lo+hi)/2,latC=(la+ha)/2,lonS=Math.max(24,(hi-lo)*1.3),latS=Math.max(14,(ha-la)*1.4);
  const kx=Math.max(.35,Math.cos(rad(latC)));const s=Math.min(W/(lonS*kx),H/latS);lonS=W/(s*kx);latS=H/s;
  latC=Math.max(-85+latS/2,Math.min(85-latS/2,latC));
  const X=lon=>(lon-lonC)*s*kx+W/2,Y=lat=>(latC-lat)*s+H/2;
  const vMin=lonC-lonS/2,vMax=lonC+lonS/2;
  let out=`<defs>${[1,2,3].map(l=>`<pattern id="hz${l}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="${l===1?'var(--mag)':l===2?'var(--elev)':'var(--mod)'}" stroke-width="${l===1?2.2:1.6}" stroke-opacity=".7"/></pattern>`).join('')}
  <filter id="glow"><feGaussianBlur stdDeviation="3"/></filter></defs>`;
  const step=lonS>120?30:lonS>50?10:5;let g='';
  for(let x=Math.ceil(vMin/step)*step;x<=vMax;x+=step)g+=`M${X(x).toFixed(1)} 0V${H}`;
  for(let y=Math.ceil((latC-latS/2)/step)*step;y<=latC+latS/2;y+=step)g+=`M0 ${Y(y).toFixed(1)}H${W}`;
  out+=`<path d="${g}" stroke="var(--line)" stroke-width="1" fill="none"/>`;
  if(WORLD){let dd='';for(const off of [-360,0,360]){for(const r of WORLD){if(r.mx+off<vMin||r.mn+off>vMax)continue;let pl=null;
      r.ring.forEach((q,i)=>{const jump=pl!==null&&Math.abs(q[0]-pl)>180;dd+=(i===0||jump?'M':'L')+X(q[0]+off).toFixed(1)+' '+Y(q[1]).toFixed(1);pl=q[0];});}}
    out+=`<path d="${dd}" fill="var(--land)" stroke="var(--line)" stroke-width=".8" fill-rule="evenodd"/>`;}
  const labels=[];
  for(const z of ZONES){const sh=shape(z);let mn=999,mx=-999;for(const q of sh){mn=Math.min(mn,q[1]);mx=Math.max(mx,q[1]);}
    const isF=flagged.has(z.id);
    for(const off of [-360,0,360]){if(mx+off<vMin||mn+off>vMax)continue;
      const dd=sh.map((q,i)=>(i?'L':'M')+X(q[1]+off).toFixed(1)+' '+Y(q[0]).toFixed(1)).join('')+'Z';
      const col=z.lvl===1?'var(--mag)':z.lvl===2?'var(--elev)':'var(--mod)';
      out+=`<path d="${dd}" fill="url(#hz${z.lvl})" fill-opacity="${isF?1:.55}" stroke="${col}" stroke-width="${isF?2:1.2}" ${z.lvl===3?'stroke-dasharray="5 4"':''}/>`;
      if(isF){const cy=sh.reduce((a,q)=>a+q[0],0)/sh.length,cx=sh.reduce((a,q)=>a+q[1],0)/sh.length+off;if(cx>vMin&&cx<vMax)labels.push([X(cx),Y(cy),z.name,col]);}}}
  // routes
  let longest=legs[0];
  for(const pts of legs){if(pts.length>longest.length)longest=pts;const rd=pts.map((p,i)=>(i?'L':'M')+X(p.lon).toFixed(1)+' '+Y(p.lat).toFixed(1)).join('');
    out+=`<path d="${rd}" stroke="var(--sky)" stroke-width="7" stroke-opacity=".25" fill="none" filter="url(#glow)"/><path d="${rd}" stroke="var(--sky)" stroke-width="2.6" fill="none" stroke-dasharray="9 6"/>`;}
  const m=Math.floor(longest.length/2),a=longest[Math.max(0,m-1)],b=longest[Math.min(longest.length-1,m+1)];const ang=deg(Math.atan2(Y(b.lat)-Y(a.lat),X(b.lon)-X(a.lon)));
  out+=`<g transform="translate(${X(longest[m].lon).toFixed(1)} ${Y(longest[m].lat).toFixed(1)}) rotate(${(ang+90).toFixed(1)}) scale(1.1)"><circle r="15" fill="var(--bg)" stroke="var(--sky)" stroke-width="2"/><path transform="translate(-12 -12)" fill="var(--sky)" d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z"/></g>`;
  // node positions (on unwrapped longitudes)
  const npos=nodes.map((n,i)=>i===0?legs[0][0]:legs[i-1][legs[i-1].length-1]);
  const small=W<520,placed=[];
  npos.forEach(p=>placed.push([X(p.lon)-80,Y(p.lat)-20,160,40]));
  const clash=(x,y,w,h)=>placed.some(r=>x<r[0]+r[2]&&x+w>r[0]&&y<r[1]+r[3]&&y+h>r[1]);
  for(const [x,y,t,c] of labels){const tw=t.length*(small?6.4:7.4)+14,lx=Math.max(4,Math.min(W-tw-4,x-tw/2));let ly=Math.max(4,Math.min(H-26,y-12));
    for(const dy of [0,26,-26,52,-52,78]){const ty=Math.max(4,Math.min(H-26,y-12+dy));if(!clash(lx,ty,tw,22)){ly=ty;break;}}
    placed.push([lx,ly,tw,22]);
    out+=`<g><rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${tw}" height="22" rx="5" fill="var(--bg)" stroke="${c}" stroke-width="1.5"/><text x="${(lx+tw/2).toFixed(1)}" y="${(ly+15.5).toFixed(1)}" text-anchor="middle" font-size="${small?12:13}" font-weight="600" fill="var(--ink)">${esc(t)}</text></g>`;}
  nodes.forEach((ap,i)=>{const p=npos[i],x=X(p.lon),y=Y(p.lat),stop=i>0&&i<nodes.length-1;const fs=stop?16:20,tw=ap.iata.length*(stop?10.5:13)+16,th=stop?26:30;
    let lx=x+(i===0?-tw-12:12);if(lx<4)lx=x+12;if(lx+tw>W-4)lx=x-tw-12;const ly=Math.max(4,Math.min(H-th-2,y-th/2));
    out+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="var(--sky)" fill-opacity=".2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${stop?'var(--bg)':'var(--sky)'}" stroke="${stop?'var(--sky)':'var(--bg)'}" stroke-width="2.5"/><rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${tw}" height="${th}" rx="6" fill="${stop?'var(--sky)':'var(--ink)'}"/><text x="${(lx+tw/2).toFixed(1)}" y="${(ly+th/2+fs*.36).toFixed(1)}" text-anchor="middle" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="${fs}" fill="${stop?'#fff':'var(--bg)'}">${esc(ap.iata)}</text>`;});
  svg.innerHTML=out;}

