/* ===================== マチモン 本体 ===================== */
(function(){
"use strict";
/* ---------- 定数 ---------- */
const EGG={starter:{n:"はじまりのたまご",need:100,pal:{a:"#ffffff",b:"#e2572b"}},bronze:{n:"銅のたまご",need:500,pal:{a:"#f3e6cf",b:"#b5773a"}},
  silver:{n:"銀のたまご",need:1000,pal:{a:"#eef2f6",b:"#6f7c8c"}},gold:{n:"金のたまご",need:2000,pal:{a:"#fff6cf",b:"#e0a820"}},
  boss:{n:"ボスのたまご",need:3000,pal:{a:"#3a3350",b:"#f2c230"}}};
const CHEST={bronze:{n:"銅の宝箱",pal:{a:"#b5773a",b:"#7a4a22",c:"#e8c07a"}},silver:{n:"銀の宝箱",pal:{a:"#b9c3cf",b:"#6f7c8c",c:"#ffffff"}},gold:{n:"金の宝箱",pal:{a:"#f2c230",b:"#a8741a",c:"#fff3b0"}}};
const ITEMS={potion:{n:"回復薬",price:15,d:"1匹のHPを全回復"},eraser:{n:"ミスけしゴム",price:25,d:"このバトルの間、スロットのミスを消す"},
  net:{n:"捕獲ネット",price:10,d:"弱らせた野生モンスターを捕まえる"},supernet:{n:"スーパーネット",price:30,d:"捕獲ネットの2倍捕まえやすい"},
  star:{n:"ほしのかけら",price:0,d:"ボスを倒すと手に入る。一部のモンスターを進化させる"}};
const STATUS={burn:{n:"やけど",c:"#e2572b"},para:{n:"まひ",c:"#c99a06"},poison:{n:"どく",c:"#8e4fb5"},sleep:{n:"ねむり",c:"#5d6878"}};
const STEP_PER_PT=10, RANGE_M=50, SPOT_RANGE_M=80, MAX_DAILY=30000, PARTY_MAX=3, REEL_N=10;
const CELL_LAT=0.001, CELL_LNG=0.00125;

/* ---------- 小道具 ---------- */
function hashStr(s){let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19;}return h>>>0;}
function rngFrom(seed){let a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function pickW(r,list){const tot=list.reduce((s,x)=>s+x[1],0);let v=r*tot;for(const [k,w] of list){if((v-=w)<0)return k;}return list[list.length-1][0];}
function distM(a,b){const R=6371000,toR=Math.PI/180;const dLat=(b[0]-a[0])*toR,dLng=(b[1]-a[1])*toR;const x=Math.sin(dLat/2)**2+Math.cos(a[0]*toR)*Math.cos(b[0]*toR)*Math.sin(dLng/2)**2;return 2*R*Math.asin(Math.sqrt(x));}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const isNight=()=>{const h=new Date().getHours();return h>=18||h<5;};
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function inPoly(pt,poly){let ins=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const [yi,xi]=poly[i],[yj,xj]=poly[j];if(((yi>pt[0])!==(yj>pt[0]))&&(pt[1]<(xj-xi)*(pt[0]-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
function segDist(p,a,b){const kx=111320*Math.cos(p[0]*Math.PI/180),ky=110540;const ax=(a[1]-p[1])*kx,ay=(a[0]-p[0])*ky,bx=(b[1]-p[1])*kx,by=(b[0]-p[0])*ky;
  const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?-(ax*dx+ay*dy)/l:0;t=clamp(t,0,1);const x=ax+t*dx,y=ay+t*dy;return Math.sqrt(x*x+y*y);}
function lineDist(p,line){let m=1e9;for(let i=1;i<line.length;i++)m=Math.min(m,segDist(p,line[i-1],line[i]));return m;}

/* ---------- モンスター計算 ---------- */
function stats(m){const b=SP[m.sp].base,L=m.lv,iv=m.iv,boss=m.boss?1.1:1;
  return {h:Math.floor(((b.h*2+iv.h)*L/100+L+10)*(m.boss?2:1)),a:Math.floor(((b.a*2+iv.a)*L/100+5)*boss),d:Math.floor(((b.d*2+iv.d)*L/100+5)*boss),s:Math.floor((b.s*2+iv.s)*L/100+5)};}
const expNeed=L=>Math.floor(L*L*2.2)+10;
function learnset(sp){const S=SP[sp];return [...POOL[S.type],...S.extra].sort((a,b)=>a[0]-b[0]);}
function movesAt(sp,lv){const ids=[];learnset(sp).forEach(([l,id])=>{if(l<=lv&&!ids.includes(id))ids.push(id);});return ids.slice(-4).map(id=>({id}));}
function newMon(sp,lv,r){r=r||Math.random;const m={id:"m"+(state.nextId++),sp,lv,exp:0,iv:{h:Math.floor(r()*16),a:Math.floor(r()*16),d:Math.floor(r()*16),s:Math.floor(r()*16)},hp:null,moves:movesAt(sp,lv),st:null};fixHp(m);return m;}
function fixHp(m){const mx=stats(m).h;if(m.hp==null||m.hp>mx)m.hp=mx;return mx;}
function canEvolve(m){for(const e of SP[m.sp].evo){if(e.item){if(state.items[e.item]>0)return e;continue;}
  if(m.lv>=e.lv&&(!e.time||(e.time==="night")===isNight()))return e;}return null;}
function evoHint(m){return SP[m.sp].evo.map(e=>e.item?SP[e.to].name+"（ほしのかけら）":SP[e.to].name+"（Lv"+e.lv+(e.time?(e.time==="day"?"・昼":"・夜"):"")+"）").join(" / ");}

/* ---------- スロット（ルーレット） ----------
   10マスの輪。弱い技は2マス、強い技（威力80以上）と変化技は1マス。
   残りは「ミス」。ミスの数はレベルが上がるほど減る（ボスは1つ）。 */
function missCount(m){return m.boss?1:clamp(4-Math.floor(m.lv/10),1,4);}
function buildReel(m,noMiss){
  const ws=m.moves.map(x=>{const mv=MOVES[x.id];return{id:x.id,pow:mv.pow,n:mv.pow&&mv.pow<80?2:1};});
  let misses=noMiss?0:missCount(m),total=ws.reduce((s,w)=>s+w.n,0);
  while(total+misses>REEL_N){const w=ws.filter(w=>w.n>1).sort((a,b)=>b.n-a.n)[0];if(w){w.n--;total--;}else if(misses>(noMiss?0:1))misses--;else break;}
  const weakest=ws.filter(w=>w.pow).sort((a,b)=>a.pow-b.pow)[0]||ws[0];
  while(total+misses<REEL_N){weakest.n++;total++;}
  const slots=new Array(REEL_N).fill(null);
  for(let i=0;i<misses;i++)slots[Math.floor((i+.5)*REEL_N/misses)]={miss:true};
  const r=rngFrom(hashStr(m.sp+"|"+m.moves.map(x=>x.id).join(","))),rem=ws.map(w=>({id:w.id,n:w.n})),bag=[];
  let k=Math.floor(r()*rem.length);while(rem.some(w=>w.n>0)){const w=rem[k%rem.length];if(w.n>0){bag.push({id:w.id});w.n--;}k++;}
  let bi=0;for(let i=0;i<REEL_N;i++)if(!slots[i])slots[i]=bag[bi++]||{miss:true};
  return slots;}
function reelSummary(m){const c={};buildReel(m).forEach(s=>{const n=s.miss?"ミス":MOVES[s.id].n;c[n]=(c[n]||0)+1;});return Object.entries(c).map(([n,v])=>n+"×"+v).join("・");}

/* ---------- セーブ ---------- */
const SAVE_KEY="machimon-save-v2";
function freshState(){return {v:2,steps:0,today:0,day:"",pt:40,stepRem:0,pexp:0,pexpRem:0,playMin:0,autoChest:false,items:{potion:3,eraser:1,net:5,supernet:0,star:0},
  mons:[],party:[],eggs:[{id:"e0",tier:"starter",prog:0}],cleared:{},dex:{},spotCd:{},nextId:1,mode:null,demoPos:null,battles:0,caught:0,chests:0,bosses:0};}
let state=null;
try{state=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");}catch(e){}
if(!state||state.v!==2){
  let old=null;try{old=JSON.parse(localStorage.getItem("machimon-save-v1")||"null");}catch(e){}
  state=freshState();
  if(old&&old.v===1){
    Object.assign(state,{steps:old.steps||0,pt:old.pt||0,battles:old.battles||0,caught:old.caught||0,chests:old.chests||0,nextId:old.nextId||1,mode:old.mode||null});
    state.items.potion=old.items?.potion??3;state.items.net=old.items?.net??5;
    state.mons=(old.mons||[]).filter(m=>SP[m.sp]).map(m=>({id:m.id,sp:m.sp,lv:m.lv,exp:m.exp||0,iv:m.iv,hp:null,moves:movesAt(m.sp,m.lv),st:null}));
    state.party=state.mons.map(m=>m.id).sort((a,b)=>(b===old.lead)-(a===old.lead)).slice(0,PARTY_MAX);
    state.eggs=(old.eggs||[]).filter(e=>EGG[e.tier]);state.dex=old.dex||{};
  }
}
// 以前の版からの引き継ぎ
if(state.pexp==null){state.pexp=Math.floor(state.steps/20)+state.battles*6+state.caught*10;state.pexpRem=0;state.playMin=0;}
if(state.items.eraser==null){state.items.eraser=(state.items.ether||0)+1;delete state.items.ether;}
let saveT=null;function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(SAVE_KEY,JSON.stringify(state));}catch(e){}},300);}
const monById=id=>state.mons.find(m=>m.id===id);
const partyMons=()=>state.party.map(monById).filter(Boolean);
const lead=()=>partyMons()[0]||null;
function addToParty(m){if(state.party.length<PARTY_MAX&&!state.party.includes(m.id))state.party.push(m.id);}

/* ---------- プレイヤーレベル ----------
   歩数・プレイ時間・バトル・捕獲・宝箱で経験値がたまる。
   出現するモンスターの強さはこのレベルだけで決まる。 */
const plv=()=>1+Math.floor(Math.sqrt(state.pexp/40));
const plvNeed=L=>40*L*L; // 次のレベルに必要な累計経験値
function addPExp(n){if(n<=0)return;const before=plv();state.pexp+=n;const after=plv();
  if(after>before){toast("プレイヤーレベルが "+after+" に上がった！ 出てくるモンスターが強くなった");refreshSpawns(true);}
  renderHud();}
setInterval(()=>{if(document.visibilityState==="visible"&&state.mode){state.playMin++;addPExp(2);save();}},60000);

/* ---------- UI 基本 ---------- */
const $=id=>document.getElementById(id);
function el(tag,attrs,...kids){const e=document.createElement(tag);if(attrs)for(const k in attrs){const v=attrs[k];if(v==null||v===false)continue;
  if(k==="class")e.className=v;else if(k==="text")e.textContent=v;else if(k.startsWith("on"))e.addEventListener(k.slice(2),v);else if(k==="style")e.style.cssText=v;else if(k==="disabled")e.disabled=!!v;else e.setAttribute(k,v);}
  for(const c of kids){if(c==null||c===false)continue;e.append(c.nodeType?c:document.createTextNode(c));}return e;}
const typeTag=t=>el("span",{class:"type",style:"background:"+TYPES[t].c,text:TYPES[t].n});
let toastT;function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),2600);}
let modalOpen=false;
function modal(title,body,buttons,art){
  return new Promise(res=>{const c=$("modalCard");c.replaceChildren();modalOpen=true;
    if(art)c.append(el("img",{class:"art",src:art,alt:""}));
    c.append(el("h3",{text:title}));
    (Array.isArray(body)?body:body?[body]:[]).forEach(p=>c.append(typeof p==="string"?el("p",{text:p}):p));
    const bs=el("div",{class:"btns"+((buttons||[]).length>2?" col":"")});
    (buttons||[["OK","ok"]]).forEach(([label,val,cls],i)=>bs.append(el("button",{class:"btn "+(cls||""),"data-k":String(i+1),onclick:()=>{$("modal").hidden=true;modalOpen=false;res(val);}},label)));
    c.append(bs);$("modal").hidden=false;bs.querySelector("button").focus();});
}
const hpColor=r=>r>.5?"var(--hp)":r>.2?"var(--hp-low)":"var(--hp-crit)";
function setBar(i,r){i.style.width=(clamp(r,0,1)*100)+"%";i.style.background=hpColor(r);}

function renderHud(){
  $("hSteps").textContent=state.steps.toLocaleString();$("hPt").textContent=state.pt.toLocaleString();
  const L=plv();$("pLv").textContent="プレイヤーLv"+L;$("pLvBar").style.width=((state.pexp-plvNeed(L-1))/(plvNeed(L)-plvNeed(L-1))*100)+"%";
  const m=lead();
  if(m){const mx=fixHp(m);$("hBuddyImg").src=monImg(m.sp);$("hBuddyImg").hidden=false;$("hBuddyName").textContent=SP[m.sp].name+" Lv"+m.lv;setBar($("hBuddyHp"),m.hp/mx);}
  else{$("hBuddyImg").hidden=true;const e=state.eggs[0];$("hBuddyName").textContent=e?"たまご あと"+Math.max(0,EGG[e.tier].need-e.prog)+"歩":"相棒なし";
    const b=$("hBuddyHp");b.style.width=(e?Math.min(1,e.prog/EGG[e.tier].need)*100:0)+"%";b.style.background="var(--accent)";}
  const b=$("eggBadge");b.hidden=!state.eggs.length;b.textContent=state.eggs.length;
  $("autoChestBtn").textContent="宝箱自動："+(state.autoChest?"ON":"OFF");$("autoChestBtn").classList.toggle("on",!!state.autoChest);
}

/* ---------- 歩数 ---------- */
const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
let hatchQueue=[];
function addSteps(n){
  if(n<=0)return;if(state.day!==today()){state.day=today();state.today=0;}
  n=Math.min(n,MAX_DAILY-state.today);if(n<=0)return;
  state.today+=n;state.steps+=n;state.stepRem+=n;state.pexpRem+=n;
  const gain=Math.floor(state.stepRem/STEP_PER_PT);if(gain){state.pt+=gain;state.stepRem-=gain*STEP_PER_PT;}
  const pg=Math.floor(state.pexpRem/20);if(pg){state.pexpRem-=pg*20;addPExp(pg);}
  state.mons.forEach(m=>{const mx=fixHp(m);m._rg=(m._rg||0)+n;const h=Math.floor(m._rg/10);if(h){m.hp=Math.min(mx,m.hp+h);m._rg-=h*10;}});
  state.eggs.forEach(e=>{e.prog+=n;if(e.prog>=EGG[e.tier].need&&!hatchQueue.includes(e.id))hatchQueue.push(e.id);});
  renderHud();save();if(hatchQueue.length)runHatch();if(sheetTab==="eggs")renderSheet();
}
let hatching=false;
async function runHatch(){
  if(hatching||B||modalOpen)return;hatching=true;
  while(hatchQueue.length){const id=hatchQueue.shift();const i=state.eggs.findIndex(e=>e.id===id);if(i<0)continue;const egg=state.eggs.splice(i,1)[0];
    const sp=egg.sp||hatchSpecies(egg.tier);const lv={gold:8,silver:6,boss:10}[egg.tier]||5;const m=newMon(sp,lv);state.mons.push(m);state.dex[sp]=2;
    const first=!state.party.length;addToParty(m);save();renderHud();
    await modal("たまごがかえった！",[SP[sp].name+"（"+TYPES[SP[sp].type].n+"タイプ）が生まれた。",first?"この子があなたの相棒です。近くのモンスターに近づいて「たたかう」（Fキー）で戦おう。":state.party.includes(m.id)?"パーティに加わりました。":"ボックスに入りました。なかま画面でパーティに組めます。"],[["やったね","ok"]],monImg(sp));}
  hatching=false;refreshSpawns(true);
}
function hatchSpecies(tier){const r=Math.random;
  if(tier==="starter")return ["hinoko","shizuku","mebuki"][Math.floor(r()*3)];
  if(tier==="bronze")return pickW(r(),[["piritto",3],["goroishi",3],["poston",2],["manho",2],["suzumen",3],["binibukuro",2],["donguri",2],["mogurin",2],["sayamaru",2],["kawauson",2],["danbon",2],["takoagen",2],["amenbon",2],["sumahon",2],["zundamaru",2],["omamorin",2],["mokugyon",1],["jizon",1],["kakikko",1],["hinoko",1],["shizuku",1],["mebuki",1]]);
  if(tier==="silver")return pickW(r(),[["hinoko",3],["shizuku",3],["mebuki",3],["jaguchin",2],["shingo",2],["kawauson",2],["jihankin",2],["gyutan",2],["sasakaman",2],["hagino",2],["kokeshin",2],["komainu",2],["shimenawa",2],["keyakids",2],["haniwan",2],["hoyaboya",2],["kamoshikan",2],["yamabiko",2]]);
  return pickW(r(),[["hinoko",2],["shizuku",2],["mebuki",2],["chouchin",2],["tanabatan",2],["jihankin",2],["mikazukin",3],["oinari",3],["mikomiko",2],["suzurin",2],["ichoun",2],["penpen",3]]);}

let motionSeen=0,gAvg=9.8,above=false,lastStepAt=0,vehicleUntil=0;
function onMotion(e){const a=e.accelerationIncludingGravity;if(!a||a.x==null)return;motionSeen=Date.now();
  const m=Math.sqrt(a.x*a.x+a.y*a.y+a.z*a.z);gAvg=gAvg*.92+m*.08;const d=m-gAvg,now=Date.now();
  if(!above&&d>1.4&&now-lastStepAt>300){above=true;lastStepAt=now;if(state.mode==="gps"&&now>vehicleUntil)addSteps(1);}else if(above&&d<.4)above=false;}

/* ---------- 地図データ（国土地理院ベクトルタイルから） ---------- */
const CAND=new Map(),candTiles=new Set();
function cellKey(lat,lng){return Math.floor(lat/CELL_LAT)+":"+Math.floor(lng/CELL_LNG);}
function addCand(ll){const k=cellKey(ll[0],ll[1]);if(!CAND.has(k))CAND.set(k,[]);CAND.get(k).push({ll,hab:null});}
// 現在地のまわりの道路に、モンスターが出る候補地点を置く
function ensureCands(p){const t=GMAP.toTile(p);
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const k=(t.tx+dx)+"_"+(t.ty+dy);if(candTiles.has(k))continue;candTiles.add(k);GMAP.roadPoints(t.tx+dx,t.ty+dy,26).forEach(addCand);}}

/* ---------- スポット（地理院の地名から自動で配置） ---------- */
const SPOTS={};
function regSpot(s,force){
  if(!force&&distM(s.ll,AREA.center)>AREA.radiusKm*1000+800)return 0;
  if(!GMAP.inArea(s.ll))return 0;
  for(const id in SPOTS){const o=SPOTS[id];if(distM(o.ll,s.ll)<(o.n===s.n?400:60))return 0;}
  SPOTS[s.id]=s;return 1;}
function buildSpots(){
  const labels=GMAP.labels().map((l,i)=>({i,n:l[0],ll:[l[1],l[2]],cat:l[3]})),used=new Set();
  // 名前で決めた特別な場所（ボス・ステージなど）
  NAMED_SPOTS.forEach((d,j)=>{const c=labels.filter(l=>d.m.test(l.n)&&(!d.cat||l.cat===d.cat)&&!used.has(l.i));if(!c.length)return;const l=c[0];used.add(l.i);if(d.skip)return;
    regSpot({id:"n"+j,n:d.n||l.n,src:l.n,k:d.k,boss:d.boss,st:d.st,ll:l.ll},true);});
  HAND_SPOTS.forEach(s=>regSpot(Object.assign({},s)));
  labels.forEach(l=>{if(used.has(l.i))return;const id="g"+l.i;let s=null;
    if(l.cat==="shrine")s={k:"shrine"};
    else if(l.cat==="temple"||l.cat==="office"||l.cat==="sta")s={k:"rest"};
    else if(l.cat==="park")s=BIG_PARK.test(l.n)?{k:"boss",boss:PARK_BOSSES[hashStr(l.n)%PARK_BOSSES.length]}:{k:"rest"};
    else if(l.cat==="hist"||l.cat==="museum"&&/歴史|城|博物館/.test(l.n))s={k:"stage",st:"history"};
    else if(l.cat==="mtn")s={k:"stage",st:"mountain"};
    else if(l.cat==="pond"||l.cat==="dam")s={k:"stage",st:"pond"};
    else if(l.cat==="zoo")s={k:"stage",st:"aquarium"};
    if(s)regSpot(Object.assign(s,{id,n:l.n,src:l.n,ll:l.ll}));});
  // 名前のない神社は「○○の神社」として置く（近くの町名から）
  const areas=labels.filter(l=>l.cat==="area");
  GMAP.syms().forEach((sy,i)=>{if(sy[0]!=="s")return;const ll=[sy[1],sy[2]];let best=null,bd=1e9;for(const a of areas){if(Math.abs(a.ll[0]-ll[0])>.01)continue;const d=distM(a.ll,ll);if(d<bd){bd=d;best=a;}}
    const town=best?best.n.replace(/（.+）$/,""):"町";regSpot({id:"s"+i,n:town+"の神社",k:"shrine",ll});});
  GMAP.setSkip(new Set(Object.values(SPOTS).flatMap(s=>[s.n,s.src])));
}
function spotIcon(s){if(s.k==="boss")return monImg(s.boss);if(s.k==="night")return monImg("chouchin");return px12(ICON_PX[s.k],ICON_PAL[s.k],6);}
function spotLabel(s){return s.k==="stage"?STAGES[s.st].n:SPOT_KIND[s.k].n;}
function makeSpotMarker(s){const img=spotIcon(s),sz=s.k==="boss"?56:s.k==="shrine"||s.k==="rest"?36:44;
  const icon=L.divIcon({className:"",html:'<div class="spot spot-'+s.k+'"><img src="'+img+'" width="'+sz+'" height="'+sz+'" alt=""><span>'+esc(s.n)+'<b>'+spotLabel(s)+'</b></span></div>',iconSize:[sz,sz],iconAnchor:[sz/2,sz-6]});
  const mk=L.marker(s.ll,{icon,keyboard:false,title:s.n,zIndexOffset:s.k==="boss"?-50:-100});mk.on("click",()=>tapSpot(s));return mk;}
// 近くのスポットだけ地図に出す（全部出すと重いので）
function updateSpotMarkers(){if(!map)return;const c=map.getCenter(),cc=[c.lat,c.lng],z=map.getZoom(),R=z>=15?2500:z>=14?5000:40000;
  $("map").classList.toggle("zfar",z<=12);
  if(z<15&&map.hasLayer(spawnLayer))map.removeLayer(spawnLayer);else if(z>=15&&!map.hasLayer(spawnLayer))map.addLayer(spawnLayer);
  for(const id in SPOTS){const s=SPOTS[id],show=distM(cc,s.ll)<R&&(z>=15||(z===14&&s.k!=="rest"&&s.k!=="shrine")||s.k==="boss");
    if(show&&!s.mk){s.mk=makeSpotMarker(s).addTo(spotLayer);}else if(!show&&s.mk){spotLayer.removeLayer(s.mk);s.mk=null;}}}

/* ---------- 地図 ---------- */
let map,meMarker,rangeCircle,pos=null,follow=true,spawnLayer,spotLayer,markers={};
function initMap(){
  map=L.map("map",{zoomControl:false,attributionControl:true,minZoom:11,maxZoom:19,keyboard:false}).setView(pos,17);
  GMAP.layer().addTo(map);
  spotLayer=L.layerGroup().addTo(map);spawnLayer=L.layerGroup().addTo(map);
  L.circle(AREA.center,{radius:AREA.radiusKm*1000,color:"#e2572b",weight:2,dashArray:"8 6",fill:false,interactive:false}).addTo(map);
  rangeCircle=L.circle(pos,{radius:RANGE_M,color:"#1c2738",weight:1.5,dashArray:"4 4",fillColor:"#e2572b",fillOpacity:.06,interactive:false}).addTo(map);
  meMarker=L.circleMarker(pos,{radius:9,color:"#ffffff",weight:3,fillColor:"#e2572b",fillOpacity:1,interactive:false}).addTo(map);
  map.on("dragstart",()=>{follow=false;});map.on("moveend zoomend",updateSpotMarkers);
  // なかま画面などの上ではホイール/タッチパッドで地図ではなく画面をスクロールする
  L.DomEvent.disableScrollPropagation($("sheet"));L.DomEvent.disableClickPropagation($("sheet"));
}
let outWarned=false;
function setPos(p){pos=p;meMarker.setLatLng(p);rangeCircle.setLatLng(p);if(follow)map.panTo(p,{animate:true,duration:.25});ensureCands(p);refreshSpawns();
  const inA=distM(p,AREA.center)<=AREA.radiusKm*1000;if(!inA&&!outWarned){outWarned=true;toast("遊べるエリア（泉中央から15km）の外です。モンスターが少なくなります");}if(inA)outWarned=false;}

let lastGps=null,watchId=null;
function startGps(){
  if(!("geolocation" in navigator)){fallbackDemo("この端末では位置情報が使えません。");return;}
  let first=false;
  watchId=navigator.geolocation.watchPosition(p=>{const c=[p.coords.latitude,p.coords.longitude],t=p.timestamp,acc=p.coords.accuracy;
    if(!first){first=true;map.setView(c,17);}
    if(lastGps){const d=distM(lastGps.c,c),dt=(t-lastGps.t)/1000,sp=p.coords.speed!=null?p.coords.speed:(dt>0?d/dt:0);
      if(sp>4.2)vehicleUntil=Date.now()+30000;
      if(Date.now()-motionSeen>5000&&acc<30&&d>3&&Date.now()>vehicleUntil)addSteps(Math.round(d/.7));}
    lastGps={c,t};setPos(c);updateModeTag();
  },err=>{if(!first)fallbackDemo(err.code===1?"位置情報が許可されませんでした。":"現在地を取得できませんでした。");},{enableHighAccuracy:true,maximumAge:2000,timeout:20000});
  window.addEventListener("devicemotion",onMotion);
}
function fallbackDemo(msg){toast(msg+" おためしモードで遊べます。");setMode("demo");}
function setMode(m){state.mode=m;save();
  if(m==="demo"){if(watchId!=null){navigator.geolocation.clearWatch(watchId);watchId=null;}$("dpad").hidden=false;$("keyHint").hidden=false;
    const p=state.demoPos||AREA.center;state.demoPos=p;map.setView(p,17);setPos(p);}
  else{$("dpad").hidden=true;$("keyHint").hidden=true;startGps();}
  updateModeTag();}
function updateModeTag(){const t=$("modeTag");t.classList.remove("warn");const tm=isNight()?"夜":"昼";
  if(state.mode==="demo")t.textContent=tm+"・おためしモード";
  else if(Date.now()<vehicleUntil){t.textContent="乗り物で移動中？ 歩数は数えていません";t.classList.add("warn");}
  else t.textContent=tm+"・GPSモード"+(Date.now()-motionSeen<5000?"・歩数センサー作動中":"");}
setInterval(updateModeTag,5000);

function demoMove(dir,fast){if(state.mode!=="demo"){toast("キー操作はおためしモードで使えます");return;}
  const p=state.demoPos||AREA.center,step=fast?36:12,dLat=step/111320,dLng=step/(111320*Math.cos(p[0]*Math.PI/180));
  const np=[p[0]+(dir==="n"?dLat:dir==="s"?-dLat:0),p[1]+(dir==="e"?dLng:dir==="w"?-dLng:0)];
  state.demoPos=np;follow=true;setPos(np);addSteps(fast?48:16);}
function warp(ll){state.demoPos=ll;follow=true;map.setView(ll,17);setPos(ll);closeSheet();}
let autoT=null;
$("autoBtn").addEventListener("click",()=>{if(autoT){clearInterval(autoT);autoT=null;$("autoBtn").textContent="自動";return;}
  let dir="n";$("autoBtn").textContent="停止";autoT=setInterval(()=>{if(B||modalOpen)return;if(Math.random()<.25)dir="nsew"[Math.floor(Math.random()*4)];demoMove(dir);},700);});
document.querySelectorAll("#dpad [data-d]").forEach(b=>b.addEventListener("click",()=>demoMove(b.dataset.d)));
$("locBtn").addEventListener("click",()=>{follow=true;if(pos)map.setView(pos,Math.max(map.getZoom(),17));});
$("fightBtn").addEventListener("click",()=>fightNearest());
function toggleAutoChest(){state.autoChest=!state.autoChest;save();renderHud();toast(state.autoChest?"円に入った宝箱を自動で開けます":"宝箱の自動オープンを止めました");if(state.autoChest)updateRange();}
$("autoChestBtn").addEventListener("click",toggleAutoChest);

/* ---------- 出現 ---------- */
// 野生のレベルはプレイヤーレベルで決まる（手持ちのレベルとは関係ない）
function wildLevel(r){return clamp(plv()+1+Math.floor(r()*5)-2,2,80);}
function cellSpawns(cx,cy){
  const slot=Math.floor(Date.now()/(15*60e3)),hour=Math.floor(Date.now()/3600e3),out=[];
  const cands=CAND.get(cx+":"+cy)||[];
  const r=rngFrom(hashStr("m|"+cx+"|"+cy+"|"+slot)),q=r();
  const n=cands.length?(q<.64?0:q<.95?1:2):(q<.9?0:1);
  const night=isNight(),base=plv()+1;
  for(let i=0;i<n;i++){
    let ll,hab;
    if(cands.length){const c=cands[Math.floor(r()*cands.length)];if(!c.hab)c.hab=GMAP.habitat(c.ll);ll=[c.ll[0]+(r()-.5)*.00008,c.ll[1]+(r()-.5)*.0001];hab=c.hab;}
    else{ll=[(cx+r())*CELL_LAT,(cy+r())*CELL_LNG];hab=GMAP.habitat(ll);}
    const w=HABITAT[hab].w.map(([k,v])=>[k,v*(night&&NIGHT_BOOST[k]||1)]);
    let sp=pickW(r(),w),lv=wildLevel(r);
    // 進化後の姿は、プレイヤーレベルが進化レベルに近づくまで出てこない
    for(let g=0;g<3&&PREV[sp];g++){const e=SP[PREV[sp]].evo.find(x=>x.to===sp);const need=e&&e.lv?e.lv:base+4;if(base<need-4){sp=PREV[sp];}else{lv=Math.max(lv,need);break;}}
    const id="m:"+cx+":"+cy+":"+slot+":"+i;out.push({kind:"mon",id,sp,lv,hab,seed:hashStr(id),ll});}
  const rc=rngFrom(hashStr("c|"+cx+"|"+cy+"|"+hour));
  if(rc()<(cands.length?.03:.015)){const tier=pickW(rc(),[["bronze",70],["silver",25],["gold",5]]);
    let ll=[(cx+rc())*CELL_LAT,(cy+rc())*CELL_LNG];if(cands.length)ll=cands[Math.floor(rc()*cands.length)].ll;
    out.push({kind:"chest",id:"c:"+cx+":"+cy+":"+hour,tier,ll});}
  return out;}
let lastRefreshPos=null,lastRefreshAt=0;
function refreshSpawns(force){
  if(!pos||!map)return;
  if(!force&&lastRefreshPos&&distM(lastRefreshPos,pos)<15&&Date.now()-lastRefreshAt<30000){updateRange();return;}
  lastRefreshPos=pos;lastRefreshAt=Date.now();
  const now=Date.now();for(const k in state.cleared)if(state.cleared[k]<now)delete state.cleared[k];
  const cx0=Math.floor(pos[0]/CELL_LAT),cy0=Math.floor(pos[1]/CELL_LNG),want={};
  for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)for(const s of cellSpawns(cx0+dx,cy0+dy)){if(!state.cleared[s.id])want[s.id]=s;}
  for(const id in markers)if(!want[id]||(want[id].kind==="mon"&&want[id].lv!==markers[id]._s.lv)){spawnLayer.removeLayer(markers[id]);delete markers[id];}
  for(const id in want)if(!markers[id]){const s=want[id];
    const src=s.kind==="mon"?monImg(s.sp):px12(CHEST_PX,CHEST[s.tier].pal,6),sz=s.kind==="mon"?46:38;
    const html=s.kind==="mon"?'<div class="mkw"><img class="mk" src="'+src+'" width="'+sz+'" height="'+sz+'" alt=""><i>Lv'+s.lv+'</i></div>':'<img class="mk" src="'+src+'" width="'+sz+'" height="'+sz+'" alt="">';
    const mk=L.marker(s.ll,{icon:L.divIcon({className:"",html,iconSize:[sz,sz],iconAnchor:[sz/2,sz-4]}),keyboard:false,title:s.kind==="mon"?SP[s.sp].name+" Lv"+s.lv:CHEST[s.tier].n}).addTo(spawnLayer);
    mk._s=s;mk.on("click",()=>tapSpawn(s));markers[id]=mk;}
  updateRange();}
let autoOpening=false;
function updateRange(){let monNear=false;
  for(const id in markers){const m=markers[id],d=distM(pos,m._s.ll),img=m.getElement&&m.getElement()?.querySelector(".mk");if(img)img.classList.toggle("far",d>RANGE_M);if(d<=RANGE_M&&m._s.kind==="mon")monNear=true;}
  for(const id in SPOTS){const s=SPOTS[id],e=s.mk&&s.mk.getElement&&s.mk.getElement();if(e)e.classList.toggle("near",distM(pos,s.ll)<=SPOT_RANGE_M);}
  $("fightBtn").hidden=!monNear||!!B;
  if(state.autoChest&&!B&&!modalOpen&&!autoOpening){for(const id in markers){const s=markers[id]._s;if(s.kind==="chest"&&distM(pos,s.ll)<=RANGE_M){autoOpening=true;openChest(s,true).finally(()=>{autoOpening=false;});break;}}}}
setInterval(()=>refreshSpawns(true),60000);

function nearestIn(kind){let best=null,bd=1e9;for(const id in markers){const s=markers[id]._s,d=distM(pos,s.ll);if((!kind||s.kind===kind)&&d<=RANGE_M&&d<bd){bd=d;best=s;}}return [best,bd];}
function fightNearest(){if(!pos)return;const [s]=nearestIn("mon");if(s)tapSpawn(s);else toast("円の中に戦えるモンスターがいません");}
function interactNearest(){if(!pos)return;let [s,bd]=nearestIn(null);let act=s?()=>tapSpawn(s):null;
  for(const id in SPOTS){const sp=SPOTS[id],d=distM(pos,sp.ll);if(d<=SPOT_RANGE_M&&d-30<bd){bd=d-30;act=()=>tapSpot(sp);}}
  if(act)act();else toast("近くに調べられるものはありません");}

async function needsParty(){const ms=partyMons();
  if(!ms.length){const e=state.eggs[0];toast(e?"まずはたまごをかえそう。あと"+Math.max(0,EGG[e.tier].need-e.prog)+"歩":"パーティにモンスターがいません");return false;}
  if(ms.every(m=>m.hp<=0)){const r=await modal("パーティが疲れている",["全員のHPが0です。回復薬を使うか、歩いて回復させよう（10歩で1回復）。休憩所でも回復できます。"],state.items.potion>0?[["回復薬を使う","use"],["やめる","no","sub"]]:[["わかった","no"]]);
    if(r!=="use")return false;state.items.potion--;const m=ms[0];m.hp=stats(m).h;renderHud();save();}
  return true;}
async function tapSpawn(s){
  if(B||modalOpen)return;
  const d=distM(pos,s.ll);
  if(d>RANGE_M){toast((s.kind==="mon"?SP[s.sp].name+"（Lv"+s.lv+"）":CHEST[s.tier].n)+"まで あと"+Math.round(d-RANGE_M)+"m");return;}
  if(s.kind==="chest")return openChest(s,false);
  if(!(await needsParty()))return;
  startBattle({kind:"wild",foes:[wildMon(s.sp,s.lv,rngFrom(s.seed))],spawn:s,title:HABITAT[s.hab].n});}
function wildMon(sp,lv,r){const m=newMon(sp,lv,r);state.nextId--;m.id="wild";return m;}
async function openChest(s,auto){const t=s.tier,got=[];state.cleared[s.id]=Date.now()+2*3600e3;state.chests++;
  if(Math.random()<{bronze:.12,silver:.35,gold:1}[t]){const et=t==="gold"?(Math.random()<.5?"gold":"silver"):t==="silver"?(Math.random()<.6?"silver":"bronze"):"bronze";
    state.eggs.push({id:"e"+(state.nextId++),tier:et,prog:0});got.push(EGG[et].n);}
  const pr={bronze:[15,30],silver:[40,70],gold:[80,120]}[t],p=pr[0]+Math.floor(Math.random()*(pr[1]-pr[0]));state.pt+=p;got.push(p+"ポイント");
  if(Math.random()<.7){const it=pickW(Math.random(),[["potion",4],["eraser",2],["net",4],["supernet",t==="bronze"?0:2]]),n=t==="bronze"?1:2;state.items[it]+=n;got.push(ITEMS[it].n+" ×"+n);}
  addPExp(5);save();renderHud();refreshSpawns(true);
  if(auto){toast(CHEST[t].n+"を自動で開けた：「"+got.join("・")+"」");return;}
  await modal(CHEST[t].n+"を開けた！",got,[["受け取る","ok"]],px12(CHEST_PX,CHEST[t].pal,8));}

/* ---------- スポット ---------- */
function cdLeft(s){const t=state.spotCd[s.id]||0;return typeof t==="number"?Math.max(0,t-Date.now()):0;}
function fmtMin(ms){const m=Math.ceil(ms/60000);return m>=60?Math.floor(m/60)+"時間"+(m%60?m%60+"分":""):m+"分";}
async function tapSpot(s){
  if(B||modalOpen)return;
  const d=distM(pos,s.ll),K=SPOT_KIND[s.k],near=d<=SPOT_RANGE_M;
  const ST=s.k==="stage"?STAGES[s.st]:null;
  const body=[el("p",{class:"kind",text:ST?ST.n:K.n}),K.d];
  if(ST)body.push("出会えるモンスター："+ST.pool.map(([k])=>state.dex[k]?SP[k].name:"？？？").join("・"));
  if(s.k==="shrine")body.push("出会えるモンスター："+HABITAT.shrine.w.slice(0,6).map(([k])=>state.dex[k]?SP[k].name:"？？？").join("・"));
  const art=s.k==="boss"?monImg(s.boss):s.k==="night"?monImg("chouchin"):px12(ICON_PX[s.k],ICON_PAL[s.k],8);
  if(!near){body.push(el("p",{class:"far",text:"あと"+Math.round(d-SPOT_RANGE_M)+"m近づくと入れます。"}));
    if(state.mode==="demo")return modal(s.n,body,[["ここへワープ（おためし）","warp"],["とじる","no","sub"]],art).then(r=>{if(r==="warp")warp(s.ll);});
    return modal(s.n,body,[["とじる","no"]],art);}
  const P=plv();
  if(s.k==="rest"||(s.k==="night"&&!isNight())){
    const left=cdLeft(s);if(left)return modal(s.n,["さっき休んだばかりです。あと"+fmtMin(left)+"で使えます。"],[["とじる","no"]],art);
    const r=await modal(s.n,body.concat(s.k==="night"?["今は昼なので、休憩所として使えます。"]:[]),[["休む","rest"],["やめる","no","sub"]],art);
    if(r!=="rest")return;state.mons.forEach(m=>{m.hp=stats(m).h;m.st=null;});state.spotCd[s.id]=Date.now()+SPOT_KIND.rest.cd;save();renderHud();
    return toast("みんな元気になった！（HPが全回復）");}
  if(!(await needsParty()))return;
  if(s.k==="boss"){const left=cdLeft(s),blv=Math.max(P+6,8);
    if(left)return modal(s.n,["ボスは今は姿を消している。あと"+fmtMin(left)+"でまた現れる。"],[["とじる","no"]],art);
    const r=await modal(s.n,body.concat([SP[s.boss].name+"（Lv"+blv+"・"+TYPES[SP[s.boss].type].n+"タイプ）が待ちかまえている。ボスは捕まえられず、HPが2倍。スロットも速い。"]),[["挑む","go"],["やめる","no","sub"]],art);
    if(r!=="go")return;const foe=wildMon(s.boss,blv);foe.boss=true;foe.hp=null;fixHp(foe);
    return startBattle({kind:"boss",foes:[foe],spot:s,title:s.n});}
  if(s.k==="challenge"){const left=cdLeft(s);if(left)return modal(s.n,["今日の挑戦者は帰ってしまった。あと"+fmtMin(left)+"で再挑戦できます。"],[["とじる","no"]],art);
    const lvs=[P+1,P+2,P+3].map(x=>Math.max(3,x));
    const r=await modal(s.n,body.concat(["相手はLv"+lvs.join("・Lv")+"の3匹。勝つとポイントと道具がもらえます。"]),[["挑戦する","go"],["やめる","no","sub"]],art);
    if(r!=="go")return;const rr=rngFrom(hashStr(s.id+"|"+Math.floor(Date.now()/(3*3600e3))));
    const pool=HABITAT.town.w.concat([["kaenjishi",1],["takinoo",1],["kodamagi",1],["datekabuto",1],["keyaking",1],["haniwasho",1],["kouteipen",1]]);
    return startBattle({kind:"challenge",foes:lvs.map(l=>wildMon(pickW(rr(),pool),l,rr)),spot:s,title:s.n+"の連戦チャレンジ"});}
  if(s.k==="festival"){if(state.spotCd[s.id]===today())return modal(s.n,["今日の七夕飾りはもう片付けられました。また明日来てね。"],[["とじる","no"]],art);
    const r=await modal(s.n,body,[["七夕飾りの下へ","go"],["やめる","no","sub"]],art);if(r!=="go")return;
    state.spotCd[s.id]=today();save();return startBattle({kind:"wild",foes:[wildMon("tanabatan",Math.max(5,P+2))],spot:s,title:"七夕ステージ"});}
  if(s.k==="shrine"){const k="shrine-"+today();if(state.spotCd[s.id]===k)return modal(s.n,["今日はもうお参りしました。また明日来てね。"],[["とじる","no"]],art);
    const r=await modal(s.n,body,[["お参りする","go"],["やめる","no","sub"]],art);if(r!=="go")return;
    state.spotCd[s.id]=k;partyMons().forEach(m=>{const mx=stats(m).h;m.hp=Math.min(mx,m.hp+Math.ceil(mx*.3));});state.pt+=5;addPExp(3);save();renderHud();
    const rr=rngFrom(hashStr(s.id+"|"+today()));const sp=pickW(rr(),HABITAT.shrine.w.filter(([k])=>SP[k].stage===1));
    toast("お参りした（HP少し回復・5ポイント）");await sleep(400);
    return startBattle({kind:"wild",foes:[wildMon(sp,Math.max(3,P+1+Math.floor(rr()*3)),rr)],spot:s,title:s.n+"の境内"});}
  if(s.k==="stage"){const left=cdLeft(s);if(left)return modal(s.n,["ステージのモンスターは散ってしまった。あと"+fmtMin(left)+"でまた集まる。"],[["とじる","no"]],art);
    const r=await modal(s.n,body,[["ステージに入る","go"],["やめる","no","sub"]],art);if(r!=="go")return;
    state.spotCd[s.id]=Date.now()+SPOT_KIND.stage.cd;save();const rr=rngFrom(hashStr(s.id+"|"+Date.now()));
    return startBattle({kind:"wild",foes:[wildMon(pickW(rr(),ST.pool),Math.max(4,P+2),rr)],spot:s,title:s.n+"・"+ST.n});}
  if(s.k==="night"){const k="night-"+today();if(state.spotCd[s.id]===k)return modal(s.n,["今夜の提灯の灯りはもう消えてしまった。"],[["とじる","no"]],art);
    const r=await modal(s.n,body,[["灯りを追う","go"],["やめる","no","sub"]],art);if(r!=="go")return;
    state.spotCd[s.id]=k;save();return startBattle({kind:"wild",foes:[wildMon("chouchin",Math.max(6,P+2))],spot:s,title:s.n+"の夜"});}
}

/* ---------- バトル（スロット式） ---------- */
let B=null;
const stageMult=s=>s>=0?(2+s)/2:2/(2-s);
function eff(side,stat){const m=side==="me"?B.me():B.foe(),st=stats(m),stg=B.stg[side][stat]||0;let v=st[stat]*stageMult(stg);
  if(stat==="s"&&m.st==="para")v*=.5;if(stat==="a"&&m.st==="burn")v*=.75;return v;}
function startBattle(opt){
  closeSheet();$("fightBtn").hidden=true;
  B={kind:opt.kind,foes:opt.foes,fi:0,spawn:opt.spawn,spot:opt.spot,title:opt.title,ai:state.party.findIndex(id=>monById(id).hp>0),stg:{me:{},foe:{}},busy:false,mode:"main",over:false,noMiss:{},
    phase:"idle",pos:{me:0,foe:0},timer:{},reel:{},
    me(){return monById(state.party[this.ai]);},foe(){return this.foes[this.fi];}};
  $("battle").hidden=false;$("battle").dataset.kind=opt.kind;$("bTitle").textContent=opt.title||"";
  drawBattleSprites();drawBattle();
  const f=B.foe();if(!state.dex[f.sp])state.dex[f.sp]=1;
  log(opt.kind==="boss"?"ボスの"+SP[f.sp].name+"（Lv"+f.lv+"）が 立ちはだかる！":opt.kind==="challenge"?"連戦チャレンジ 1戦目！ "+SP[f.sp].name+"（Lv"+f.lv+"）":"野生の"+SP[f.sp].name+"（Lv"+f.lv+"）が あらわれた！");
  drawCmds();setTimeout(()=>{if(B&&!B.over)startSpin();},700);}
function drawBattleSprites(){const f=B.foe(),m=B.me();["bFoeImg","bMeImg"].forEach(i=>$(i).className="");
  $("bFoeImg").src=monImg(f.sp);$("bMeImg").src=monImg(m.sp);B.reel.me=buildReel(m,B.noMiss[m.id]);B.reel.foe=buildReel(f);drawFoeReel();}
function stTag(m){return m.st?el("span",{class:"stt",style:"background:"+STATUS[m.st].c,text:STATUS[m.st].n}):null;}
function stageText(side){const s=B.stg[side],o=[];[["a","攻"],["d","防"],["s","速"]].forEach(([k,n])=>{if(s[k])o.push(n+(s[k]>0?"↑":"↓")+(Math.abs(s[k])>1?Math.abs(s[k]):""));});return o.join(" ");}
function drawBattle(){if(!B)return;const f=B.foe(),m=B.me(),fs=stats(f),ms=stats(m);fixHp(m);
  $("bFoeName").replaceChildren(SP[f.sp].name,stTag(f)||"");$("bFoeLv").textContent="Lv"+f.lv;setBar($("bFoeHp"),f.hp/fs.h);$("bFoeStg").textContent=stageText("foe");
  $("bMeName").replaceChildren(SP[m.sp].name,stTag(m)||"");$("bMeLv").textContent="Lv"+m.lv;setBar($("bMeHp"),m.hp/ms.h);$("bMeHpN").textContent=m.hp+" / "+ms.h;$("bMeStg").textContent=stageText("me");
  $("bFoeType").replaceChildren(typeTag(SP[f.sp].type));
  $("bParty").replaceChildren(...partyMons().map((pm,i)=>el("i",{class:pm.hp<=0?"down":i===B.ai?"on":""})));
  if(B.kind==="challenge")$("bTitle").textContent=B.title+"（"+(B.fi+1)+"/"+B.foes.length+"）";}
function log(t){$("log").textContent=t;}
async function say(t,ms){log(t);await sleep(ms||850);}
function segLabel(s){return s.miss?"ミス":MOVES[s.id].n;}
function segInfo(s){if(s.miss)return "";const mv=MOVES[s.id];return mv.pow?"威力"+mv.pow:"変化";}
function segColor(s){return s.miss?"#9aa3ad":TYPES[MOVES[s.id].t].c;}
// 輪の並び：4列×3行の外周（中央にストップボタン）
const RING_POS=[[1,1],[1,2],[1,3],[1,4],[2,4],[3,4],[3,3],[3,2],[3,1],[2,1]];
function drawFoeReel(){const w=$("bFoeReel");w.replaceChildren(...B.reel.foe.map((s,i)=>el("i",{style:"background:"+segColor(s),title:segLabel(s),class:i===B.pos.foe?"on":""})));$("bFoeReelLbl").textContent="";$("bFoeReelLbl").style.background="";}
function drawCmds(){if(!B)return;const c=$("cmds");c.replaceChildren();c.className="mode-"+B.mode;const m=B.me();
  if(B.mode==="main"){
    const ring=el("div",{class:"ring"+(B.kind==="boss"?" fast":"")});
    B.reel.me.forEach((s,i)=>{const [r,col]=RING_POS[i];const cell=el("div",{class:"seg"+(s.miss?" miss":"")+(i===B.pos.me?" on":""),style:"grid-row:"+r+";grid-column:"+col+";--tc:"+segColor(s)},
      el("b",{text:segLabel(s)}),el("small",{text:segInfo(s)}));
      if(!s.miss){const mult=MOVES[s.id].pow?typeMult(MOVES[s.id].t,SP[B.foe().sp].type):1;if(mult>1)cell.append(el("em",{class:"good",text:"ばつぐん"}));else if(mult<1)cell.append(el("em",{class:"bad",text:"いまひとつ"}));}
      ring.append(cell);});
    ring.append(el("button",{class:"stop",id:"stopBtn",style:"grid-row:2;grid-column:2/4",disabled:B.phase!=="spin"||B.busy,onclick:()=>turn({k:"slot"})},"ストップ",el("kbd",{text:"Space"})));
    c.append(ring);
    c.append(el("div",{class:"sub3"},
      el("button",{class:"btn sub",disabled:B.busy,onclick:()=>{B.mode="bag";drawCmds();}},"道具",el("kbd",{text:"B"})),
      el("button",{class:"btn sub",disabled:B.busy||partyMons().filter((pm,i)=>i!==B.ai&&pm.hp>0).length===0,onclick:()=>{B.mode="switch";drawCmds();}},"交代",el("kbd",{text:"C"})),
      el("button",{class:"btn sub",disabled:B.busy,onclick:()=>turn({k:"run"})},"にげる",el("kbd",{text:"R"}))));
  }else if(B.mode==="bag"){
    const catchable=B.kind==="wild";
    [["potion","HPを全回復"],["eraser",B.noMiss[m.id]?"もう使っている":"ミスのマスを技に変える"],["net",catchable?"捕まえる":"ここでは使えない"],["supernet",catchable?"よく捕まえられる":"ここでは使えない"]].forEach(([k,d],i)=>{
      c.append(el("button",{class:"btn sub item","data-k":String(i+1),disabled:!state.items[k]||(!catchable&&/net/.test(k))||(k==="eraser"&&B.noMiss[m.id]),onclick:()=>turn({k:"item",item:k})},el("span",{text:ITEMS[k].n+" ×"+state.items[k]}),el("small",{text:d})));});
    c.append(el("button",{class:"btn wide",onclick:()=>{B.mode="main";drawCmds();}},"もどる",el("kbd",{text:"Esc"})));
  }else if(B.mode==="switch"||B.mode==="force"){
    partyMons().forEach((pm,i)=>{const mx=stats(pm).h;c.append(el("button",{class:"btn sub item","data-k":String(i+1),disabled:i===B.ai||pm.hp<=0,onclick:()=>{if(B.mode==="force")B.forceResolve(i);else turn({k:"switch",to:i});}},
      el("span",{text:SP[pm.sp].name+" Lv"+pm.lv}),el("small",{text:"HP "+pm.hp+"/"+mx+(i===B.ai?"（戦闘中）":"")})));});
    if(B.mode==="switch")c.append(el("button",{class:"btn wide",onclick:()=>{B.mode="main";drawCmds();}},"もどる",el("kbd",{text:"Esc"})));
  }
}
function markReel(side){if(side==="me"){const cells=$("cmds").querySelectorAll(".ring .seg");cells.forEach((c,i)=>c.classList.toggle("on",i===B.pos.me));}
  else{const dots=$("bFoeReel").children;for(let i=0;i<dots.length;i++)dots[i].classList.toggle("on",i===B.pos.foe);}}
function spinSpeed(side){return side==="me"?(B.kind==="boss"?95:125):110;}
function startSpin(){if(!B||B.over)return;
  B.phase="spin";B.busy=false;B.mode=B.mode==="force"?"main":B.mode;
  B.pos.me=Math.floor(Math.random()*REEL_N);B.pos.foe=Math.floor(Math.random()*REEL_N);
  drawCmds();drawFoeReel();
  ["me","foe"].forEach(side=>{clearInterval(B.timer[side]);B.timer[side]=setInterval(()=>{if(!B)return;B.pos[side]=(B.pos[side]+1)%REEL_N;markReel(side);},spinSpeed(side));});
  log(SP[B.me().sp].name+"の スロットを 止めよう！");}
function stopSide(side){clearInterval(B.timer[side]);B.timer[side]=null;}
async function stopFoe(){await sleep(250+Math.random()*450);if(!B)return null;stopSide("foe");markReel("foe");
  const s=B.reel.foe[B.pos.foe];$("bFoeReelLbl").textContent=segLabel(s);$("bFoeReelLbl").style.background=segColor(s);return s;}
function stopAll(){if(!B)return;stopSide("me");stopSide("foe");}

async function canAct(side){const m=side==="me"?B.me():B.foe(),nm=foePre(side)+SP[m.sp].name;
  if(m.st==="sleep"){m.sleep=(m.sleep||1)-1;if(m.sleep<=0){m.st=null;drawBattle();await say(nm+"は 目を覚ました！");return true;}await say(nm+"は ぐうぐう眠っている。");return false;}
  if(m.st==="para"&&Math.random()<.25){await say(nm+"は 体がしびれて動けない！");return false;}
  return true;}
const foePre=side=>side==="foe"?(B.kind==="boss"?"ボスの":B.kind==="challenge"?"相手の":"野生の"):"";
async function applyStatus(target,e){if(target.st||target.hp<=0)return false;
  if(e==="burn"&&SP[target.sp].type==="fire")return false;if(e==="para"&&SP[target.sp].type==="thunder")return false;
  target.st=e;if(e==="sleep")target.sleep=1+Math.floor(Math.random()*3);drawBattle();await say(SP[target.sp].name+"は "+STATUS[e].n+"になった！",800);return true;}
async function changeStage(side,ch){const m=side==="me"?B.me():B.foe(),nm=SP[m.sp].name,label={a:"こうげき",d:"ぼうぎょ",s:"すばやさ"};
  for(const k in ch){const cur=B.stg[side][k]||0,nv=clamp(cur+ch[k],-4,4);if(nv===cur){await say(nm+"の "+label[k]+"は もう変わらない！",700);continue;}
    B.stg[side][k]=nv;drawBattle();await say(nm+"の "+label[k]+"が "+(ch[k]>0?(ch[k]>1?"ぐーんと上がった！":"上がった！"):(ch[k]<-1?"がくっと下がった！":"下がった！")),750);}}
async function useSeg(side,seg){
  const att=side==="me"?B.me():B.foe(),def=side==="me"?B.foe():B.me(),oside=side==="me"?"foe":"me";
  if(att.hp<=0||def.hp<=0)return;
  if(!(await canAct(side)))return;
  if(seg.miss){await say(foePre(side)+SP[att.sp].name+"の スロットは ミス！",750);return;}
  const mv=MOVES[seg.id];
  await say(foePre(side)+SP[att.sp].name+"の "+mv.n+"！",650);
  if(mv.acc&&Math.random()*100>=mv.acc){await say("しかし 攻撃は はずれた！",700);return;}
  if(mv.pow){
    const mult=typeMult(mv.t,SP[def.sp].type),stab=mv.t===SP[att.sp].type?1.2:1,crit=Math.random()<(mv.crit||.0625);
    const base=((2*att.lv/5+2)*mv.pow*eff(side,"a")/eff(oside,"d"))/50+2;
    const dmg=Math.max(1,Math.floor(base*mult*stab*(crit?1.5:1)*(.85+Math.random()*.15)));
    def.hp=Math.max(0,def.hp-dmg);const img=side==="me"?$("bFoeImg"):$("bMeImg");img.classList.remove("hit");void img.offsetWidth;img.classList.add("hit");drawBattle();
    await sleep(350);
    if(crit)await say("急所に当たった！",650);
    if(mult>1)await say("こうかは ばつぐんだ！",700);else if(mult<1)await say("こうかは いまひとつのようだ…",700);
    if(mv.drain){att.hp=Math.min(stats(att).h,att.hp+Math.max(1,Math.floor(dmg*mv.drain)));drawBattle();await say(SP[att.sp].name+"は 体力を すいとった！",650);}
    if(mv.recoil){att.hp=Math.max(0,att.hp-Math.max(1,Math.floor(dmg*mv.recoil)));drawBattle();await say(SP[att.sp].name+"は 反動を受けた！",650);}
    if(mv.eff&&def.hp>0&&Math.random()*100<mv.ch)await applyStatus(def,mv.eff);
    if(mv.foe&&def.hp>0&&Math.random()*100<(mv.ch||100))await changeStage(oside,mv.foe);
    if(mv.self&&att.hp>0&&(mv.ch==null||Math.random()*100<mv.ch||mv.self.a<0||mv.self.s<0))await changeStage(side,mv.self);
  }else{
    if(mv.heal){const mx=stats(att).h;if(att.hp>=mx&&!mv.self)await say("しかし HPは 満タンだ！",650);else{att.hp=Math.min(mx,att.hp+Math.floor(mx*mv.heal));drawBattle();await say(SP[att.sp].name+"の HPが 回復した！",700);}}
    if(mv.eff){if(!(await applyStatus(def,mv.eff)))await say("しかし うまく決まらなかった！",650);}
    if(mv.foe)await changeStage(oside,mv.foe);
    if(mv.self)await changeStage(side,mv.self);
  }
}
async function endOfTurn(){for(const side of ["me","foe"]){const m=side==="me"?B.me():B.foe();if(m.hp<=0)continue;
  if(m.st==="burn"||m.st==="poison"){const d=Math.max(1,Math.floor(stats(m).h/(m.st==="burn"?12:8)));m.hp=Math.max(0,m.hp-d);drawBattle();
    await say(SP[m.sp].name+"は "+(m.st==="burn"?"やけどの":"どくの")+"ダメージを受けた！",750);}}}
async function resolveFaints(){
  const f=B.foe(),m=B.me();
  if(f.hp<=0){$("bFoeImg").classList.add("gone");await say(foePre("foe")+SP[f.sp].name+"は たおれた！",900);
    await gainExp(m,Math.floor(f.lv*9*(B.kind==="boss"?3:1)));
    if(B.kind==="challenge"&&B.fi<B.foes.length-1){B.fi++;B.stg.foe={};drawBattleSprites();drawBattle();const nf=B.foe();if(!state.dex[nf.sp])state.dex[nf.sp]=1;
      await say(B.fi+1+"戦目！ "+SP[nf.sp].name+"（Lv"+nf.lv+"）が 出てきた！",1000);return true;}
    await endBattle("win");return true;}
  if(m.hp<=0){m.st=null;await say(SP[m.sp].name+"は たおれてしまった…",900);
    if(!partyMons().some(pm=>pm.hp>0)){await endBattle("lose");return true;}
    B.mode="force";drawCmds();log("次に出すモンスターを選んでください");
    const i=await new Promise(r=>{B.forceResolve=r;});B.ai=i;B.stg.me={};B.mode="main";drawBattleSprites();drawBattle();
    await say("いけっ！ "+SP[B.me().sp].name+"！",700);return true;}
  return false;}
async function turn(act){
  if(!B||B.busy||B.over)return;
  if(act.k==="slot"&&B.phase!=="spin")return;
  B.busy=true;
  try{
    if(act.k==="run"&&B.kind!=="wild"){const r=await modal("にげますか？",[B.kind==="boss"?"ボス戦から離れます。また挑戦できます。":"チャレンジは失敗になります。"],[["にげる","yes"],["続ける","no","sub"]]);if(r!=="yes"){B.busy=false;drawCmds();return;}}
    stopSide("me");markReel("me");B.phase="stop";
    $("cmds").querySelectorAll("button").forEach(b=>b.disabled=true);
    const me=B.me(),foe=B.foe();
    if(act.k==="run"){stopAll();await say("うまく にげきれた！",700);await endBattle("run");return;}
    if(act.k==="slot"){
      const mySeg=B.reel.me[B.pos.me];const cell=$("cmds").querySelectorAll(".ring .seg")[B.pos.me];if(cell)cell.classList.add("hitseg");
      const foeSeg=await stopFoe();if(!B)return;
      const pm=mySeg.miss?0:(MOVES[mySeg.id].prio||0),pf=foeSeg.miss?0:(MOVES[foeSeg.id].prio||0);
      const meFirst=pm!==pf?pm>pf:(eff("me","s")===eff("foe","s")?Math.random()<.5:eff("me","s")>eff("foe","s"));
      const order=meFirst?[["me",mySeg],["foe",foeSeg]]:[["foe",foeSeg],["me",mySeg]];
      for(const [side,seg] of order){await useSeg(side,seg);if(await resolveFaints())return;}
    }else{
      if(act.k==="item"){const it=act.item;
        if(it==="potion"){state.items.potion--;me.hp=stats(me).h;drawBattle();await say(SP[me.sp].name+"の HPが 全回復した！");}
        else if(it==="eraser"){state.items.eraser--;B.noMiss[me.id]=true;B.reel.me=buildReel(me,true);await say(SP[me.sp].name+"の スロットから ミスが 消えた！");}
        else{state.items[it]--;const fs=stats(foe),ratio=foe.hp/fs.h,S=SP[foe.sp];
          const rare=S.special?.45:S.stage===1?1:.55,stB=foe.st==="sleep"||foe.st==="para"?1.4:foe.st?1.15:1,net=it==="supernet"?2:1;
          const chance=clamp((1-ratio*.8)*rare*stB*net*.85,.05,.97);
          stopAll();await say((it==="supernet"?"スーパーネット":"捕獲ネット")+"を 投げた！",800);
          const shakes=Math.random()<chance?3:Math.floor(Math.random()*3);
          for(let i=0;i<shakes;i++){$("bFoeImg").classList.remove("shake");void $("bFoeImg").offsetWidth;$("bFoeImg").classList.add("shake");await sleep(500);}
          if(shakes===3){$("bFoeImg").classList.add("gone");await say(SP[foe.sp].name+"を 捕まえた！",1000);await endBattle("catch");return;}
          await say(["ああっ！ すぐに 抜け出した！","おしい！ もう少しだった！","あと少しで 捕まえられたのに！"][shakes],850);}
      }else if(act.k==="switch"){B.ai=act.to;B.stg.me={};drawBattleSprites();drawBattle();await say("もどれ、"+SP[me.sp].name+"！ いけっ！ "+SP[B.me().sp].name+"！",900);}
      B.mode="main";drawCmds();$("cmds").querySelectorAll("button").forEach(b=>b.disabled=true);
      const foeSeg=B.timer.foe?await stopFoe():B.reel.foe[B.pos.foe];if(!B)return;
      await useSeg("foe",foeSeg);if(await resolveFaints())return;
    }
    await endOfTurn();if(await resolveFaints())return;
  }finally{save();renderHud();if(B&&!B.over){await sleep(250);if(B&&!B.over)startSpin();}}
}
async function gainExp(m,x){if(!m||m.hp<=0)return;await say(SP[m.sp].name+"は "+x+" 経験値をもらった！",800);m.exp+=x;
  while(m.exp>=expNeed(m.lv)&&m.lv<80){m.exp-=expNeed(m.lv);const before=stats(m).h;m.lv++;m.hp=Math.max(0,m.hp+stats(m).h-before);drawBattle();
    await say(SP[m.sp].name+"は レベル"+m.lv+"に あがった！",900);
    for(const [l,id] of learnset(m.sp))if(l===m.lv)await learnMove(m,id);
    const e=canEvolve(m);if(e&&e.lv)await evolve(m,e);}}
async function learnMove(m,id){if(m.moves.some(x=>x.id===id))return;const mv=MOVES[id];
  if(m.moves.length<4){m.moves.push({id});if(B&&!B.over){B.reel.me=buildReel(B.me(),B.noMiss[B.me().id]);await say(SP[m.sp].name+"は "+mv.n+"を 覚えた！",900);}else toast(SP[m.sp].name+"は "+mv.n+"を覚えた！");return;}
  const r=await modal(SP[m.sp].name+"は "+mv.n+"を覚えたい！",[TYPES[mv.t].n+"・"+(mv.pow?"威力"+mv.pow+"（スロット"+(mv.pow<80?2:1)+"マス）":"変化技（スロット1マス）")+(mv.d?"："+mv.d:""),"忘れる技を選んでください。"],
    m.moves.map((x,i)=>[MOVES[x.id].n+"を忘れる",i,"sub"]).concat([["覚えない","skip"]]));
  if(r==="skip"){toast(mv.n+"を覚えずに終わった");return;}
  const old=MOVES[m.moves[r].id].n;m.moves[r]={id};if(B&&!B.over)B.reel.me=buildReel(B.me(),B.noMiss[B.me().id]);toast(old+"を忘れて "+mv.n+"を覚えた！");}
async function evolve(m,e){const old=SP[m.sp].name,before=stats(m).h;m.sp=e.to;m.hp=Math.max(0,m.hp+stats(m).h-before);state.dex[m.sp]=2;
  if(e.item)state.items[e.item]--;
  if(B&&!B.over){drawBattleSprites();drawBattle();}
  await modal("おや？ "+old+"の ようすが……",[old+"は "+SP[m.sp].name+"に 進化した！",SP[m.sp].desc],[["やったね","ok"]],monImg(m.sp));
  for(const [l,id] of learnset(m.sp))if(l<=m.lv&&l>=(e.lv||m.lv)&&!m.moves.some(x=>x.id===id))await learnMove(m,id);
  save();renderHud();}
async function endBattle(res){
  if(!B)return;stopAll();B.over=true;const foe=B.foe(),kind=B.kind;state.battles++;
  const reward=[];
  if(res==="win"){
    addPExp(4+Math.floor(foe.lv/2));
    if(kind==="wild"){const pt=5+foe.lv;state.pt+=pt;reward.push(pt+"ポイント");if(B.spawn)state.cleared[B.spawn.id]=Date.now()+3600e3;}
    if(kind==="boss"){const s=B.spot;state.spotCd[s.id]=Date.now()+SPOT_KIND.boss.cd;state.bosses++;state.pt+=100;state.items.star++;state.dex[foe.sp]=Math.max(state.dex[foe.sp]||0,1);addPExp(60);
      reward.push("100ポイント","ほしのかけら ×1");state.eggs.push({id:"e"+(state.nextId++),tier:"boss",sp:foe.sp,prog:0});reward.push("ボスのたまご（3000歩でかえる）");}
    if(kind==="challenge"){state.spotCd[B.spot.id]=Date.now()+SPOT_KIND.challenge.cd;state.pt+=60;reward.push("60ポイント");addPExp(30);
      const it=pickW(Math.random(),[["potion",3],["eraser",3],["supernet",2]]);state.items[it]+=2;reward.push(ITEMS[it].n+" ×2");
      if(Math.random()<.4){state.eggs.push({id:"e"+(state.nextId++),tier:"silver",prog:0});reward.push("銀のたまご");}}
  }
  let newMonRef=null;
  if(res==="catch"){const m=newMon(foe.sp,foe.lv);m.iv=foe.iv;m.hp=foe.hp;m.moves=foe.moves.map(x=>({id:x.id}));state.mons.push(m);addToParty(m);newMonRef=m;state.dex[foe.sp]=2;state.caught++;state.pt+=3;addPExp(10);
    if(B.spawn)state.cleared[B.spawn.id]=Date.now()+3600e3;}
  if(res==="lose"){await say("パーティは 全滅してしまった…",1200);if(kind==="challenge")state.spotCd[B.spot.id]=Date.now()+30*60e3;}
  state.mons.forEach(m=>{m.st=null;});
  $("battle").hidden=true;B=null;save();renderHud();refreshSpawns(true);
  if(newMonRef)await modal(SP[foe.sp].name+"が なかまになった！",[SP[foe.sp].desc,state.party.includes(newMonRef.id)?"パーティに加わりました。":"ボックスに送りました。なかま画面の「パーティに組む」で入れ替えられます。"],[["OK","ok"]],monImg(foe.sp));
  if(res==="win"&&kind!=="wild")await modal(kind==="boss"?"ボスに勝った！":"連戦チャレンジ突破！",reward,[["受け取る","ok"]],kind==="boss"?px12(EGG_PX,EGG.boss.pal,8):px12(ICON_PX.challenge,ICON_PAL.challenge,8));
  else if(res==="win")toast(reward.join("・")+"を手に入れた");
  if(res==="lose")toast("歩くとHPが回復します。休憩所なら全回復！");
  if(hatchQueue.length)runHatch();updateRange();}

/* ---------- シート画面 ---------- */
let sheetTab=null;const TITLES={party:"なかま",eggs:"たまご",shop:"ショップ",bag:"きろく"};
function openTab(tab){document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab===tab));
  if(tab==="map"){closeSheet();return;}sheetTab=tab;renderSheet();$("sheet").classList.add("open");$("sheet").setAttribute("aria-hidden","false");}
function closeSheet(){sheetTab=null;$("sheet").classList.remove("open");$("sheet").setAttribute("aria-hidden","true");document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab==="map"));}
$("sheetClose").addEventListener("click",closeSheet);
document.querySelectorAll("#nav button").forEach(b=>b.addEventListener("click",()=>openTab(b.dataset.tab)));
$("buddyChip").addEventListener("click",()=>openTab(lead()?"party":"eggs"));
let partyView=null;
function renderSheet(){const body=$("sheetBody");const st=body.scrollTop;body.replaceChildren();$("sheetTitle").textContent=TITLES[sheetTab];({party:renderParty,eggs:renderEggs,shop:renderShop,bag:renderBag})[sheetTab](body);body.scrollTop=st;}
function moveChip(x){const mv=MOVES[x.id];return el("div",{class:"mchip",style:"--tc:"+TYPES[mv.t].c,title:mv.d||""},el("b",{text:mv.n}),el("span",{text:(mv.pow?"威力"+mv.pow:"変化")+"・"+(mv.pow&&mv.pow<80?2:1)+"マス"}));}
function miniReel(m){return el("div",{class:"minireel",title:reelSummary(m)},...buildReel(m).map(s=>el("i",{style:"background:"+segColor(s),title:segLabel(s)})));}
async function joinParty(m){
  if(state.party.includes(m.id))return;
  if(state.party.length<PARTY_MAX){state.party.push(m.id);save();renderHud();renderSheet();toast(SP[m.sp].name+"をパーティに組んだ");return;}
  const ps=partyMons();
  const r=await modal(SP[m.sp].name+"をパーティに組む",["パーティは3匹までです。だれと入れ替えますか？"],ps.map((pm,i)=>[SP[pm.sp].name+" Lv"+pm.lv+"と入れ替える",i,"sub"]).concat([["やめる","no"]]),monImg(m.sp));
  if(r==="no")return;state.party[r]=m.id;save();renderHud();renderSheet();toast(SP[m.sp].name+"をパーティに組んだ");}
function monRow(m){const S=SP[m.sp],st=stats(m),mx=fixHp(m),inP=state.party.indexOf(m.id);
  const bar=el("div",{class:"bar"},el("i"));setBar(bar.firstChild,m.hp/mx);
  const open=partyView===m.id;
  return el("div",{class:"row mon"+(inP===0?" sel":"")},
    el("img",{src:monImg(m.sp),alt:""}),
    el("div",{class:"main"},
      el("div",{class:"t"},S.name+" Lv"+m.lv,typeTag(S.type),inP===0?el("span",{class:"type",style:"background:var(--ink)",text:"先頭"}):inP>0?el("span",{class:"type",style:"background:var(--muted)",text:"パーティ"}):null),
      el("span",{class:"s",text:"HP "+m.hp+"/"+mx+"・攻 "+st.a+"・防 "+st.d+"・速 "+st.s}),bar,
      el("div",{class:"bar xp"},el("i",{style:"width:"+(m.exp/expNeed(m.lv)*100)+"%"})),
      el("div",{class:"mchips"},...m.moves.map(moveChip)),
      miniReel(m),
      open?el("div",{class:"detail"},
        el("p",{class:"s",text:S.desc}),
        el("p",{class:"s",text:"スロット："+reelSummary(m)+"（ミスはLv10ごとに1つ減る）"}),
        S.evo.length?el("p",{class:"s",text:"進化："+evoHint(m)}):null,
        el("p",{class:"s",text:"これから覚える技："+(learnset(m.sp).filter(([l,id])=>l>m.lv&&!m.moves.some(x=>x.id===id)).map(([l,id])=>"Lv"+l+" "+MOVES[id].n).join("、")||"なし")})):null,
      el("div",{class:"btns"},
        inP<0?el("button",{class:"btn",onclick:()=>joinParty(m)},"パーティに組む"):null,
        inP!==0?el("button",{class:"btn sub",onclick:()=>{state.party=[m.id,...state.party.filter(i=>i!==m.id)].slice(0,PARTY_MAX);save();renderHud();renderSheet();}},"先頭にする"):null,
        inP>=0&&state.party.length>1?el("button",{class:"btn sub",onclick:()=>{state.party=state.party.filter(i=>i!==m.id);save();renderHud();renderSheet();}},"パーティから外す"):null,
        el("button",{class:"btn sub",disabled:state.pt<10,onclick:async()=>{if(state.pt<10)return;state.pt-=10;await trainExp(m,30);}},"とっくん −10pt"),
        canEvolve(m)?el("button",{class:"btn evo",onclick:async()=>{const e=canEvolve(m);if(e){await evolve(m,e);renderSheet();}}},"進化させる"):null,
        el("button",{class:"btn sub",onclick:()=>{partyView=open?null:m.id;renderSheet();}},open?"閉じる":"くわしく"))));}
async function trainExp(m,x){m.exp+=x;let up=false;
  while(m.exp>=expNeed(m.lv)&&m.lv<80){m.exp-=expNeed(m.lv);const b=stats(m).h;m.lv++;m.hp=Math.max(0,m.hp+stats(m).h-b);up=true;toast(SP[m.sp].name+"は レベル"+m.lv+"に あがった！");
    for(const [l,id] of learnset(m.sp))if(l===m.lv)await learnMove(m,id);
    const e=canEvolve(m);if(e&&e.lv)await evolve(m,e);}
  if(!up)toast(SP[m.sp].name+"は "+x+" 経験値をもらった（次のレベルまで "+(expNeed(m.lv)-m.exp)+"）");
  save();renderHud();if(sheetTab)renderSheet();}
function renderParty(body){
  if(!state.mons.length)body.append(el("p",{class:"note",text:"まだなかまがいません。たまごをかえすか、モンスターを捕まえよう。"}));
  else body.append(el("p",{class:"note",text:"パーティは3匹まで。先頭のモンスターから戦います。ボックスのモンスターは「パーティに組む」で入れ替えられます。"}));
  const ps=partyMons(),box=state.mons.filter(m=>!state.party.includes(m.id)).sort((a,b)=>b.lv-a.lv);
  body.append(el("h3",{class:"sect",text:"パーティ "+ps.length+"/"+PARTY_MAX}));
  ps.forEach(m=>body.append(monRow(m)));
  if(box.length){body.append(el("h3",{class:"sect",text:"ボックス "+box.length+"匹"}));box.forEach(m=>body.append(monRow(m)));}
  body.append(el("h3",{class:"sect",text:"図鑑 "+SP_IDS.filter(k=>state.dex[k]===2).length+" / "+SP_IDS.length}));
  const dex=el("div",{class:"dex"});SP_IDS.forEach((k,i)=>{const v=state.dex[k];
    const d=el("button",{class:v?"":"un",title:v?SP[k].name:"？？？"},el("img",{src:monImg(k),alt:""}),el("span",{text:v?SP[k].name:"No."+(i+1)}));
    if(v)d.addEventListener("click",()=>modal(SP[k].name,[TYPES[SP[k].type].n+"タイプ"+(SP[k].boss?"・ボス":"")+(v===1?"（見つけただけ）":""),SP[k].desc,SP[k].evo.length?"進化："+SP[k].evo.map(e=>SP[e.to].name+(e.item?"（ほしのかけら）":"（Lv"+e.lv+(e.time?(e.time==="day"?"・昼":"・夜"):"")+"）")).join(" / "):""].filter(Boolean),[["とじる","ok"]],monImg(k)));
    else d.disabled=true;dex.append(d);});
  body.append(dex);}
function renderEggs(body){
  if(!state.eggs.length)body.append(el("p",{class:"note",text:"たまごはありません。宝箱（金なら必ず）やボスを倒すと手に入ります。"}));
  else body.append(el("p",{class:"note",text:"持っているたまごは、歩くと全部いっしょに育ちます。"}));
  state.eggs.forEach(e=>{const E=EGG[e.tier];body.append(el("div",{class:"row"},el("img",{src:px12(EGG_PX,E.pal,8),alt:""}),el("div",{class:"main"},el("div",{class:"t",text:E.n}),el("span",{class:"s",text:Math.min(e.prog,E.need)+" / "+E.need+" 歩"}),el("div",{class:"bar"},el("i",{style:"background:var(--accent);width:"+Math.min(100,e.prog/E.need*100)+"%"})))));});}
function renderShop(body){body.append(el("p",{class:"note",text:"ポイントは 10歩で1・バトルの勝利・宝箱・ボス・連戦チャレンジ で手に入ります。所持："+state.pt+"ポイント"}));
  ["potion","eraser","net","supernet"].forEach(k=>{const it=ITEMS[k];body.append(el("div",{class:"row"},el("div",{class:"main"},el("div",{class:"t",text:it.n+"（所持 "+state.items[k]+"）"}),el("span",{class:"s",text:it.d})),
    el("button",{class:"btn",disabled:state.pt<it.price,onclick:()=>{if(state.pt<it.price)return;state.pt-=it.price;state.items[k]++;save();renderHud();renderSheet();toast(it.n+"を買った");}},it.price+"pt")));});
  body.append(el("div",{class:"row"},el("div",{class:"main"},el("div",{class:"t",text:"ほしのかけら（所持 "+state.items.star+"）"}),el("span",{class:"s",text:ITEMS.star.d+"（チョウチン・タナバタン）"}))));
  if(lead()){const m=lead();body.append(el("h3",{class:"sect",text:"回復（先頭のモンスター）"}));
    body.append(el("div",{class:"btns"},el("button",{class:"btn sub",disabled:!state.items.potion||m.hp>=stats(m).h,onclick:()=>{state.items.potion--;m.hp=stats(m).h;save();renderHud();renderSheet();toast("HPが全回復した");}},"回復薬を使う")));}}
function renderBag(body){
  const L=plv();
  [["プレイヤーレベル","Lv"+L+"（次まで "+(plvNeed(L)-state.pexp)+"）"],["プレイ時間",Math.floor(state.playMin/60)+"時間"+state.playMin%60+"分"],["総歩数",state.steps.toLocaleString()+" 歩"],["今日の歩数",(state.day===today()?state.today:0).toLocaleString()+" / "+MAX_DAILY.toLocaleString()+" 歩"],["バトル",state.battles+" 回"],["捕まえた数",state.caught+" 匹"],["倒したボス",state.bosses+" 体"],["開けた宝箱",state.chests+" 個"]]
    .forEach(([a,b])=>body.append(el("div",{class:"row kv"},el("span",{class:"s",text:a}),el("strong",{text:b}))));
  body.append(el("p",{class:"note",text:"出てくるモンスター・ボス・連戦チャレンジの強さはプレイヤーレベルで決まります。プレイヤーレベルは歩く・遊ぶ時間・バトル・捕獲・宝箱で上がります。"}));
  body.append(el("h3",{class:"sect",text:"設定"}));
  body.append(el("div",{class:"btns"},el("button",{class:"btn sub",onclick:()=>{toggleAutoChest();renderSheet();}},"宝箱の自動オープン："+(state.autoChest?"ON":"OFF")+"（Tキー）")));
  if(state.mode==="demo"){body.append(el("h3",{class:"sect",text:"ワープ（おためしモード）"}));
    const order=[["boss","ボス"],["stage","特別ステージ"],["challenge","連戦チャレンジ"],["festival","七夕ステージ"],["night","夜の町"]];
    order.forEach(([k,t])=>{const list=Object.values(SPOTS).filter(s=>s.k===k).sort((a,b)=>distM(pos,a.ll)-distM(pos,b.ll));if(!list.length)return;
      body.append(el("p",{class:"note",text:t+"（近い順）"}));const w=el("div",{class:"warp"});list.forEach(s=>w.append(el("button",{class:"btn sub",onclick:()=>warp(s.ll)},el("span",{text:s.n}),el("small",{text:(s.k==="boss"?SP[s.boss].name:spotLabel(s))+"・"+(distM(pos,s.ll)/1000).toFixed(1)+"km"}))));body.append(w);});}
  body.append(el("h3",{class:"sect",text:"タイプ相性（左が右に強い）"}));
  const ch=el("div",{class:"chart"});Object.keys(STRONG).forEach(t=>ch.append(el("div",{},typeTag(t),el("span",{text:"→"}),...STRONG[t].map(typeTag))));body.append(ch);
  body.append(el("h3",{class:"sect",text:"スロットバトルの遊び方"}));
  body.append(el("p",{class:"note pre",text:"・技とミスが書かれた10マスの輪の上を、光がぐるぐる回ります。「ストップ」（スペースキー）で止めたマスの技を出します。\n・弱い技は2マス、強い技（威力80以上）と変化技は1マス。強い技ほど狙って止めるのがむずかしい。\n・ミスのマスはレベルが上がるほど減ります（Lv10ごとに1つ）。ミスけしゴムを使うと、そのバトルの間ミスが消えます。\n・相手のスロットは自動で止まります。相手の輪（上の色の帯）を見て、強い技のマスを確認しよう。\n・すばやさが高いほうが先に技を出します。ボスのスロットは速く回ります。\n・道具・交代・にげるは今までどおり使えます（相手は行動します）。\n・やけど：毎ターンダメージ＋攻撃ダウン　まひ：ときどき動けない＋素早さ半分　どく：毎ターンダメージ　ねむり：数ターン動けない"}));
  body.append(el("h3",{class:"sect",text:"キーボード操作（パソコン）"}));
  body.append(el("p",{class:"note pre",text:"移動：矢印キー または WASD（Shiftで速く）\nモンスターと戦う：F\n調べる（宝箱・スポット）：スペース / Enter\n宝箱の自動オープン切り替え：T\nバトル：スペースでストップ、Bで道具、Cで交代、Rでにげる、Escでもどる\n画面：Mでマップ、Pでなかま、Gでたまご、Oでショップ、Lできろく"}));
  body.append(el("h3",{class:"sect",text:"地図について"}));
  body.append(el("p",{class:"note",text:"泉中央駅を中心に半径15kmの範囲（赤い点線の円）を、国土地理院のベクトルタイルをもとに再現しています。道路・川・鉄道・建物・地名・神社やお寺の位置は実際の地図どおりです。モンスターは道路の上に出て、神社・お寺・並木道・史跡・公園・川・海・山など場所に合ったモンスターが出ます。商業施設の一部は手で置いたため、位置がおおよそです。"}));
  body.append(el("h3",{class:"sect",text:"モード"}));
  body.append(el("div",{class:"btns"},el("button",{class:"btn sub",onclick:()=>{setMode("gps");closeSheet();}},"GPSモード（外を歩く）"),el("button",{class:"btn sub",onclick:()=>{setMode("demo");closeSheet();}},"おためしモード")));
  body.append(el("h3",{class:"sect",text:"データ"}));
  body.append(el("button",{class:"btn sub",onclick:async()=>{const r=await modal("データを消しますか？",["なかま・たまご・ポイントがすべて消えます。元に戻せません。"],[["消す","yes"],["やめる","no","sub"]]);
    if(r==="yes"){try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem("machimon-save-v1");}catch(e){}location.reload();}}},"最初からやりなおす"));}

/* ---------- キーボード ---------- */
let lastKeyMove=0;
document.addEventListener("keydown",e=>{
  if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
  const k=e.key,kl=k.length===1?k.toLowerCase():k;
  if(modalOpen){const bs=[...$("modal").querySelectorAll(".btns button")];
    if(/^[1-9]$/.test(k)&&bs[+k-1]){e.preventDefault();bs[+k-1].click();}
    else if(k==="Escape"&&bs.length){e.preventDefault();bs[bs.length-1].click();}
    return;}
  if(B){
    if((k===" "||k==="Enter")&&B.mode==="main"){e.preventDefault();turn({k:"slot"});}
    else if(B.busy)return;
    else if(/^[1-4]$/.test(k)&&B.mode!=="main"){const b=$("cmds").querySelector('[data-k="'+k+'"]');if(b&&!b.disabled){e.preventDefault();b.click();}}
    else if(kl==="b"&&B.mode==="main"){B.mode="bag";drawCmds();}
    else if(kl==="c"&&B.mode==="main"){if(partyMons().some((pm,i)=>i!==B.ai&&pm.hp>0)){B.mode="switch";drawCmds();}}
    else if(kl==="r"&&B.mode==="main")turn({k:"run"});
    else if(k==="Escape"&&(B.mode==="bag"||B.mode==="switch")){B.mode="main";drawCmds();}
    return;}
  const dirs={ArrowUp:"n",ArrowDown:"s",ArrowLeft:"w",ArrowRight:"e",w:"n",s:"s",a:"w",d:"e"};
  if(dirs[kl]){e.preventDefault();const now=Date.now();if(now-lastKeyMove<(e.shiftKey?140:110))return;lastKeyMove=now;demoMove(dirs[kl],e.shiftKey);return;}
  if(kl==="f"){e.preventDefault();fightNearest();return;}
  if(kl==="t"){toggleAutoChest();if(sheetTab==="bag")renderSheet();return;}
  if(k===" "||k==="Enter"||kl==="e"){if(document.activeElement&&document.activeElement.tagName==="BUTTON"&&kl!=="e")return;e.preventDefault();interactNearest();return;}
  if(k==="Escape"){closeSheet();return;}
  const tabs={m:"map",p:"party",g:"eggs",o:"shop",l:"bag"};if(tabs[kl])openTab(tabs[kl]);
});

/* ---------- 起動 ---------- */
async function boot(){
  if(typeof L==="undefined"){document.body.append(el("p",{style:"padding:20px",text:"地図ライブラリを読み込めませんでした。通信状態を確認して再読み込みしてください。"}));return;}
  state.mons.forEach(m=>{fixHp(m);if(!m.moves)m.moves=movesAt(m.sp,m.lv);m.moves=m.moves.map(x=>({id:x.id}));m.st=null;});
  pos=state.demoPos||AREA.center;buildSpots();initMap();renderHud();updateSpotMarkers();
  if(!state.mode){
    const r=await modal("マチモンへようこそ",[el("img",{class:"art",src:px12(EGG_PX,EGG.starter.pal,10),alt:""}),"舞台は仙台市泉区。最初のたまごをもらいました。100歩あるくと かえります。","外を歩いて遊ぶならGPSモード、パソコンや家で試すならおためしモード（矢印キーやボタンで移動）を選んでください。"],[["GPSモード","gps"],["おためしモード","demo","sub"]]);
    setMode(r);
  }else setMode(state.mode);
  state.eggs.forEach(e=>{if(e.prog>=EGG[e.tier].need&&!hatchQueue.includes(e.id))hatchQueue.push(e.id);});if(hatchQueue.length)runHatch();
  window.__machimon={state:()=>state,map:()=>map,SPOTS,warp,battle:()=>B,plv,markers:()=>markers};
}
boot();
})();
