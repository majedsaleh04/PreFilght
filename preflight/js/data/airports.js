/* Preflight · airport database */
'use strict';

/* One airport per line: IATA|name|city|ISO country|lat|lon|approx. annual passengers (millions).
   Add a line here to add an airport. */
/* ---------- Airports: IATA|name|city|country|lat|lon|approx. annual passengers (millions) ---------- */
const RAW = `ATL|Hartsfield–Jackson Atlanta Intl|Atlanta|US|33.6407|-84.4277|108
DFW|Dallas/Fort Worth Intl|Dallas|US|32.8998|-97.0403|87
DEN|Denver Intl|Denver|US|39.8561|-104.6737|82
ORD|O'Hare Intl|Chicago|US|41.9742|-87.9073|80
LAX|Los Angeles Intl|Los Angeles|US|33.9416|-118.4085|76
JFK|John F. Kennedy Intl|New York|US|40.6413|-73.7781|63
LAS|Harry Reid Intl|Las Vegas|US|36.084|-115.1537|58
CLT|Charlotte Douglas Intl|Charlotte|US|35.2144|-80.9473|58
MCO|Orlando Intl|Orlando|US|28.4312|-81.3081|57
MIA|Miami Intl|Miami|US|25.7959|-80.287|56
SEA|Seattle–Tacoma Intl|Seattle|US|47.4502|-122.3088|52
PHX|Phoenix Sky Harbor Intl|Phoenix|US|33.4342|-112.0116|52
SFO|San Francisco Intl|San Francisco|US|37.6213|-122.379|52
EWR|Newark Liberty Intl|Newark|US|40.6895|-74.1745|49
IAH|George Bush Intercontinental|Houston|US|29.9902|-95.3368|46
BOS|Logan Intl|Boston|US|42.3656|-71.0096|43
MSP|Minneapolis–Saint Paul Intl|Minneapolis|US|44.8848|-93.2223|37
FLL|Fort Lauderdale–Hollywood Intl|Fort Lauderdale|US|26.0742|-80.1506|35
LGA|LaGuardia|New York|US|40.7769|-73.874|33
DTW|Detroit Metropolitan|Detroit|US|42.2162|-83.3554|32
PHL|Philadelphia Intl|Philadelphia|US|39.8744|-75.2424|30
SLC|Salt Lake City Intl|Salt Lake City|US|40.7899|-111.9791|28
BWI|Baltimore/Washington Intl|Baltimore|US|39.1774|-76.6684|27
IAD|Washington Dulles Intl|Washington|US|38.9531|-77.4565|26
DCA|Ronald Reagan Washington National|Washington|US|38.8512|-77.0402|26
SAN|San Diego Intl|San Diego|US|32.7338|-117.1933|25
TPA|Tampa Intl|Tampa|US|27.9755|-82.5332|25
BNA|Nashville Intl|Nashville|US|36.1263|-86.6774|24
AUS|Austin–Bergstrom Intl|Austin|US|30.1975|-97.6664|22
MDW|Chicago Midway Intl|Chicago|US|41.7868|-87.7522|22
HNL|Daniel K. Inouye Intl|Honolulu|US|21.3245|-157.9251|21
DAL|Dallas Love Field|Dallas|US|32.8471|-96.8518|18
PDX|Portland Intl|Portland|US|45.5898|-122.5951|17
STL|St. Louis Lambert Intl|St. Louis|US|38.7499|-90.3748|16
RDU|Raleigh–Durham Intl|Raleigh|US|35.8801|-78.788|15
HOU|William P. Hobby|Houston|US|29.6454|-95.2789|14
SMF|Sacramento Intl|Sacramento|US|38.6951|-121.5908|14
MSY|Louis Armstrong New Orleans Intl|New Orleans|US|29.9934|-90.258|14
SJC|San José Mineta Intl|San Jose|US|37.3639|-121.9289|12
SNA|John Wayne|Santa Ana|US|33.6762|-117.8675|12
MCI|Kansas City Intl|Kansas City|US|39.2976|-94.7139|12
RSW|Southwest Florida Intl|Fort Myers|US|26.5362|-81.7552|11
OAK|Oakland Intl|Oakland|US|37.7126|-122.2197|11
SAT|San Antonio Intl|San Antonio|US|29.5337|-98.4698|10
CLE|Cleveland Hopkins Intl|Cleveland|US|41.4117|-81.8498|10
IND|Indianapolis Intl|Indianapolis|US|39.7173|-86.2944|10
PIT|Pittsburgh Intl|Pittsburgh|US|40.4915|-80.2329|10
CVG|Cincinnati/Northern Kentucky Intl|Cincinnati|US|39.0489|-84.6678|9
CMH|John Glenn Columbus Intl|Columbus|US|39.998|-82.8919|9
JAX|Jacksonville Intl|Jacksonville|US|30.4941|-81.6879|8
OGG|Kahului|Maui|US|20.8986|-156.4305|7
ANC|Ted Stevens Anchorage Intl|Anchorage|US|61.1743|-149.9963|6
YYZ|Toronto Pearson Intl|Toronto|CA|43.6777|-79.6248|46
YVR|Vancouver Intl|Vancouver|CA|49.1967|-123.1815|26
YUL|Montréal–Trudeau Intl|Montreal|CA|45.4706|-73.7408|22
YYC|Calgary Intl|Calgary|CA|51.1215|-114.0076|18
YEG|Edmonton Intl|Edmonton|CA|53.3097|-113.58|8
YOW|Ottawa Macdonald–Cartier Intl|Ottawa|CA|45.3225|-75.6692|5
YHZ|Halifax Stanfield Intl|Halifax|CA|44.8808|-63.5086|4
YWG|Winnipeg Richardson Intl|Winnipeg|CA|49.91|-97.2399|4
MEX|Mexico City Intl|Mexico City|MX|19.4363|-99.0721|45
CUN|Cancún Intl|Cancún|MX|21.0365|-86.8771|32
GDL|Guadalajara Intl|Guadalajara|MX|20.5218|-103.3112|18
MTY|Monterrey Intl|Monterrey|MX|25.7785|-100.1069|13
TIJ|Tijuana Intl|Tijuana|MX|32.5411|-116.97|13
SJD|Los Cabos Intl|San José del Cabo|MX|23.1518|-109.7215|8
PVR|Puerto Vallarta Intl|Puerto Vallarta|MX|20.6801|-105.2544|6
PTY|Tocumen Intl|Panama City|PA|9.0714|-79.3835|18
BOG|El Dorado Intl|Bogotá|CO|4.7016|-74.1469|45
MDE|José María Córdova Intl|Medellín|CO|6.1645|-75.4231|14
LIM|Jorge Chávez Intl|Lima|PE|-12.0219|-77.1143|26
SCL|Arturo Merino Benítez Intl|Santiago|CL|-33.393|-70.7858|26
GRU|São Paulo/Guarulhos Intl|São Paulo|BR|-23.4356|-46.4731|43
CGH|Congonhas|São Paulo|BR|-23.6261|-46.6564|22
GIG|Rio de Janeiro/Galeão Intl|Rio de Janeiro|BR|-22.809|-43.2506|16
BSB|Brasília Intl|Brasília|BR|-15.8697|-47.9208|15
EZE|Ministro Pistarini Intl|Buenos Aires|AR|-34.8222|-58.5358|12
AEP|Aeroparque Jorge Newbery|Buenos Aires|AR|-34.5592|-58.4156|15
UIO|Mariscal Sucre Intl|Quito|EC|-0.1292|-78.3575|5
SJO|Juan Santamaría Intl|San José|CR|9.9939|-84.2088|6
GUA|La Aurora Intl|Guatemala City|GT|14.5833|-90.5275|3
SAL|El Salvador Intl|San Salvador|SV|13.4409|-89.0557|4
SJU|Luis Muñoz Marín Intl|San Juan|PR|18.4394|-66.0018|13
PUJ|Punta Cana Intl|Punta Cana|DO|18.5674|-68.3634|9
SDQ|Las Américas Intl|Santo Domingo|DO|18.4297|-69.6689|5
HAV|José Martí Intl|Havana|CU|22.9892|-82.4091|3
MBJ|Sangster Intl|Montego Bay|JM|18.5037|-77.9134|5
NAS|Lynden Pindling Intl|Nassau|BS|25.039|-77.4662|4
PAP|Toussaint Louverture Intl|Port-au-Prince|HT|18.58|-72.2925|1
CCS|Simón Bolívar Intl|Caracas|VE|10.6031|-66.9906|3
MVD|Carrasco Intl|Montevideo|UY|-34.8384|-56.0308|2
LHR|Heathrow|London|GB|51.47|-0.4543|84
LGW|Gatwick|London|GB|51.1537|-0.1821|43
STN|Stansted|London|GB|51.886|0.2389|30
LTN|Luton|London|GB|51.8747|-0.3683|17
LCY|London City|London|GB|51.5048|0.0495|4
MAN|Manchester|Manchester|GB|53.3537|-2.275|31
EDI|Edinburgh|Edinburgh|GB|55.95|-3.3725|16
BHX|Birmingham|Birmingham|GB|52.4539|-1.748|13
BRS|Bristol|Bristol|GB|51.3827|-2.7191|11
GLA|Glasgow|Glasgow|GB|55.8719|-4.4331|8
BFS|Belfast Intl|Belfast|GB|54.6575|-6.2158|7
NCL|Newcastle Intl|Newcastle|GB|55.0375|-1.6917|5
LPL|Liverpool John Lennon|Liverpool|GB|53.3336|-2.8497|5
DUB|Dublin|Dublin|IE|53.4264|-6.2499|33
ORK|Cork|Cork|IE|51.8413|-8.4911|3
SNN|Shannon|Shannon|IE|52.702|-8.9248|2
CDG|Paris Charles de Gaulle|Paris|FR|49.0097|2.5479|70
ORY|Paris Orly|Paris|FR|48.7262|2.3652|33
NCE|Nice Côte d'Azur|Nice|FR|43.6584|7.2159|15
MRS|Marseille Provence|Marseille|FR|43.4393|5.2214|11
LYS|Lyon–Saint-Exupéry|Lyon|FR|45.7256|5.0811|10
BSL|EuroAirport Basel Mulhouse Freiburg|Basel|FR|47.5896|7.5299|9
TLS|Toulouse–Blagnac|Toulouse|FR|43.6291|1.3638|8
BOD|Bordeaux–Mérignac|Bordeaux|FR|44.8283|-0.7156|7
NTE|Nantes Atlantique|Nantes|FR|47.1532|-1.6107|7
FRA|Frankfurt|Frankfurt|DE|50.0379|8.5622|62
MUC|Munich|Munich|DE|48.3538|11.7861|41
BER|Berlin Brandenburg|Berlin|DE|52.3667|13.5033|25
DUS|Düsseldorf|Düsseldorf|DE|51.2895|6.7668|20
HAM|Hamburg|Hamburg|DE|53.6304|9.9882|15
CGN|Cologne Bonn|Cologne|DE|50.8659|7.1427|11
STR|Stuttgart|Stuttgart|DE|48.6899|9.222|10
HAJ|Hannover|Hanover|DE|52.4611|9.6851|5
NUE|Nuremberg|Nuremberg|DE|49.4987|11.0669|4
AMS|Amsterdam Schiphol|Amsterdam|NL|52.3105|4.7683|67
EIN|Eindhoven|Eindhoven|NL|51.4501|5.3745|7
BRU|Brussels|Brussels|BE|50.901|4.4844|22
CRL|Brussels South Charleroi|Charleroi|BE|50.4592|4.4538|10
LUX|Luxembourg|Luxembourg|LU|49.6233|6.2044|5
ZRH|Zurich|Zurich|CH|47.4582|8.5555|31
GVA|Geneva|Geneva|CH|46.2381|6.109|18
VIE|Vienna Intl|Vienna|AT|48.1103|16.5697|32
MAD|Adolfo Suárez Madrid–Barajas|Madrid|ES|40.4983|-3.5676|66
BCN|Josep Tarradellas Barcelona–El Prat|Barcelona|ES|41.2974|2.0833|55
PMI|Palma de Mallorca|Palma|ES|39.5517|2.7388|33
AGP|Málaga–Costa del Sol|Málaga|ES|36.6749|-4.4991|25
ALC|Alicante–Elche|Alicante|ES|38.2822|-0.5582|18
LPA|Gran Canaria|Las Palmas|ES|27.9319|-15.3866|15
TFS|Tenerife South|Tenerife|ES|28.0445|-16.5725|13
VLC|Valencia|Valencia|ES|39.4893|-0.4816|11
IBZ|Ibiza|Ibiza|ES|38.8729|1.3731|9
SVQ|Seville|Seville|ES|37.418|-5.8931|9
ACE|Lanzarote|Lanzarote|ES|28.9455|-13.6052|9
BIO|Bilbao|Bilbao|ES|43.3011|-2.9106|7
TFN|Tenerife North|Tenerife|ES|28.4827|-16.3415|7
FUE|Fuerteventura|Fuerteventura|ES|28.4527|-13.8638|7
LIS|Humberto Delgado|Lisbon|PT|38.7742|-9.1342|35
OPO|Francisco Sá Carneiro|Porto|PT|41.2481|-8.6814|16
FAO|Faro|Faro|PT|37.0144|-7.9659|10
FNC|Madeira|Funchal|PT|32.6979|-16.7745|5
PDL|João Paulo II|Ponta Delgada|PT|37.7412|-25.6979|3
FCO|Rome Fiumicino|Rome|IT|41.8003|12.2389|49
MXP|Milan Malpensa|Milan|IT|45.6301|8.7255|29
BGY|Milan Bergamo|Bergamo|IT|45.6739|9.7042|17
NAP|Naples Intl|Naples|IT|40.886|14.2908|13
CTA|Catania–Fontanarossa|Catania|IT|37.4668|15.0664|13
VCE|Venice Marco Polo|Venice|IT|45.5053|12.3519|11
LIN|Milan Linate|Milan|IT|45.4451|9.2767|10
BLQ|Bologna Guglielmo Marconi|Bologna|IT|44.5354|11.2887|10
PMO|Palermo Falcone–Borsellino|Palermo|IT|38.176|13.091|9
BRI|Bari Karol Wojtyła|Bari|IT|41.1389|16.7606|7
CAG|Cagliari Elmas|Cagliari|IT|39.2515|9.0543|5
PSA|Pisa Galileo Galilei|Pisa|IT|43.6839|10.3927|5
TRN|Turin|Turin|IT|45.2008|7.6496|5
FLR|Florence Peretola|Florence|IT|43.81|11.2051|3
CPH|Copenhagen|Copenhagen|DK|55.618|12.6508|30
BLL|Billund|Billund|DK|55.7403|9.1518|4
OSL|Oslo Gardermoen|Oslo|NO|60.1976|11.1004|25
BGO|Bergen Flesland|Bergen|NO|60.2934|5.2181|6
ARN|Stockholm Arlanda|Stockholm|SE|59.6519|17.9186|24
GOT|Göteborg Landvetter|Gothenburg|SE|57.6628|12.2798|6
HEL|Helsinki-Vantaa|Helsinki|FI|60.3172|24.9633|16
KEF|Keflavík Intl|Reykjavík|IS|63.985|-22.6056|9
WAW|Warsaw Chopin|Warsaw|PL|52.1657|20.9671|21
KRK|Kraków John Paul II|Kraków|PL|50.0777|19.7848|11
KTW|Katowice|Katowice|PL|50.4743|19.08|7
GDN|Gdańsk Lech Wałęsa|Gdańsk|PL|54.3776|18.4662|6
WRO|Wrocław|Wrocław|PL|51.1027|16.8858|5
POZ|Poznań–Ławica|Poznań|PL|52.421|16.8263|4
WMI|Warsaw Modlin|Warsaw|PL|52.4511|20.6518|3
PRG|Václav Havel Prague|Prague|CZ|50.1008|14.26|15
BUD|Budapest Ferenc Liszt Intl|Budapest|HU|47.4369|19.2556|17
OTP|Bucharest Henri Coandă|Bucharest|RO|44.5711|26.085|16
CLJ|Cluj Avram Iancu|Cluj-Napoca|RO|46.7852|23.6862|3
SOF|Sofia|Sofia|BG|42.6967|23.4114|8
ATH|Athens Intl|Athens|GR|37.9364|23.9445|32
HER|Heraklion|Heraklion|GR|35.3397|25.1803|9
SKG|Thessaloniki|Thessaloniki|GR|40.5197|22.9709|8
RHO|Rhodes|Rhodes|GR|36.4054|28.0862|6
JTR|Santorini|Santorini|GR|36.3992|25.4793|3
ZAG|Zagreb Franjo Tuđman|Zagreb|HR|45.7429|16.0688|4
SPU|Split|Split|HR|43.5389|16.298|4
DBV|Dubrovnik|Dubrovnik|HR|42.5614|18.2682|3
BEG|Belgrade Nikola Tesla|Belgrade|RS|44.8184|20.3091|8
LJU|Ljubljana Jože Pučnik|Ljubljana|SI|46.2237|14.4576|2
BTS|Bratislava|Bratislava|SK|48.1702|17.2127|2
RIX|Riga Intl|Riga|LV|56.9236|23.9711|7
VNO|Vilnius|Vilnius|LT|54.6341|25.2858|6
TLL|Tallinn|Tallinn|EE|59.4133|24.8328|3
MLA|Malta Intl|Valletta|MT|35.8575|14.4775|9
LCA|Larnaca Intl|Larnaca|CY|34.8751|33.6249|9
PFO|Paphos Intl|Paphos|CY|34.718|32.4857|3
KIV|Chișinău Intl|Chișinău|MD|46.9277|28.931|5
IST|Istanbul|Istanbul|TR|41.2753|28.7519|80
SAW|Sabiha Gökçen|Istanbul|TR|40.8986|29.3092|41
AYT|Antalya|Antalya|TR|36.8987|30.8005|39
ESB|Ankara Esenboğa|Ankara|TR|40.1281|32.9951|14
ADB|İzmir Adnan Menderes|İzmir|TR|38.2924|27.157|13
DLM|Dalaman|Dalaman|TR|36.7131|28.7925|6
BJV|Milas–Bodrum|Bodrum|TR|37.2506|27.6643|5
SVO|Sheremetyevo|Moscow|RU|55.9726|37.4146|40
DME|Domodedovo|Moscow|RU|55.4088|37.9063|27
VKO|Vnukovo|Moscow|RU|55.5915|37.2615|25
LED|Pulkovo|St Petersburg|RU|59.8003|30.2625|21
MSQ|Minsk National|Minsk|BY|53.8825|28.0307|2
DXB|Dubai Intl|Dubai|AE|25.2532|55.3657|92
AUH|Zayed Intl|Abu Dhabi|AE|24.433|54.6511|29
SHJ|Sharjah Intl|Sharjah|AE|25.3286|55.5172|17
DWC|Al Maktoum Intl|Dubai|AE|24.896|55.1614|1
DOH|Hamad Intl|Doha|QA|25.2731|51.6081|52
BAH|Bahrain Intl|Manama|BH|26.2708|50.6336|9
KWI|Kuwait Intl|Kuwait City|KW|29.2266|47.9689|15
MCT|Muscat Intl|Muscat|OM|23.5933|58.2844|13
JED|King Abdulaziz Intl|Jeddah|SA|21.6796|39.1565|49
RUH|King Khalid Intl|Riyadh|SA|24.9576|46.6988|37
DMM|King Fahd Intl|Dammam|SA|26.4712|49.7979|12
MED|Prince Mohammad bin Abdulaziz|Medina|SA|24.5534|39.7051|10
AMM|Queen Alia Intl|Amman|JO|31.7226|35.9932|9
TLV|Ben Gurion|Tel Aviv|IL|32.0055|34.8854|21
TGD|Podgorica|Podgorica|ME|42.3594|19.2519|1.5
TIV|Tivat|Tivat|ME|42.4047|18.7233|1.4
BEY|Beirut–Rafic Hariri Intl|Beirut|LB|33.8209|35.4884|7
DAM|Damascus Intl|Damascus|SY|33.4115|36.5156|1
BGW|Baghdad Intl|Baghdad|IQ|33.2625|44.2346|3
EBL|Erbil Intl|Erbil|IQ|36.2376|43.9632|2
IKA|Tehran Imam Khomeini Intl|Tehran|IR|35.4161|51.1522|9
THR|Tehran Mehrabad|Tehran|IR|35.6892|51.3134|15
MHD|Mashhad Intl|Mashhad|IR|36.2352|59.641|8
SAH|Sanaa Intl|Sanaa|YE|15.4763|44.2197|0.3
ADE|Aden Intl|Aden|YE|12.8295|45.0288|0.5
CAI|Cairo Intl|Cairo|EG|30.1219|31.4056|30
HRG|Hurghada Intl|Hurghada|EG|27.1783|33.7994|10
SSH|Sharm El Sheikh Intl|Sharm El Sheikh|EG|27.9773|34.395|6
CMN|Mohammed V Intl|Casablanca|MA|33.3675|-7.5899|11
RAK|Marrakesh Menara|Marrakesh|MA|31.6069|-8.0363|8
ALG|Houari Boumediene|Algiers|DZ|36.691|3.2154|9
TUN|Tunis–Carthage|Tunis|TN|36.851|10.2272|6
MJI|Mitiga Intl|Tripoli|LY|32.8941|13.276|2
JNB|O. R. Tambo Intl|Johannesburg|ZA|-26.1367|28.2411|21
CPT|Cape Town Intl|Cape Town|ZA|-33.9715|18.6021|11
DUR|King Shaka Intl|Durban|ZA|-29.6144|31.1197|6
ADD|Addis Ababa Bole Intl|Addis Ababa|ET|8.9779|38.7993|13
NBO|Jomo Kenyatta Intl|Nairobi|KE|-1.3192|36.9278|9
LOS|Murtala Muhammed Intl|Lagos|NG|6.5774|3.3212|9
ABV|Nnamdi Azikiwe Intl|Abuja|NG|9.0068|7.2632|5
ACC|Kotoka Intl|Accra|GH|5.6052|-0.1668|3
DSS|Blaise Diagne Intl|Dakar|SN|14.67|-17.0733|3
DAR|Julius Nyerere Intl|Dar es Salaam|TZ|-6.8781|39.2026|3
ZNZ|Abeid Amani Karume Intl|Zanzibar|TZ|-6.222|39.2249|2
EBB|Entebbe Intl|Entebbe|UG|0.0424|32.4435|2
KGL|Kigali Intl|Kigali|RW|-1.9686|30.1395|1
MRU|Sir Seewoosagur Ramgoolam Intl|Mauritius|MU|-20.4302|57.6836|4
SEZ|Seychelles Intl|Mahé|SC|-4.6743|55.5218|1
LAD|Quatro de Fevereiro|Luanda|AO|-8.8584|13.2312|2
KRT|Khartoum Intl|Khartoum|SD|15.5895|32.5532|0.5
JUB|Juba Intl|Juba|SS|4.872|31.6011|0.3
MGQ|Aden Adde Intl|Mogadishu|SO|2.0144|45.3047|0.5
FIH|N'djili Intl|Kinshasa|CD|-4.3858|15.4446|1
GOM|Goma Intl|Goma|CD|-1.6708|29.2385|0.2
BKO|Modibo Keïta Intl|Bamako|ML|12.5335|-7.9499|1
NIM|Diori Hamani Intl|Niamey|NE|13.4815|2.1836|0.5
ASM|Asmara Intl|Asmara|ER|15.2919|38.9107|0.2
DEL|Indira Gandhi Intl|Delhi|IN|28.5562|77.1|79
BOM|Chhatrapati Shivaji Maharaj Intl|Mumbai|IN|19.0896|72.8656|54
BLR|Kempegowda Intl|Bengaluru|IN|13.1986|77.7066|40
HYD|Rajiv Gandhi Intl|Hyderabad|IN|17.2403|78.4294|29
MAA|Chennai Intl|Chennai|IN|12.9941|80.1709|23
CCU|Netaji Subhas Chandra Bose Intl|Kolkata|IN|22.6547|88.4467|21
AMD|Sardar Vallabhbhai Patel Intl|Ahmedabad|IN|23.0772|72.6347|13
COK|Cochin Intl|Kochi|IN|10.152|76.4019|11
PNQ|Pune|Pune|IN|18.5821|73.9197|10
GOI|Goa Dabolim|Goa|IN|15.3808|73.8314|9
KHI|Jinnah Intl|Karachi|PK|24.9065|67.1608|9
LHE|Allama Iqbal Intl|Lahore|PK|31.5216|74.4036|6
ISB|Islamabad Intl|Islamabad|PK|33.549|72.8256|5
KBL|Kabul Intl|Kabul|AF|34.5659|69.2123|1
DAC|Hazrat Shahjalal Intl|Dhaka|BD|23.8433|90.3978|10
CMB|Bandaranaike Intl|Colombo|LK|7.1808|79.8841|11
KTM|Tribhuvan Intl|Kathmandu|NP|27.6966|85.3591|6
MLE|Velana Intl|Malé|MV|4.1918|73.529|5
PEK|Beijing Capital Intl|Beijing|CN|40.0799|116.6031|67
PKX|Beijing Daxing Intl|Beijing|CN|39.5098|116.4105|49
PVG|Shanghai Pudong Intl|Shanghai|CN|31.1443|121.8083|76
SHA|Shanghai Hongqiao Intl|Shanghai|CN|31.1979|121.3363|44
CAN|Guangzhou Baiyun Intl|Guangzhou|CN|23.3924|113.2988|76
SZX|Shenzhen Bao'an Intl|Shenzhen|CN|22.6393|113.8107|61
CTU|Chengdu Shuangliu Intl|Chengdu|CN|30.5785|103.9471|50
TFU|Chengdu Tianfu Intl|Chengdu|CN|30.3125|104.4441|35
CKG|Chongqing Jiangbei Intl|Chongqing|CN|29.7192|106.6417|48
HGH|Hangzhou Xiaoshan Intl|Hangzhou|CN|30.2295|120.4344|48
KMG|Kunming Changshui Intl|Kunming|CN|25.1019|102.9292|47
XIY|Xi'an Xianyang Intl|Xi'an|CN|34.4471|108.7516|45
NKG|Nanjing Lukou Intl|Nanjing|CN|31.742|118.862|32
CSX|Changsha Huanghua Intl|Changsha|CN|28.1892|113.2196|30
WUH|Wuhan Tianhe Intl|Wuhan|CN|30.7838|114.2081|28
XMN|Xiamen Gaoqi Intl|Xiamen|CN|24.544|118.1277|28
HKG|Hong Kong Intl|Hong Kong|HK|22.308|113.9185|53
MFM|Macau Intl|Macau|MO|22.1496|113.5925|7
TPE|Taoyuan Intl|Taipei|TW|25.0797|121.2342|44
TSA|Taipei Songshan|Taipei|TW|25.0694|121.5525|6
KHH|Kaohsiung Intl|Kaohsiung|TW|22.5771|120.35|7
ICN|Incheon Intl|Seoul|KR|37.4602|126.4407|71
CJU|Jeju Intl|Jeju|KR|33.5113|126.493|30
GMP|Gimpo Intl|Seoul|KR|37.5583|126.7906|24
PUS|Gimhae Intl|Busan|KR|35.1795|128.9382|17
HND|Tokyo Haneda|Tokyo|JP|35.5494|139.7798|85
NRT|Tokyo Narita|Tokyo|JP|35.772|140.3929|39
KIX|Kansai Intl|Osaka|JP|34.432|135.2304|30
FUK|Fukuoka|Fukuoka|JP|33.5859|130.451|24
CTS|New Chitose|Sapporo|JP|42.7752|141.6923|23
OKA|Naha|Okinawa|JP|26.1958|127.6459|21
ITM|Osaka Itami|Osaka|JP|34.7855|135.4382|15
NGO|Chubu Centrair Intl|Nagoya|JP|34.8584|136.8124|11
UBN|Chinggis Khaan Intl|Ulaanbaatar|MN|47.6467|106.8197|2
FNJ|Pyongyang Sunan Intl|Pyongyang|KP|39.2241|125.67|0.1
SIN|Singapore Changi|Singapore|SG|1.3644|103.9915|67
BKK|Suvarnabhumi|Bangkok|TH|13.69|100.7501|63
DMK|Don Mueang Intl|Bangkok|TH|13.9126|100.6067|31
HKT|Phuket Intl|Phuket|TH|8.1132|98.3169|18
CNX|Chiang Mai Intl|Chiang Mai|TH|18.7668|98.9626|9
KUL|Kuala Lumpur Intl|Kuala Lumpur|MY|2.7456|101.7072|57
BKI|Kota Kinabalu Intl|Kota Kinabalu|MY|5.9372|116.051|9
PEN|Penang Intl|Penang|MY|5.2971|100.277|8
CGK|Soekarno–Hatta Intl|Jakarta|ID|-6.1256|106.6559|62
DPS|Ngurah Rai Intl|Bali|ID|-8.7482|115.1672|23
SUB|Juanda Intl|Surabaya|ID|-7.3798|112.7869|15
MNL|Ninoy Aquino Intl|Manila|PH|14.5086|121.0198|50
CEB|Mactan–Cebu Intl|Cebu|PH|10.3075|123.979|11
SGN|Tan Son Nhat Intl|Ho Chi Minh City|VN|10.8188|106.6519|41
HAN|Noi Bai Intl|Hanoi|VN|21.2212|105.8072|29
DAD|Da Nang Intl|Da Nang|VN|16.0439|108.1992|13
PNH|Phnom Penh Intl|Phnom Penh|KH|11.5466|104.8441|3
RGN|Yangon Intl|Yangon|MM|16.9073|96.1332|6
MDL|Mandalay Intl|Mandalay|MM|21.7022|95.9779|1
SYD|Sydney Kingsford Smith|Sydney|AU|-33.9399|151.1753|41
MEL|Melbourne Tullamarine|Melbourne|AU|-37.669|144.841|36
BNE|Brisbane|Brisbane|AU|-27.3842|153.1175|23
PER|Perth|Perth|AU|-31.9385|115.9672|16
ADL|Adelaide|Adelaide|AU|-34.945|138.5306|8
OOL|Gold Coast|Gold Coast|AU|-28.1644|153.5047|6
CNS|Cairns|Cairns|AU|-16.8858|145.7553|5
CBR|Canberra|Canberra|AU|-35.3069|149.195|3
AKL|Auckland|Auckland|NZ|-37.0082|174.785|19
CHC|Christchurch|Christchurch|NZ|-43.4894|172.532|6
WLG|Wellington|Wellington|NZ|-41.3272|174.8053|5
NAN|Nadi Intl|Nadi|FJ|-17.7554|177.4434|2
PPT|Faa'a Intl|Papeete|PF|-17.5537|-149.6071|2
GUM|Antonio B. Won Pat Intl|Guam|GU|13.4834|144.796|3
ALA|Almaty Intl|Almaty|KZ|43.3521|77.0405|11
NQZ|Nursultan Nazarbayev Intl|Astana|KZ|51.0222|71.4669|6
TAS|Islam Karimov Tashkent Intl|Tashkent|UZ|41.2579|69.2812|8
GYD|Heydar Aliyev Intl|Baku|AZ|40.4675|50.0467|6
TBS|Tbilisi Intl|Tbilisi|GE|41.6692|44.9547|6
EVN|Zvartnots Intl|Yerevan|AM|40.1473|44.3959|6`;

const AIRPORTS = RAW.split('\n').map(l => { const [iata,name,city,cc,lat,lon,pax] = l.split('|'); return {iata,name,city,cc,lat:+lat,lon:+lon,pax:+pax,known:true}; });
const BY = new Map(AIRPORTS.map(a => [a.iata, a]));
let EXTRA = [], extraState = 0;
const regionNames = (() => { try { return new Intl.DisplayNames(['en'], {type:'region'}); } catch(e) { return null; } })();
const NAME_OVERRIDE = {IL:'Occupied Palestine'};
const country = cc => { if (NAME_OVERRIDE[cc]) return NAME_OVERRIDE[cc]; try { return (regionNames && regionNames.of(cc)) || cc; } catch(e) { return cc; } };
const SCHENGEN = new Set('AT BE BG HR CZ DK EE FI FR DE GR HU IS IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE CH'.split(' '));

