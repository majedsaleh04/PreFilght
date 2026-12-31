/* Preflight · airspace advisories */
'use strict';

/* Update this list when EASA / FAA / Safe Airspace advisories change.
   lvl 1 = do not fly, 2 = danger, 3 = caution. Use poly ([lat,lon] points) or c ([lat,lon,radius km]). */
/* ---------- Airspace advisories, built from EASA CZIBs / Safe Airspace summary of 30 Nov 2026 ----------
   Level 1 = do not fly / closed, 2 = assessed danger, 3 = caution. Shapes are simplified outlines. */
const ZONES = [
 {id:'UA',name:'Ukraine',lvl:1,note:'Airspace closed to all civil flights since February 2022.',poly:[[52.3,23.6],[51.5,30.5],[52.4,33.8],[50.3,40.2],[47.9,39.8],[46.5,38.2],[45.3,36.6],[44.4,34],[45.3,32.5],[46.1,30],[45.3,29.7],[48.2,26.6],[48.4,22.1],[50.8,24]]},
 {id:'RU',name:'Russia',lvl:1,note:'Most operators avoid Russian airspace; EASA advises avoiding it west of 60°E. Drone attacks cause short-notice closures, including Moscow airports.',poly:[[69.9,30.9],[60.5,27.8],[57.6,27.4],[56.1,28.2],[55.7,31],[53.1,32.7],[52.4,33.8],[50.3,40.2],[47.9,39.8],[46.5,38.2],[43.4,40],[41.2,47.8],[44.8,47.5],[46.5,49],[50.6,47.5],[51.2,55.6],[50.9,61.4],[54,65],[55,73],[53.5,77.5],[50.8,83],[49.5,87.5],[50.3,98],[49.9,107],[49.6,116.7],[53.3,121],[53.5,126],[48.4,134.7],[42.7,130.7],[43,133],[46.5,138.5],[52,141.5],[59.5,152],[60,163],[62,179.9],[71,179.9],[77,105],[73,80],[70,60],[69.5,33]]},
 {id:'IR',name:'Iran',lvl:1,note:'Tehran FIR reopened to overflights, but several countries advise against entry and the FAA prohibits US operators.',poly:[[39.7,44.8],[38.3,48],[38.4,48.9],[37.6,53.9],[38.1,57.2],[37.3,61],[35.6,61.3],[33.6,60.6],[31.3,61.7],[29.8,60.9],[27.2,63.3],[25.2,61.6],[25.6,57.3],[26.9,54.7],[27.5,52],[29.5,50.2],[30.4,48.9],[32.3,47.5],[33.7,45.8],[35.8,45.4],[37.3,44.6]]},
 {id:'YE',name:'Yemen',lvl:1,note:'Most of the Sanaa FIR should be avoided; security has deteriorated since September 2026.',poly:[[17.4,43.2],[16.8,44],[17.3,47],[19,52],[16.6,53.1],[15.1,51.5],[13.4,47.7],[12.6,43.5],[15,42.6],[16.4,42.8]]},
 {id:'LB',name:'Lebanon',lvl:1,note:'Beirut FIR remains high risk due to ongoing military activity; limited sea-approach exceptions for Beirut.',poly:[[33.1,35.1],[33.3,35.8],[34.6,36.4],[34.6,36],[33.9,35.5]]},
 {id:'SA',name:'Saudi Arabia',lvl:1,note:'Houthi missile and drone attacks targeted Riyadh and other areas; raised to Level 1 in Oct 2026. EASA bulletin active; FAA caution notice to 10 Dec.',poly:[[32.1,39],[31,42.1],[29.1,46.5],[29.1,47.7],[28.5,48.4],[27,49.5],[25.9,50.3],[24.6,51.4],[22.6,55.2],[20,55],[19,52],[17.3,47],[16.8,44],[17.4,43.2],[16.4,42.8],[18.7,41.4],[21.5,39.1],[24.1,38],[27,35.6],[28.6,34.6],[29.2,36],[31.5,37]]},
 {id:'SD',name:'Sudan',lvl:1,note:'Fighting continues; drone attacks disrupted Khartoum airport in October 2026.',poly:[[22,24],[22,31.4],[22,36.9],[18,38.5],[15,36.5],[12.6,36.1],[10.5,34.6],[9.5,33.9],[10,30.5],[9.4,27],[11,22.9],[13,22.3],[15.7,23.9],[20,24]]},
 {id:'HT',name:'Haiti',lvl:1,note:'FAA restrictions below 10,000 ft remain around Port-au-Prince.',c:[18.9,-72.7,180]},
 {id:'IL',name:'Occupied Palestine',lvl:2,note:'Tel Aviv FIR open but volatile; some airlines have suspended service. EASA information note valid to 31 Jan 2027.',poly:[[33.1,35.1],[33.3,35.8],[32.7,35.8],[31.5,35.5],[29.5,35],[29.5,34.9],[31.3,34.2],[31.6,34.5],[32.8,34.95]]},
 {id:'SY',name:'Syria',lvl:2,note:'EASA prohibits flights at all levels in western Syria and below FL260 elsewhere.',poly:[[37.1,42.4],[36.6,41.3],[34.6,41],[33.4,38.8],[32.3,36.8],[32.7,35.8],[33.3,35.8],[34.6,36],[35.9,35.8],[36.8,36.6],[36.7,38.2],[37.1,40.7]]},
 {id:'IQ',name:'Iraq',lvl:2,note:'FIR open, but armed factions remain active. FAA prohibits US operators (SFAR 77).',poly:[[37.1,42.4],[37.3,44.6],[35.8,45.4],[33.7,45.8],[32.3,47.5],[30.4,48.9],[29.9,48.6],[29.1,47.7],[29.1,46.5],[31,42.1],[32.1,39],[33.4,38.8],[34.6,41],[36.6,41.3]]},
 {id:'AF',name:'Afghanistan',lvl:2,note:'Kabul FIR open but uncontrolled; renewed Pakistani airstrikes raised border risk.',poly:[[35.6,61.3],[37.3,62],[37.4,66.5],[37.2,68],[37,70.2],[38.4,71.5],[37,74.9],[35.6,71.5],[34,71],[32,69.3],[31,66.4],[29.4,64],[29.4,60.9],[31.3,61.7],[33.6,60.6]]},
 {id:'PK',name:'Pakistan',lvl:2,note:'Karachi and Lahore FIRs open, Indian-registered aircraft barred, cross-border fighting has renewed.',poly:[[37,74.9],[35.5,77.8],[32.5,74.6],[30.9,74.6],[29,73.4],[27.7,70.6],[24.3,71],[23.7,68.2],[25.1,61.6],[27.2,63.3],[29.4,60.9],[29.4,64],[31,66.4],[32,69.3],[34,71],[35.6,71.5]]},
 {id:'BY',name:'Belarus',lvl:2,note:'Several European states advise avoiding the Minsk FIR.',poly:[[53.9,23.5],[55.8,26.6],[56.1,28.2],[55.7,31],[53.1,32.7],[52.1,31.8],[51.5,30.5],[51.6,23.6]]},
 {id:'LY',name:'Libya',lvl:2,note:'Ceasefire holds and overflights are increasing, but clashes can erupt with little warning.',poly:[[33.2,11.5],[32.8,15.3],[30.3,19],[31,20],[32.9,22],[31.6,25.1],[29.5,24.9],[22,24.9],[19.5,24],[21.5,16],[23.5,14],[23,11.5],[26,10],[30,9.5],[32,10.2]]},
 {id:'KW',name:'Kuwait',lvl:2,note:'Overflights reopened between the Bahrain and Baghdad FIRs at FL280 and above.',c:[29.3,47.6,110]},
 {id:'KP',name:'North Korea',lvl:2,note:'Missile launches toward the Sea of Japan in Nov 2026; risk from falling debris.',c:[40.2,127.3,300]},
 {id:'SS',name:'South Sudan',lvl:2,note:'Ceasefire repeatedly violated; Juba airport could close at short notice.',c:[7.5,30.5,500]},
 {id:'MD',name:'Moldova',lvl:2,note:'Suspected Russian drones closed the FIR for about 36 minutes in Nov 2026.',c:[47.2,28.5,170]},
 {id:'ML',name:'Mali',lvl:2,note:'Volatile security situation; EASA bulletin active.',c:[17,-3,650]},
 {id:'SO',name:'Somalia',lvl:2,note:'Highly unstable; FAA prohibition (SFAR 107).',c:[6,46,600]},
 {id:'CD',name:'Eastern DR Congo',lvl:2,note:'Fighting with AFC/M23 continues around Goma.',c:[-1.5,28.8,350],cc:['CD']},
 {id:'ET',name:'Ethiopia',lvl:2,note:'Fighting continues in the north; EASA information note below FL260.',c:[9.5,39.5,550]},
 {id:'ER',name:'Eritrea',lvl:2,note:'Long-standing regional warning.',c:[15.2,39,250]},
 {id:'JO',name:'Jordan',lvl:3,note:'Missile and drone threats persist; Germany advises against entering the FIR.',poly:[[32.3,36.8],[33.4,38.8],[32.1,39],[31.5,37],[29.2,36],[29.5,35],[31.5,35.5],[32.7,35.8]]},
 {id:'AE',name:'United Arab Emirates',lvl:3,note:'Emirates FIR open, but the risk of renewed military activity persists.',c:[24,54.3,250]},
 {id:'QA',name:'Qatar',lvl:3,note:'Doha FIR open, with some restrictions over Gulf waters.',c:[25.3,51.2,90]},
 {id:'BH',name:'Bahrain',lvl:3,note:'Bahrain FIR open, with some restrictions over Gulf waters.',c:[26.05,50.55,45]},
 {id:'OM',name:'Oman',lvl:3,note:'Covered by the EASA Persian Gulf and Gulf of Oman bulletin.',c:[21,57,450]},
 {id:'EG',name:'Egypt',lvl:3,note:'Airspace open; no EASA bulletin, but on regional caution lists.',c:[26.8,30.8,550]},
 {id:'TR',name:'Southeast Turkey',lvl:3,note:'Intermittent GPS signal loss reported near the Syrian and Iraqi borders.',c:[37.8,40,350],cc:[]},
 {id:'CY',name:'Cyprus',lvl:3,note:'Caution: military aircraft operating without transponders (Nov 2026).',c:[35,33.2,120]},
 {id:'IN',name:'India–Pakistan border',lvl:3,note:'Ceasefire largely holding; disputed border incident in Oct 2026.',c:[32.5,75,300],cc:[]},
 {id:'MM',name:'Myanmar',lvl:3,note:'Fighting continues; a drone attack briefly halted Mandalay flights in Sept 2026.',c:[20.5,96,550]},
 {id:'KR',name:'South Korea (GPS)',lvl:3,note:'Pilots report unreliable GPS across the Incheon FIR.',c:[37.2,127,220],cc:[]},
 {id:'NE',name:'Niger',lvl:3,note:'Under military rule; EASA note below FL260. Commercial flights continue at Niamey.',c:[17,9,600]},
 {id:'VE',name:'Venezuela',lvl:3,note:'Disruption from January strikes has passed, but GPS interference may linger.',c:[7,-66,600]},
 {id:'RW',name:'Rwanda',lvl:3,note:'Spillover risk from fighting in eastern DR Congo.',c:[-2,29.9,120]},
 {id:'KH',name:'Cambodia',lvl:3,note:'Ceasefire with Thailand holding, border tensions remain.',c:[12.5,104.9,250]},
 {id:'EH',name:'Western Sahara',lvl:3,note:'Fighting continues at low intensity.',c:[24.5,-13,300]},
 {id:'EP',name:'Eastern Pacific off Central America',lvl:3,note:'FAA caution for GNSS interference and military activity over water.',c:[11,-92,600],cc:[]},
 {id:'PR',name:'Puerto Rico & Caribbean',lvl:3,note:'Military activity mixing with civil traffic remains a concern.',c:[18.2,-66.5,90],cc:[]}
];
const LV = {1:{t:'Do not fly',c:'var(--high)'},2:{t:'Danger',c:'var(--elev)'},3:{t:'Caution',c:'var(--mod)'}};

