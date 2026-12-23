const fs=require('fs'),{VectorTile}=require('@mapbox/vector-tile'),Pbf=require('pbf');
const Z=14,Q=4; // 4096 -> 1024
const OUT=process.argv[2];
function zz(n){return n>=0?n*2:-n*2-1;}
function varint(arr,n){n=zz(n);while(n>=128){arr.push((n&127)|128);n=Math.floor(n/128);}arr.push(n);}
function dp(pts,eps){if(pts.length<3)return pts;let md=0,mi=0;const [ax,ay]=pts[0],[bx,by]=pts[pts.length-1];const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy)||1;
 for(let i=1;i<pts.length-1;i++){const d=Math.abs(dy*pts[i][0]-dx*pts[i][1]+bx*ay-by*ax)/L;if(d>md){md=d;mi=i;}}
 if(md>eps){const a=dp(pts.slice(0,mi+1),eps),b=dp(pts.slice(mi),eps);return a.slice(0,-1).concat(b);}return [pts[0],pts[pts.length-1]];}
function q(g){return g.map(p=>[Math.round(p.x/Q),Math.round(p.y/Q)]);}
function uniq(p){const o=[];for(const a of p){const l=o[o.length-1];if(!l||l[0]!==a[0]||l[1]!==a[1])o.push(a);}return o;}
function t2ll(x,y,px,py){const n=2**Z;const lng=(x+px/4096)/n*360-180;const yy=Math.PI*(1-2*(y+py/4096)/n);return [Math.atan(Math.sinh(yy))*180/Math.PI,lng];}
const tiles={},labels=[],syms=[],sizes={};
const LABEL_CATS={210:"area",312:"mtn",321:"pond",322:"river",411:"road",412:"ic",422:"sta",531:"fac",532:"hist",534:"park",870:"park",651:"zoo",661:"shrine",662:"temple",673:"hall",889:"museum",881:"office",631:"univ",521:"dam",352:"isle",332:"place",831:"place",341:"sea"};
for(const f of fs.readdirSync('z14')){const b=fs.readFileSync('z14/'+f);if(!b.length)continue;const [x,y]=f.replace('.pbf','').split('_').map(Number);
 const t=new VectorTile(new Pbf(b));const bytes={};const put=(k,arr)=>{(bytes[k]=bytes[k]||[]).push(...arr);};
 const line=(code,cls,geom,eps)=>{for(const ring of geom){let p=uniq(q(ring));p=dp(p,eps);if(p.length<2)continue;const a=[];varint(a,cls);varint(a,p.length);let lx=0,ly=0;for(const [px,py] of p){varint(a,px-lx);varint(a,py-ly);lx=px;ly=py;}put(code,a);}};
 const poly=(code,cls,geom,eps,minA)=>{const rings=[];for(const ring of geom){let p=uniq(q(ring));if(p.length>4){const m=Math.floor(p.length/2);p=dp(p.slice(0,m+1),eps).slice(0,-1).concat(dp(p.slice(m),eps));}if(p.length<4)continue;let A=0;for(let i=0,j=p.length-1;i<p.length;j=i++)A+=(p[j][0]+p[i][0])*(p[j][1]-p[i][1]);if(Math.abs(A/2)<minA)continue;rings.push(p);}
   if(!rings.length)return;const a=[];varint(a,cls);varint(a,rings.length);for(const p of rings){varint(a,p.length);let lx=0,ly=0;for(const [px,py] of p){varint(a,px-lx);varint(a,py-ly);lx=px;ly=py;}}put(code,a);};
 const L=t.layers;
 if(L.road)for(let i=0;i<L.road.length;i++){const ft=L.road.feature(i),p=ft.properties;let c;
   if(p.rdCtg===3||p.motorway===1)c=0;else if(p.ftCode>=2721)c=6;else if(p.rdCtg===0)c=1;else if(p.rdCtg===1)c=2;else if(p.rnkWidth>=3)c=3;else if(p.rnkWidth===2)c=4;else if(p.rnkWidth===1)c=5;else c=6;
   const tun=p.ftCode===2711||p.ftCode===2713||p.ftCode===2714?1:0; line('r',c*2+tun,ft.loadGeometry(),1);}
 if(L.railway)for(let i=0;i<L.railway.length;i++){const ft=L.railway.feature(i),p=ft.properties;const sub=String(p.rtCode).startsWith('40206')||String(p.rtCode).startsWith('40205')?1:0;
   const shink=String(p.rtCode).startsWith('40201')?2:0;line('l',(p.railState===3||p.railState===2?1:0)+ (shink?2:0)+(sub?4:0),ft.loadGeometry(),1);}
 if(L.river)for(let i=0;i<L.river.length;i++){const ft=L.river.feature(i),p=ft.properties;if(p.ftCode===5301||p.ftCode===5302)line('v',0,ft.loadGeometry(),1.5);}
 if(L.waterarea)for(let i=0;i<L.waterarea.length;i++){const ft=L.waterarea.feature(i);poly('w',0,ft.loadGeometry(),1,4);}
 if(L.lake)for(let i=0;i<L.lake.length;i++){const ft=L.lake.feature(i);line('v',1,ft.loadGeometry(),1);}
 if(L.building)for(let i=0;i<L.building.length;i++){const ft=L.building.feature(i);if(ft.type===3)poly('b',0,ft.loadGeometry(),1,6);}
 if(L.coastline)for(let i=0;i<L.coastline.length;i++){line('c',0,L.coastline.feature(i).loadGeometry(),1);}
 // elevation grid 16x16
 const G=16,sum=new Float64Array(G*G),cnt=new Float64Array(G*G);
 const addE=(px,py,a)=>{const gx=Math.floor(px/4096*G),gy=Math.floor(py/4096*G);if(gx<0||gy<0||gx>=G||gy>=G)return;sum[gy*G+gx]+=a;cnt[gy*G+gx]++;};
 if(L.contour)for(let i=0;i<L.contour.length;i++){const ft=L.contour.feature(i);const a=ft.properties.alti;for(const r of ft.loadGeometry())for(const pt of r)addE(pt.x,pt.y,a);}
 if(L.elevation)for(let i=0;i<L.elevation.length;i++){const ft=L.elevation.feature(i);const a=ft.properties.alti;for(const r of ft.loadGeometry())for(const pt of r)for(let k=0;k<20;k++)addE(pt.x,pt.y,a);}
 let ev=new Array(G*G).fill(null);for(let i=0;i<G*G;i++)if(cnt[i])ev[i]=sum[i]/cnt[i];
 for(let it=0;it<20&&ev.some(v=>v==null);it++){const nv=ev.slice();for(let yy=0;yy<G;yy++)for(let xx=0;xx<G;xx++){if(ev[yy*G+xx]!=null)continue;let s=0,c=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const X=xx+dx,Y=yy+dy;if(X>=0&&Y>=0&&X<G&&Y<G&&ev[Y*G+X]!=null){s+=ev[Y*G+X];c++;}}if(c)nv[yy*G+xx]=s/c;}ev=nv;}
 const eb=Buffer.from(ev.map(v=>Math.max(0,Math.min(255,Math.round((v||0)/4)))));
 const rec={e:eb.toString('base64')};for(const k in bytes){rec[k]=Buffer.from(bytes[k]).toString('base64');sizes[k]=(sizes[k]||0)+rec[k].length;}
 tiles[x+'_'+y]=rec;
 if(L.label)for(let i=0;i<L.label.length;i++){const ft=L.label.feature(i),p=ft.properties;const cat=LABEL_CATS[p.annoCtg];if(!cat||!p.knj)continue;const g=ft.loadGeometry()[0][0];if(g.x<0||g.y<0||g.x>4096||g.y>4096)continue;const ll=t2ll(x,y,g.x,g.y);labels.push([p.knj,+ll[0].toFixed(5),+ll[1].toFixed(5),cat,p.arrngAgl?Math.round(p.arrngAgl):0]);}
 if(L.symbol)for(let i=0;i<L.symbol.length;i++){const ft=L.symbol.feature(i),p=ft.properties;const k=p.ftCode===3231?"s":p.ftCode===3232?"t":null;if(!k)continue;const g=ft.loadGeometry()[0][0];if(g.x<0||g.y<0||g.x>4096||g.y>4096)continue;const ll=t2ll(x,y,g.x,g.y);syms.push([k,+ll[0].toFixed(5),+ll[1].toFixed(5)]);}
}
// dedupe labels (same name within 400m)
const dl=[];for(const l of labels){if(dl.some(o=>o[0]===l[0]&&Math.abs(o[1]-l[1])<.004&&Math.abs(o[2]-l[2])<.005))continue;dl.push(l);}
const ds=[];for(const s of syms){if(ds.some(o=>o[0]===s[0]&&Math.abs(o[1]-s[1])<.0002&&Math.abs(o[2]-s[2])<.0002))continue;ds.push(s);}
const js="/* 出典：国土地理院ベクトルタイル（地理院地図Vector）を加工して作成 */\nconst GSI={z:14,q:"+Q+",tiles:"+JSON.stringify(tiles)+",labels:"+JSON.stringify(dl)+",syms:"+JSON.stringify(ds)+"};\n";
fs.writeFileSync(OUT,js);console.log('sizes',sizes,'labels',dl.length,'syms',ds.length,'total',js.length);
