/* DANE GRY: tu zmieniasz silniki, części, ceny i usterki.
   Moc i moment silników odpowiadają seryjnym jednostkom małych francuskich hatchbacków z lat 1990-2005.
   Ceny we frankach i przyrosty mocy to balans gry. */
'use strict';
/* id, kod, nazwa, opis, KM, Nm, dodatkowe kg, cena, grupa, kolor pokrywy, najwyższe obroty */
const ENGINES=[
['c1e','C1E','1.1 8V','1108 cm³, gaźnik',48,79,0,2500,0,'#5b5470',5800],
['tu9a','TU9','1.0 8V','954 cm³',45,74,-8,2200,0,'#8f8ba3',6200],
['tu9','TU9','1.0 8V','954 cm³, mocniejsza wersja',50,74,-8,2600,0,'#8f8ba3',6200],
['tu1a','TU1','1.1 8V','1124 cm³',54,88,-6,3200,0,'#8f8ba3',6200],
['tu1','TU1','1.1 8V','1124 cm³, mocniejsza wersja',60,94,-6,3900,0,'#8f8ba3',6400],
['c3g','C3G','1.2 8V','1239 cm³, rozrząd na łańcuchu',55,90,6,3000,0,'#5b5470',5600],
['e7f','E7F','1.2 8V','1171 cm³',58,84,8,3400,0,'#5b5470',6200],
['d7f58','D7F','1.2 8V','1149 cm³, pierwsza wersja',58,93,0,3600,0,'#5b5470',6000],
['e8','D7F','1.2 8V','1149 cm³, seryjny',60,93,0,0,0,'#5b5470',6000],
['e7j75','E7J','1.4 8V','1390 cm³',75,114,14,8500,0,'#5b5470',6200],
['e7j','E7J','1.4 8V','1390 cm³, mocniejsza wersja',80,107,14,9500,0,'#5b5470',6400],
['tu3','TU3','1.4 8V','1360 cm³',75,111,4,8200,0,'#8f8ba3',6400],
['f2n','F2N','1.7 8V','1721 cm³',92,135,55,13500,0,'#5b5470',6200],
['f3p','F3P','1.8 8V','1794 cm³, jednopunktowy wtrysk',95,142,58,14500,0,'#5b5470',6000],
['k7m','K7M','1.6 8V','1598 cm³',90,131,30,13000,0,'#ff7a1a',6000],
['tu5a','TU5','1.6 8V','1587 cm³',90,135,12,13500,0,'#16a7a4',6200],
['e16','D4F','1.2 16V','1149 cm³, wchodzi bez przeróbek',75,105,8,9000,1,'#ec3b3b',6800],
['k4j','K4J','1.4 16V','1390 cm³',98,127,32,17000,1,'#ec3b3b',6800],
['tu5','TU5','1.6 8V Sport','1587 cm³',98,135,12,17500,1,'#16a7a4',6600],
['e1616','K4M','1.6 16V','1598 cm³',107,148,40,22000,1,'#2b3fd0',6800],
['f3prsi','F3P','1.8 8V Sport','1794 cm³, wtrysk wielopunktowy',109,150,58,23000,1,'#ffc93c',6400],
['tu5j4','TU5J4','1.6 16V Sport','1587 cm³, lekki i wysokoobrotowy',118,145,22,29000,1,'#ec3b3b',7400],
['f7p','F7P','1.8 16V','1764 cm³, legenda lat 90.',137,161,70,38000,1,'#ffc93c',7300],
['f7r','F7R','2.0 16V','1998 cm³, złota era rajdów',150,175,75,46000,1,'#c9973a',7000],
['f4r172','F4R','2.0 16V','1998 cm³, zmienne fazy',169,200,78,58000,1,'#ec3b3b',7300],
['f4r182','F4R','2.0 16V','1998 cm³, wydech 4-2-1 z fabryki',182,200,78,66000,1,'#ec3b3b',7400],
['l7x226','L7X','3.0 V6 24V','2946 cm³, centralnie, napęd na tył',226,300,210,115000,1,'#2a2438',6800],
['l7x255','L7X','3.0 V6 24V','2946 cm³, centralnie, napęd na tył',255,300,205,140000,1,'#2a2438',7500],
['tud5','TUD5','1.5 D','1527 cm³, wolnossący',57,95,38,4200,2,'#4b4360',5000],
['f8q','F8Q','1.9 D','1870 cm³, nie do zajechania',64,118,65,5200,2,'#4b4360',4800],
['k9k65','K9K','1.5 dCi','1461 cm³, common rail',65,160,45,11000,2,'#4b4360',4600],
['f9q','F9Q','1.9 dTi','1870 cm³, turbo',80,160,75,13000,2,'#4b4360',4600],
['k9k82','K9K','1.5 dCi','1461 cm³, common rail',82,185,45,16000,2,'#4b4360',4600],
['k9k101','K9K','1.5 dCi','1461 cm³, turbo o zmiennej geometrii',101,200,48,22000,2,'#4b4360',4700],
['elec','20 kW','Elektryczny','Akumulatory zamiast baku, cisza na trasie',27,127,130,9000,2,'#a5dcf5',5500]];
const EG=Object.fromEntries(ENGINES.map(e=>[e[0],{id:e[0],code:e[1],n:e[2],d:e[3],p:e[4],nm:e[5],kg:e[6],price:e[7],grp:e[8],c:e[9],max:e[10]}]));
const isV6=b=>b.eng[0]==='l',isD=b=>EG[b.eng].grp===2;

/* Slot: id, nazwa, opcje [id, nazwa, opis, cena, efekty]. Efekty: p KM, pp % mocy, n Nm, m kg, h mm, g asfalt, t teren, br hamulce, ac przyspieszenie % */
const CATS=[
{id:'state',n:'Stan auta',cam:[.75,.24,4.6,0,.65]},
{id:'engine',n:'Silnik',cam:[.62,.5,3.3,1,.75],hood:1,slots:[
  {id:'eng',n:'Swap silnika',o:ENGINES.map(e=>[e[0],e[2]+' · '+e[1],e[3],e[7],{}])}]},
{id:'power',n:'Osprzęt',cam:[.62,.5,3.0,1,.75],hood:1,slots:[
  {id:'intake',n:'Dolot',o:[['s','Seryjna puszka','Cicho i sucho',0],['panel','Wkładka bawełniana','Pasuje do seryjnej puszki',350,{pp:1.5}],['cone','Stożek z osłoną termiczną','Dużo syczenia',900,{pp:2.5}],['itb','Cztery przepustnice','Każdy cylinder oddycha sam',9800,{pp:10,n:6}]]},
  {id:'cam',n:'Wałki rozrządu',o:[['s','Seryjne','Równy bieg jałowy',0],['sport','Sportowe 268°','Moc w górze obrotów',3200,{pp:9}],['race','Wyczynowe 285°','Faluje na luzie, wyje w górze',5600,{pp:14,n:-4}]]},
  {id:'head',n:'Głowica',o:[['s','Seryjna','',0],['port','Porting i planowanie','Lepszy przepływ i wyższe sprężanie',4200,{pp:6,n:5}]]},
  {id:'ecu',n:'Sterownik',o:[['s','Seryjna mapa','',0],['map','Mapa pod modyfikacje','',2400,{pp:5,n:6}],['free','Komputer programowalny','Pełna regulacja zapłonu i wtrysku',6200,{pp:8,n:9}]]},
  {id:'boost',n:'Doładowanie',o:[['s','Bez doładowania','',0],['t1','Małe turbo 0,4 bara','Z chłodnicą powietrza',14500,{pp:32,n:38,m:18}],['t2','Duże turbo 0,8 bara','Kute tłoki w zestawie',26000,{pp:62,n:75,m:26}]]},
  {id:'rad',n:'Chłodzenie',o:[['s','Seryjna chłodnica','',0],['alu','Chłodnica aluminiowa','Silnik zużywa się wolniej',1300,{m:-2}]]}]},
{id:'drive',n:'Napęd',cam:[.5,.12,3.4,.7,.4],lift:.4,slots:[
  {id:'box',n:'Skrzynia',o:[['s','Seryjna pięciobiegowa','',0],['short','Krótkie przełożenia','Lepszy start, niższa prędkość maksymalna',5200,{ac:9}],['dog','Kłowa sześciobiegowa','Biegi wchodzą bez sprzęgła',14800,{ac:16}]]},
  {id:'lsd',n:'Mechanizm różnicowy',o:[['s','Otwarty','Mieli wewnętrznym kołem',0],['plate','Szpera płytkowa','Wyciąga auto z zakrętu',7600,{g:1,t:1,ac:4}]]},
  {id:'fly',n:'Sprzęgło i koło zamachowe',o:[['s','Seryjne','',0],['light','Lekkie koło, wzmocniony docisk','Obroty rosną chętniej',2800,{ac:4,m:-4}]]}]},
{id:'exhaust',n:'Wydech',cam:[3.95,.12,3.2,-.9,.4],lift:.45,slots:[
  {id:'mani',n:'Kolektor',o:[['s','Żeliwny','Seryjny',0],['m421','Stalowy 4-2-1','Lepszy dół i środek',2900,{pp:4,n:4}],['m41','Stalowy 4-1','Wszystko na górę obrotów',3300,{pp:6}]]},
  {id:'kat',n:'Katalizator',o:[['s','Seryjny','',0],['sport','Sportowy 200 cpsi','Dalej czysto, trochę luźniej',1900,{pp:2}]]},
  {id:'muff',n:'Tłumik końcowy',o:[['s','Seryjny','Jedna wąska rurka',0],['twin','Sportowy 2×76 mm','Dwie okrągłe końcówki',1900,{pp:2}],['big','Puszka 100 mm','Słychać cię w sąsiedniej gminie',2100,{pp:2}],['side','Boczny rajdowy','Wylot przed tylnym kołem',2300,{pp:3,m:-6}]]}]},
{id:'susp',n:'Zawieszenie',cam:[.5,.08,3.9,0,.45],lift:.35,slots:[
  {id:'ride',n:'Sprężyny i amortyzatory',o:[['s','Seryjne','Prześwit 120 mm',0],['low','Sprężyny −50 mm','Oś przednia i tylna',1500,{h:-50,g:1}],['coil','Gwint −70 mm','Regulacja od −50 do −70 mm',3400,{h:-70,g:2}],['raid','Gwint rajdowy +50 mm','Dłuższy skok na szutry',4800,{h:50,t:1}]]},
  {id:'arb',n:'Stabilizatory',o:[['s','Seryjne','',0],['thick','Grubsze, przód i tył','Mniej przechyłów',1700,{g:.7}]]},
  {id:'tors',n:'Drążki skrętne z tyłu',o:[['s','Seryjne','',0],['hard','Sztywniejsze drążki','Tył zaczyna pomagać w skręcie',2100,{g:.7}]]},
  {id:'spacer',n:'Dystanse',o:[['s','Bez dystansów','Seryjny rozstaw',0],['d20','Dystanse 20 mm','Szerszy rozstaw kół',600,{g:.4}]]},
  {id:'brace',n:'Rozpórka kielichów',o:[['s','Brak','',0],['on','Rozpórka przednia','Sztywniejszy przód',750,{g:.4}]]}]},
{id:'brake',n:'Hamulce',cam:[.42,.1,2.4,1,.35],lift:.35,slots:[
  {id:'brk',n:'Przednia oś',o:[['s','Seryjne pełne tarcze','Wystarczą do piekarni',0],['vent','Wentylowane 247 mm','Z usportowionej wersji',1900,{br:1.5}],['drill','Nawiercane i sportowe klocki','Krótsza droga hamowania',2600,{br:2.2}],['big','Cztery tłoczki i 280 mm','Wymagają felg od 15 cali',7200,{br:4}]]},
  {id:'brkr',n:'Tylna oś',o:[['s','Bębny','Seryjne',0],['disc','Tarcze z tyłu','Przeszczep z mocniejszej wersji',3100,{br:1.2}]]},
  {id:'hb',n:'Hamulec ręczny',o:[['s','Zwykły','',0],['hydro','Hydrauliczny','Tył ustawia się od ręki',1800,{g:.2}]]}]},
{id:'wheel',n:'Koła',cam:[.5,.12,3.4,.3,.45],slots:[
  {id:'whl',n:'Felgi i opony',o:[['s13','Stalowe 13″ z kołpakiem','155/70 R13',0],['a14','Pięcioramienne 14″','165/65 R14',2600,{g:1}],['t14','Turbiny 14″','165/65 R14, prosto z lat 90.',2800,{g:1}],['a15','Wieloramienne 15″','195/45 R15',4400,{g:2}],['r15','Trójramienne 15″','195/45 R15',4700,{g:2}],['m16','Siedmioramienne 16″','205/40 R16',6400,{g:2.5,t:-1}],['sl15','Sześcioramienne 15″ i półslicki','Klej na asfalt, dramat na trawie',8200,{g:3.5,t:-2}],['at14','Stalowe 14″ terenowe','Opony AT z grubym klockiem',3300,{g:-1,t:3}]]},
  {id:'rim',n:'Kolor felg',sw:['#e4e4ee','#ffffff','#2a2438','#ffc93c','#ec3b3b','#c9973a','#2b3fd0']}]},
{id:'body',n:'Nadwozie',cam:[.75,.22,4.3,0,.65],slots:[
  {id:'bump',n:'Zderzaki',o:[['s','Czarne z tworzywa','Seryjne',0],['paint','Seryjne pod kolor','',900],['sport','Sportowe z dokładką','Niżej i pod kolor',2200,{g:.2}],['steel','Rurowe rajdowe','Lepszy kąt natarcia',2700,{t:1,m:14}]]},
  {id:'skirt',n:'Progi',o:[['s','Gładkie','',0],['on','Nakładki progowe','Optycznie bliżej asfaltu',1200]]},
  {id:'flare',n:'Nadkola',o:[['s','Seryjne','',0],['on','Czarne poszerzenia','Na szersze koła i kamienie',1600],['kit','Szeroki zestaw rajdowy','Pod kolor, jak w autach fabrycznych',5400,{g:.5}]]},
  {id:'hoodp',n:'Maska',o:[['s','Seryjna','',0],['scoop','Wlot powietrza','',1100],['carbon','Lekka, czarna','Karbonowa, minus 8 kg',4200,{m:-8}]]},
  {id:'wing',n:'Tył dachu',o:[['s','Bez spojlera','',0],['lip','Spojler dachowy','Mały i zgrabny',900],['big','Duże skrzydło','Więcej docisku, mniej powagi',2100,{g:.5,m:5}]]},
  {id:'fogl',n:'Halogeny w zderzaku',o:[['s','Brak','',0],['on','Okrągłe halogeny','',600]]}]},
{id:'light',n:'Światła',cam:[.95,.18,3.6,.5,.65],slots:[
  {id:'lamp',n:'Reflektory',o:[['s','Seryjne','',0],['yel','Żółte żarówki','Klimat dawnych dróg krajowych',250],['black','Czarne wkłady','Soczewki i ciemne tło',1500]]},
  {id:'tail',n:'Lampy tylne',o:[['s','Seryjne czerwone','',0],['clear','Przezroczyste','Obowiązkowe w roku 2001',900],['smoke','Przydymione','',900]]},
  {id:'glow',n:'Podświetlenie podwozia',sw:['none','#2bd0ff','#ff4fb0','#7cff5a','#ffc93c']}]},
{id:'inside',n:'Wnętrze',cam:[.35,.32,3.2,.1,1],slots:[
  {id:'seat',n:'Fotele',o:[['s','Seryjne, w kolorowe wzorki','',0],['bucket','Kubełki i pasy szelkowe','',3400,{m:-14,g:.3}]]},
  {id:'strip',n:'Odchudzanie',o:[['s','Pełne wnętrze','',0],['half','Bez tylnej kanapy','',300,{m:-28}],['full','Goła blacha','Bez wygłuszeń i boczków',800,{m:-62}]]},
  {id:'cage',n:'Klatka bezpieczeństwa',o:[['s','Brak','',0],['on','Sześciopunktowa','Sztywniejsze nadwozie, mniejsze uszkodzenia',5200,{m:26,g:.6}]]}]},
{id:'paint',n:'Lakier',cam:[.8,.3,4.4,0,.7],slots:[
  {id:'col',n:'Kolor nadwozia',sw:['#16a7a4','#ec3b3b','#2b3fd0','#ff8fb8','#f4f2fb','#7a4fd0','#ff7a1a','#2a2438','#e8d6a0','#9fd4f2']},
  {id:'roof',n:'Dach',sw:['body','#f4f2fb','#2a2438','#ec3b3b','#ffc93c']},
  {id:'dec',n:'Naklejki',o:[['s','Bez naklejek','',0],['stripe','Pasy przez maskę i dach','',300],['num','Pole na numer startowy','',200]]},
  {id:'tint',n:'Szyby',o:[['s','Jasne','',0],['dark','Przyciemniane','',400]]}]},
{id:'raid',n:'Rajd',cam:[.7,.26,4.8,0,.85],slots:[
  {id:'skid',n:'Osłona pod silnik',o:[['s','Brak','',0],['on','Płyta aluminiowa','Chroni miskę olejową',1400,{t:1,m:9}]]},
  {id:'rack',n:'Bagażnik dachowy',o:[['s','Pusty dach','',0],['rack','Bagażnik i zapas','Koło i kanister 20 l',1900,{m:32}],['full','Bagażnik z trapami','Zapas, kanister i płyty na piach',2600,{m:44,t:1}]]},
  {id:'aux',n:'Światła dalekosiężne',o:[['s','Brak','',0],['two','Dwa halogeny','Na zderzaku',700],['four','Cztery halogeny','Na zderzaku i dachu',1500]]},
  {id:'snork',n:'Wlot powietrza',o:[['s','Seryjny','',0],['on','Snorkel','Głębsze kałuże i mniej kurzu',1100,{t:.5}]]},
  {id:'flap',n:'Chlapacze',o:[['s','Brak','',0],['on','Czerwone chlapacze','Za każdym kołem',300]]}]}];
const SLOT={},BASE={};CATS.forEach(c=>(c.slots||[]).forEach(s=>{SLOT[s.id]=s;BASE[s.id]=s.sw?s.sw[0]:s.id==='eng'?'e8':s.o[0][0]}));

/* Zużycie: id, nazwa, objaw, cena nowej części, stan na start, grupa */
const SERVICE=[
['belt','Rozrząd i pompa wody','Pasek popękany na zębach',900,34,'Silnik'],
['plugs','Świece i przewody','Przerywa na zimno',260,41,'Silnik'],
['oil','Olej i filtry','Czarny jak kawa',220,22,'Silnik'],
['gask','Uszczelka głowicy','Lekko się poci',1400,58,'Silnik'],
['cool','Chłodnica i przewody','Ślady płynu na belce',650,47,'Silnik'],
['clutch','Sprzęgło','Bierze przy samej górze',1100,44,'Napęd'],
['gear','Synchronizatory skrzyni','Dwójka zgrzyta',1600,55,'Napęd'],
['cvj','Przeguby','Strzelają na pełnym skręcie',600,49,'Napęd'],
['damp','Amortyzatory','Buja jak łódka',1200,38,'Podwozie'],
['bush','Tuleje i sworznie','Stuka na dziurach',480,33,'Podwozie'],
['beam','Łożyska tylnej belki','Koła z tyłu stoją krzywo',1300,42,'Podwozie'],
['pads','Klocki hamulcowe','Zostały trzy milimetry',300,30,'Hamulce'],
['discs','Tarcze','Wyraźny rant',700,45,'Hamulce'],
['tyre','Opony','Bieżnik na granicy',1100,39,'Koła'],
['exh','Wieszaki i łączniki wydechu','Dzwoni przy gaszeniu',340,36,'Wydech'],
['rust','Progi i blacharka','Ruda wychodzi spod listew',2200,35,'Nadwozie'],
['lack','Lakier i wgniotki','Parking pod marketem robi swoje',900,48,'Nadwozie']];

const KITS={stock:{},
 street:{eng:'tu5j4',intake:'cone',cam:'sport',ecu:'map',mani:'m421',muff:'twin',ride:'coil',spacer:'d20',brace:'on',brk:'big',whl:'r15',rim:'#ffffff',bump:'sport',skirt:'on',wing:'lip',hoodp:'scoop',fogl:'on',lamp:'black',tail:'clear',glow:'#2bd0ff',col:'#ec3b3b',roof:'#f4f2fb',dec:'stripe',tint:'dark'},
 raid:{eng:'e1616',intake:'panel',ecu:'map',muff:'side',ride:'raid',spacer:'d20',brk:'drill',whl:'at14',rim:'#ffc93c',bump:'steel',flare:'on',lamp:'yel',col:'#f4f2fb',roof:'#ec3b3b',dec:'num',skid:'on',rack:'full',aux:'four',snork:'on',flap:'on'}};
const RIVALS=[
 {n:'Gaston',b:{...BASE,col:'#ffc93c',whl:'t14',bump:'paint',dec:'num',roof:'#2a2438'}},
 {n:'Mireille',b:{...BASE,col:'#ff8fb8',whl:'a15',ride:'low',bump:'sport',wing:'lip',roof:'#f4f2fb'}},
 {n:'Thierry',b:{...BASE,col:'#2b3fd0',whl:'at14',ride:'raid',bump:'steel',aux:'two',dec:'stripe'}}];
/* odzywki mechanika: francuski, polski */
const LINES=[['C’est parti !','No to jedziemy!'],['Ça marche !','Się robi!'],['Pas de souci !','Jasna sprawa!'],['Tout de suite, chef !','Już, szefie!'],['Bien sûr, patron !','Oczywiście, szefie!'],['C’est comme si c’était fait !','Jakby już było zrobione!'],['Aucun problème !','Żaden problem!'],['Fastoche !','Łatwizna!'],['Laissez-moi faire !','Zostaw to mnie!'],['Je m’en occupe !','Biorę to na siebie!'],['Allez, hop !','No i siup!'],['Comptez sur moi !','Można na mnie liczyć!']];
const DONE=[['Et voilà !','I gotowe!'],['Impeccable !','Bez zarzutu!'],['Nickel !','Cacy!'],['Du beau travail !','Kawał dobrej roboty!'],['Comme neuf !','Jak nowe!'],['Elle est belle, hein ?','Ładna, co?']];

/* Osiągi z części (b) i stanu technicznego (w) */
function calc(b,w){
  const e=EG[b.eng],el=b.eng==='elec';let p=e.p,n=e.nm,m=865+e.kg,g=3.5,t=2,br=3.5,h=120,ac=0,pp=0;
  for(const id in SLOT){const s=SLOT[id];if(!s.o)continue;const o=s.o.find(x=>x[0]===b[id]),f=o&&o[4];if(!f)continue;
    if(el&&['intake','cam','head','ecu','boost','mani','kat','muff'].includes(id))continue;
    pp+=f.pp||0;p+=f.p||0;n+=f.n||0;m+=f.m||0;h+=f.h||0;g+=f.g||0;t+=f.t||0;br+=f.br||0;ac+=f.ac||0}
  p*=1+pp/100;h+={s13:0,a14:5,t14:5,a15:2,r15:2,m16:5,sl15:2,at14:25}[b.whl];t+=(h-120)/25;
  let sm=1;
  if(w){const q=i=>w[i]/100,a=(...x)=>x.reduce((s,i)=>s+q(i),0)/x.length;
    p*=.72+.28*a('belt','plugs','oil','gask','cool','exh');ac-=12*(1-a('clutch','gear','cvj'));
    g-=2.6*(1-q('tyre'))+1.6*(1-a('damp','bush','beam'));t-=1.6*(1-q('tyre'))+1.2*(1-q('damp'));br-=2.6*(1-a('pads','discs'));sm=a('oil','gask')}
  p=Math.round(p);
  const c=v=>clamp(v,.5,10);
  return{p,n:Math.round(n),m:Math.round(m),h,g:c(g),t:c(t),br:c(br),ac,smoke:sm<.4,rwd:isV6(b),a:Math.max(3.8,.97*m/p*(1-ac/100)),max:e.max,box:b.box};
}
