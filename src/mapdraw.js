/* ===================== 地図の描画と場所の判定 =====================
   gsimap.js（国土地理院ベクトルタイルを加工したデータ）から、
   ・Leaflet の地図タイルをその場で描く
   ・「ここは神社の近く？川沿い？山の中？」を調べる
   ・モンスターが出る道路上の点を作る */
const GMAP=(function(){
const Z=GSI.z, U=4096/GSI.q, N=2**Z;
const lng2x=l=>(l+180)/360*N;
const lat2y=a=>{const r=a*Math.PI/180;return (1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*N;};
const x2lng=x=>x/N*360-180;
const y2lat=y=>{const n=Math.PI*(1-2*y/N);return Math.atan(Math.sinh(n))*180/Math.PI;};
function b64(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function rv(u,st){let n=0,m=1,b;do{b=u[st.i++];n+=(b&127)*m;m*=128;}while(b&128);return n%2?-(n+1)/2:n/2;}
function readRing(u,st,bb){const n=rv(u,st),p=new Int16Array(n*2);let x=0,y=0;
  for(let k=0;k<n;k++){x+=rv(u,st);y+=rv(u,st);p[2*k]=x;p[2*k+1]=y;if(x<bb[0])bb[0]=x;if(x>bb[2])bb[2]=x;if(y<bb[1])bb[1]=y;if(y>bb[3])bb[3]=y;}return p;}
function decLines(s){const o=[];if(!s)return o;const u=b64(s),st={i:0};
  while(st.i<u.length){const c=rv(u,st),bb=[1e9,1e9,-1e9,-1e9];const p=readRing(u,st,bb);o.push({c,p,bb});}return o;}
function decPolys(s){const o=[];if(!s)return o;const u=b64(s),st={i:0};
  while(st.i<u.length){const c=rv(u,st),nr=rv(u,st),bb=[1e9,1e9,-1e9,-1e9],rings=[];for(let r=0;r<nr;r++)rings.push(readRing(u,st,bb));o.push({c,rings,bb});}return o;}
const cache=new Map();
function tile(tx,ty){const k=tx+"_"+ty;if(cache.has(k))return cache.get(k);const r=GSI.tiles[k];let t=null;
  if(r)t={tx,ty,r:decLines(r.r),l:decLines(r.l),v:decLines(r.v),c:decLines(r.c),w:decPolys(r.w),b:decPolys(r.b),e:b64(r.e)};
  cache.set(k,t);return t;}
const hasTile=(tx,ty)=>!!GSI.tiles[tx+"_"+ty];
function toTile(ll){const x=lng2x(ll[1]),y=lat2y(ll[0]),tx=Math.floor(x),ty=Math.floor(y);return {tx,ty,ux:(x-tx)*U,uy:(y-ty)*U};}
const unitLL=(tx,ty,ux,uy)=>[y2lat(ty+uy/U),x2lng(tx+ux/U)];
const mPerUnit=lat=>40075016*Math.cos(lat*Math.PI/180)/N/U;
function inArea(ll){const t=toTile(ll);return hasTile(t.tx,t.ty);}
function dist(a,b){const R=6371000,r=Math.PI/180,dLa=(b[0]-a[0])*r,dLn=(b[1]-a[1])*r;const x=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLn/2)**2;return 2*R*Math.asin(Math.sqrt(x));}

/* ---- 注記（地名）と記号（神社・寺） ---- */
const LBL={},SYM={};
const bucket=(store,ll,item)=>{const t=toTile(ll),k=t.tx+"_"+t.ty;(store[k]=store[k]||[]).push(item);};
GSI.labels.forEach(l=>{const o={n:l[0],ll:[l[1],l[2]],cat:l[3]};bucket(LBL,o.ll,o);});
GSI.syms.forEach(s=>{const o={k:s[0],ll:[s[1],s[2]]};bucket(SYM,o.ll,o);});
const BIGPARK_R=/森林公園|総合運動公園|七北田公園|水の森|榴岡|西公園|青葉山公園|宮城野原|海岸公園|加瀬沼|与兵衛沼|大亀山|中央公園|野草園|伊保石/;
const PARKS=GSI.labels.filter(l=>l[3]==="park").map(l=>({n:l[0],ll:[l[1],l[2]],r:BIGPARK_R.test(l[0])?320:130}));
function around(store,ll){const t=toTile(ll),o=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const a=store[(t.tx+dx)+"_"+(t.ty+dy)];if(a)o.push(...a);}return o;}
function nearSym(ll,k,m){return around(SYM,ll).some(s=>s.k===k&&dist(ll,s.ll)<m);}
function nearLabel(ll,test,m){return around(LBL,ll).some(l=>test(l)&&dist(ll,l.ll)<m);}
function inPark(ll){return PARKS.some(p=>Math.abs(p.ll[0]-ll[0])<.004&&dist(ll,p.ll)<p.r);}
function segD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy;let t=l?((px-ax)*dx+(py-ay)*dy)/l:0;t=Math.max(0,Math.min(1,t));const x=ax+t*dx-px,y=ay+t*dy-py;return Math.sqrt(x*x+y*y);}
function nearLines(ll,key,m){const t=toTile(ll),T=tile(t.tx,t.ty);if(!T)return false;const lim=m/mPerUnit(ll[0]);
  for(const f of T[key]){const b=f.bb;if(t.ux<b[0]-lim||t.ux>b[2]+lim||t.uy<b[1]-lim||t.uy>b[3]+lim)continue;const p=f.p;
    for(let i=2;i<p.length;i+=2)if(segD(t.ux,t.uy,p[i-2],p[i-1],p[i],p[i+1])<lim)return true;}return false;}
function elevation(ll){const t=toTile(ll),T=tile(t.tx,t.ty);if(!T)return 0;const gx=Math.min(15,Math.max(0,Math.floor(t.ux/U*16))),gy=Math.min(15,Math.max(0,Math.floor(t.uy/U*16)));return T.e[gy*16+gx]*4;}
function habitat(ll){
  if(!inArea(ll))return "field";
  if(nearSym(ll,"s",70))return "shrine";
  if(nearSym(ll,"t",55))return "temple";
  if(nearLabel(ll,l=>l.cat==="hist",220))return "historic";
  if(nearLabel(ll,l=>l.cat==="road"&&/通$/.test(l.n),260))return "avenue";
  if(inPark(ll))return "park";
  if(nearLines(ll,"c",250))return "sea";
  if(nearLines(ll,"v",70))return "water";
  if(elevation(ll)>=150)return "mountain";
  if(nearLabel(ll,l=>l.cat==="sta",380)||nearLabel(ll,l=>/office|hall|museum/.test(l.cat),220))return "town";
  return "road";}
/* 道路の上に約stepメートルおきに点を置く（高速道路とトンネルは除く） */
function roadPoints(tx,ty,stepM){const T=tile(tx,ty);if(!T)return [];const out=[],lat=y2lat(ty+.5),step=stepM/mPerUnit(lat);
  for(const f of T.r){const cls=f.c>>1,tun=f.c&1;if(cls===0||tun)continue;const p=f.p;let carry=step*.5;
    for(let i=2;i<p.length;i+=2){const ax=p[i-2],ay=p[i-1],bx=p[i],by=p[i+1],L=Math.hypot(bx-ax,by-ay);let d=carry;
      while(d<L){const x=ax+(bx-ax)*d/L,y=ay+(by-ay)*d/L;if(x>=0&&y>=0&&x<U&&y<U)out.push(unitLL(tx,ty,x,y));d+=step;}carry=d-L;}}
  return out;}

/* ---- 描画 ---- */
const ELEV=[[0,[240,237,227]],[25,[236,238,224]],[80,[226,234,212]],[200,[208,226,190]],[400,[190,214,170]],[700,[172,200,152]],[1100,[160,188,146]]];
function elevRGB(m){for(let i=1;i<ELEV.length;i++){if(m<=ELEV[i][0]){const [a,ca]=ELEV[i-1],[b,cb]=ELEV[i],t=(m-a)/(b-a);return ca.map((v,j)=>Math.round(v+(cb[j]-v)*t));}}return ELEV[ELEV.length-1][1];}
const elevImgs=new Map();
function elevImg(T){const k=T.tx+"_"+T.ty;if(elevImgs.has(k))return elevImgs.get(k);const cv=document.createElement("canvas");cv.width=cv.height=16;const g=cv.getContext("2d"),id=g.createImageData(16,16);
  for(let i=0;i<256;i++){const c=elevRGB(T.e[i]*4);id.data[i*4]=c[0];id.data[i*4+1]=c[1];id.data[i*4+2]=c[2];id.data[i*4+3]=255;}g.putImageData(id,0,0);elevImgs.set(k,cv);return cv;}
const RW=[7,7,6,5.5,4,3,1.4];
const RFILL=["#86c37f","#f2b15f","#f5d978","#ffffff","#ffffff","#ffffff","#b5ad9c"];
let skipNames=new Set();
function labelStyle(cat,z){
  switch(cat){
    case"sta":return z>=13?{f:"bold 12px",c:"#1c2738"}:null;
    case"mtn":return z>=12?{f:"bold 11px",c:"#6e5230",pre:"▲"}:null;
    case"river":case"pond":case"dam":case"sea":return z>=14?{f:"11px",c:"#2468b8"}:null;
    case"isle":case"place":return z>=14?{f:"11px",c:"#555"}:null;
    case"area":return z>=15?{f:z>=16?"12px":"11px",c:"#7a7468"}:null;
    case"park":return z>=14?{f:"bold 11px",c:"#2e6a2e"}:null;
    case"shrine":return z>=15?{f:"bold 11px",c:"#a0301e"}:null;
    case"temple":return z>=15?{f:"11px",c:"#6a4a2a"}:null;
    case"road":return z>=15?{f:"bold 11px",c:"#8a6a3a"}:null;
    case"hist":case"zoo":case"museum":case"hall":case"univ":case"office":case"fac":case"ic":return z>=16?{f:"11px",c:"#4a5260"}:null;
  }return null;}
function areaName(n){return n.replace(/（([一二三四五六七八九十]+)）$/,"$1丁目");}
function drawTile(ctx,c,S){
  const z=c.z,k=2**(z-Z),R=S/256;
  ctx.fillStyle="#dedad0";ctx.fillRect(0,0,S,S);
  const X0=c.x/k,X1=(c.x+1)/k,Y0=c.y/k,Y1=(c.y+1)/k;
  const tiles=[];for(let tx=Math.floor(X0);tx<Math.ceil(X1);tx++)for(let ty=Math.floor(Y0);ty<Math.ceil(Y1);ty++){const T=tile(tx,ty);if(T)tiles.push(T);}
  const wf=2**((z-16)*.75);
  for(const T of tiles){
    const a=k*S/U,e=(T.tx*k-c.x)*S,f=(T.ty*k-c.y)*S;
    const u0=(X0-T.tx)*U-30,u1=(X1-T.tx)*U+30,v0=(Y0-T.ty)*U-30,v1=(Y1-T.ty)*U+30;
    const vis=b=>!(b[2]<u0||b[0]>u1||b[3]<v0||b[1]>v1);
    ctx.save();ctx.beginPath();ctx.rect(e,f,U*a,U*a);ctx.clip();
    ctx.imageSmoothingEnabled=true;ctx.drawImage(elevImg(T),e-U*a/32,f-U*a/32,U*a*17/16,U*a*17/16);
    ctx.setTransform(a,0,0,a,e,f);
    // 公園（名前の位置を中心に緑の円）
    const mpu=mPerUnit(y2lat(T.ty+.5));ctx.fillStyle="rgba(150,200,120,.45)";
    for(const p of PARKS){const tt=toTile(p.ll);const ux=(tt.tx-T.tx)*U+tt.ux,uy=(tt.ty-T.ty)*U+tt.uy,r=p.r/mpu;if(ux+r<u0||ux-r>u1||uy+r<v0||uy-r>v1)continue;ctx.beginPath();ctx.arc(ux,uy,r,0,Math.PI*2);ctx.fill();}
    // 水面
    ctx.fillStyle="#a9d2f0";ctx.beginPath();for(const w of T.w){if(!vis(w.bb))continue;for(const p of w.rings){ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();}}ctx.fill("evenodd");
    // 建物
    if(z>=15){ctx.fillStyle="#e3dccd";ctx.strokeStyle="#d2c9b6";ctx.lineWidth=.6/a;ctx.beginPath();for(const w of T.b){if(!vis(w.bb))continue;for(const p of w.rings){ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);ctx.closePath();}}ctx.fill();ctx.stroke();}
    ctx.lineCap="round";ctx.lineJoin="round";
    // 川・海岸線
    ctx.strokeStyle="#8cc3ea";ctx.lineWidth=Math.max(1,2.2*wf)*R/a;ctx.beginPath();for(const l of T.v.concat(T.c)){if(!vis(l.bb))continue;const p=l.p;ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);}ctx.stroke();
    // 道路
    const minCls=z>=15?6:z>=14?5:z>=13?4:z>=12?3:2;
    const groups=[[],[],[],[],[],[],[]],tun=[[],[],[],[],[],[],[]];
    for(const r of T.r){const cl=r.c>>1;if(cl>minCls||!vis(r.bb))continue;(r.c&1?tun:groups)[cl].push(r);}
    const path=list=>{ctx.beginPath();for(const r of list){const p=r.p;ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);}};
    for(let cl=5;cl>=0;cl--){if(!groups[cl].length)continue;path(groups[cl]);ctx.strokeStyle=cl<=2?"#b39a6a":"#c4bcaa";ctx.lineWidth=(Math.max(1.2,RW[cl]*wf)+1.6)*R/a;ctx.stroke();}
    if(groups[6].length){path(groups[6]);ctx.setLineDash([3*R/a,2*R/a]);ctx.strokeStyle=RFILL[6];ctx.lineWidth=Math.max(.8,RW[6]*wf)*R/a;ctx.stroke();ctx.setLineDash([]);}
    for(let cl=5;cl>=0;cl--){if(!groups[cl].length)continue;path(groups[cl]);ctx.strokeStyle=RFILL[cl];ctx.lineWidth=Math.max(1.2,RW[cl]*wf)*R/a;ctx.stroke();}
    for(let cl=0;cl<=5;cl++){if(!tun[cl].length)continue;path(tun[cl]);ctx.setLineDash([4*R/a,3*R/a]);ctx.strokeStyle="#a59c8a";ctx.lineWidth=Math.max(1,RW[cl]*wf*.6)*R/a;ctx.stroke();ctx.setLineDash([]);}
    // 鉄道
    for(const l of T.l){if(!vis(l.bb))continue;const p=l.p,under=l.c&1,shin=l.c&2,sub=l.c&4;ctx.beginPath();ctx.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)ctx.lineTo(p[i],p[i+1]);
      if(under||sub){ctx.setLineDash([5*R/a,4*R/a]);ctx.strokeStyle=sub?"#3c9a4a":"#6a6a6a";ctx.lineWidth=2.2*R/a;ctx.stroke();ctx.setLineDash([]);}
      else{ctx.strokeStyle=shin?"#3a5a9a":"#4a4a4a";ctx.lineWidth=(shin?3.4:3)*R/a;ctx.stroke();ctx.setLineDash([6*R/a,6*R/a]);ctx.strokeStyle="#fff";ctx.lineWidth=1.6*R/a;ctx.stroke();ctx.setLineDash([]);}}
    ctx.restore();
  }
  // 神社・寺の記号
  ctx.setTransform(1,0,0,1,0,0);
  const px=ll=>[(lng2x(ll[1])*k-c.x)*S,(lat2y(ll[0])*k-c.y)*S];
  if(z>=15){const cx=X0+(X1-X0)/2,cy=Y0+(Y1-Y0)/2;for(const s of around(SYM,[y2lat(cy),x2lng(cx)])){const [x,y]=px(s.ll);if(x<-20||y<-20||x>S+20||y>S+20)continue;
    if(s.k==="s"){ctx.fillStyle="#d9381e";const w=5*R;ctx.fillRect(x-w*1.4,y-w*1.2,w*2.8,w*.45);ctx.fillRect(x-w*1.1,y-w*.55,w*2.2,w*.35);ctx.fillRect(x-w*.9,y-w*1.2,w*.4,w*2.3);ctx.fillRect(x+w*.5,y-w*1.2,w*.4,w*2.3);}
    else{ctx.font=(12*R)+"px sans-serif";ctx.fillStyle="#6a4a2a";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("卍",x,y);}}}
  // 文字
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  const cx=X0+(X1-X0)/2,cy=Y0+(Y1-Y0)/2,src=k>=1?around(LBL,[y2lat(cy),x2lng(cx)]):GSI.labels.map(l=>({n:l[0],ll:[l[1],l[2]],cat:l[3]}));
  for(const l of src){const st=labelStyle(l.cat,z);if(!st||skipNames.has(l.n))continue;const [x,y]=px(l.ll);if(x<-160||y<-30||x>S+160||y>S+30)continue;
    const t=(st.pre||"")+(l.cat==="area"?areaName(l.n):l.n);ctx.font=st.f.replace(/(\d+)px/,(m,n)=>(n*R)+"px")+" 'Zen Maru Gothic',sans-serif";
    ctx.strokeStyle="rgba(255,255,255,.92)";ctx.lineWidth=3.2*R;ctx.strokeText(t,x,y+(l.cat==="shrine"||l.cat==="temple"?11*R:0));ctx.fillStyle=st.c;ctx.fillText(t,x,y+(l.cat==="shrine"||l.cat==="temple"?11*R:0));}
}
function layer(){
  const Lyr=L.GridLayer.extend({createTile(c){const cv=document.createElement("canvas"),r=Math.min(2,Math.max(1,Math.round(window.devicePixelRatio||1)));cv.width=cv.height=256*r;
    try{drawTile(cv.getContext("2d"),c,256*r);}catch(e){console.error(e);}return cv;}});
  return new Lyr({tileSize:256,minZoom:11,maxZoom:19,updateWhenZooming:false,keepBuffer:2,attribution:'出典：<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院ベクトルタイル</a>を加工して作成'});}
return {tile,toTile,unitLL,inArea,habitat,roadPoints,layer,elevation,setSkip:s=>{skipNames=s;},labels:()=>GSI.labels,syms:()=>GSI.syms,dist};
})();
