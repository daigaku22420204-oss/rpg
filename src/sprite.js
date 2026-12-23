/* ===================== ドット絵ジェネレーター =====================
   24x24 のマスに「体・背中の部品・前の部品・顔」を重ね、最後に輪郭線を付ける。 */
const SPR_N=24;
const _E=(cx,cy,rx,ry)=>(u,v)=>((u-cx)/rx)**2+((v-cy)/ry)**2<=1;
const _R=(x0,y0,x1,y1)=>(u,v)=>u>=x0&&u<=x1&&v>=y0&&v<=y1;
const _T=(ax,ay,bx,by,cx,cy)=>(u,v)=>{const d=(bx-ax)*(v-ay)-(by-ay)*(u-ax),e=(cx-bx)*(v-by)-(cy-by)*(u-bx),f=(ax-cx)*(v-cy)-(ay-cy)*(u-cx);return(d>=0&&e>=0&&f>=0)||(d<=0&&e<=0&&f<=0);};
const GOLD="#f2c230";
function bodyParts(b){
  switch(b){
    case"round":return{L:[[_E(.5,.64,.3,.27),"a"]],top:.37,face:[.5,.6]};
    case"drop":return{L:[[_E(.5,.67,.27,.24),"a"],[_T(.5,.2,.29,.6,.71,.6),"a"]],top:.22,face:[.5,.66]};
    case"box":return{L:[[_R(.27,.3,.73,.88),"a"]],top:.3,face:[.5,.55]};
    case"tall":return{L:[[_E(.5,.58,.22,.33),"a"]],top:.25,face:[.5,.45]};
    case"wide":return{L:[[_E(.5,.7,.38,.2),"a"]],top:.5,face:[.5,.66]};
    case"bird":return{L:[[_E(.5,.6,.26,.26),"a"]],top:.34,face:[.5,.54],beak:true};
    case"pole":return{L:[[_R(.43,.08,.57,.92),"b"],[_R(.2,.18,.8,.24),"b"],[_E(.5,.5,.17,.16),"a"]],top:.08,face:[.5,.5]};
    case"lantern":return{L:[[_R(.39,.15,.61,.23),"b"],[_E(.5,.56,.28,.31),"a"],[_R(.39,.85,.61,.92),"b"]],top:.18,face:[.5,.56]};
    case"bag":return{L:[[_E(.38,.33,.06,.09),"b"],[_E(.62,.33,.06,.09),"b"],[_E(.5,.63,.27,.26),"a"]],top:.36,face:[.5,.62]};
    case"disk":return{L:[[_E(.5,.68,.37,.22),"a"]],top:.46,face:[.5,.64]};
    case"rock":return{L:[[_E(.5,.67,.34,.24),"a"],[_T(.28,.55,.4,.34,.54,.55),"a"],[_T(.48,.52,.63,.38,.78,.6),"a"]],top:.36,face:[.5,.66]};
    case"whale":return{L:[[_E(.46,.65,.36,.24),"a"],[_T(.76,.62,.96,.42,.96,.78),"a"]],top:.41,face:[.36,.62]};
    case"tree":return{L:[[_R(.41,.6,.59,.92),"a"],[_E(.5,.38,.36,.28),"c"],[_E(.32,.46,.14,.1),"c"],[_E(.68,.46,.14,.1),"c"]],top:.1,face:[.5,.74]};
    case"vend":return{L:[[_R(.27,.12,.73,.92),"a"],[_R(.33,.2,.67,.44),"c"],[_R(.36,.8,.64,.85),"b"]],top:.12,face:[.5,.6]};
    case"signal":return{L:[[_R(.45,.5,.55,.92),"b"],[_R(.24,.14,.76,.5),"b"],[_E(.36,.3,.06,.07),"#e2572b"],[_E(.5,.3,.06,.07),GOLD],[_E(.64,.3,.06,.07),"#3fae6a"],[_R(.3,.36,.7,.47),"a"]],top:.14,face:[.5,.42]};
    case"phone":return{L:[[_R(.31,.12,.69,.92),"a"],[_R(.35,.2,.65,.78),"c"],[_R(.45,.83,.55,.86),"b"]],top:.12,face:[.5,.48]};
    case"kite":return{L:[[_T(.5,.14,.2,.5,.8,.5),"a"],[_T(.5,.86,.2,.5,.8,.5),"a"],[_R(.49,.14,.51,.86),"b"],[_R(.24,.49,.76,.51),"b"]],top:.14,face:[.5,.46]};
    case"kokeshi":return{L:[[_R(.36,.5,.64,.92),"b"],[_E(.5,.92,.17,.04),"b"],[_E(.5,.34,.2,.18),"a"],[_T(.3,.3,.5,.14,.7,.3),"c"],[_E(.5,.2,.16,.08),"c"]],top:.14,face:[.5,.38]};
    case"haniwa":return{L:[[_R(.32,.24,.68,.9),"a"],[_E(.5,.24,.18,.09),"a"],[_E(.2,.52,.07,.12),"a"],[_E(.8,.44,.07,.12),"a"],[_R(.3,.86,.7,.92),"b"]],top:.16,face:[.5,.4]};
    case"bell":return{L:[[_E(.5,.2,.07,.06),"b"],[_T(.5,.22,.2,.82,.8,.82),"a"],[_E(.5,.52,.25,.26),"a"],[_R(.18,.8,.82,.86),"b"],[_E(.5,.9,.05,.04),"c"]],top:.16,face:[.5,.56]};
    case"fan":return{L:[[_T(.5,.88,.1,.3,.9,.3),"a"],[_E(.5,.32,.4,.17),"a"],[_R(.48,.84,.52,.97),"b"],[_R(.49,.2,.51,.36),"c"]],top:.16,face:[.5,.46]};
    case"castle":return{L:[[_R(.22,.52,.78,.92),"a"],[_R(.3,.32,.7,.54),"a"],[_T(.14,.54,.5,.38,.86,.54),"b"],[_T(.22,.34,.5,.18,.78,.34),"b"],[_R(.44,.76,.56,.92),"b"]],top:.18,face:[.5,.44]};
    case"cloud":return{L:[[_E(.5,.6,.3,.2),"a"],[_E(.36,.5,.14,.13),"a"],[_E(.6,.46,.16,.15),"a"]],top:.32,face:[.5,.6]};
  }
}
function featureLayers(name,t,face){
  const [fx,fy]=face;
  switch(name){
    case"flame":return[[_T(.5,t-.2,.36,t+.07,.64,t+.07),"b"],[_T(.5,t-.1,.42,t+.07,.58,t+.07),"c"]];
    case"mane":return[[_E(.5,fy+.02,.4,.37),"b"],[_T(.18,fy-.1,.06,fy+.1,.22,fy+.2),"b"],[_T(.82,fy-.1,.94,fy+.1,.78,fy+.2),"b"]];
    case"ears":return[[_T(.31,t-.1,.26,t+.12,.42,t+.08),"a"],[_T(.69,t-.1,.58,t+.08,.74,t+.12),"a"]];
    case"leaf":return[[_R(.49,t-.06,.52,t+.03),"b"],[_E(.41,t-.07,.09,.05),"b"],[_E(.6,t-.07,.09,.05),"b"]];
    case"flower":return[[_E(.5,t-.06,.07,.06),"c"],[_E(.4,t-.05,.07,.06),"b"],[_E(.6,t-.05,.07,.06),"b"],[_E(.5,t-.14,.07,.06),"b"]];
    case"horns":return[[_T(.33,t-.13,.29,t+.07,.4,t+.05),"c"],[_T(.67,t-.13,.6,t+.05,.71,t+.07),"c"]];
    case"bolt":return[[_T(.4,t-.2,.36,t+.04,.48,t+.02),"b"],[_T(.6,t-.2,.52,t+.02,.64,t+.04),"b"],[_T(.5,t-.14,.46,t+.03,.54,t+.03),"c"]];
    case"antenna":return[[_R(.4,t-.12,.42,t+.03),"k"],[_R(.58,t-.12,.6,t+.03),"k"],[_E(.41,t-.13,.03,.03),"c"],[_E(.59,t-.13,.03,.03),"c"]];
    case"wings":return[[_T(.27,.56,.04,.4,.18,.78),"b"],[_T(.73,.56,.96,.4,.82,.78),"b"]];
    case"fins":return[[_T(.3,.62,.1,.54,.24,.8),"b"],[_T(.7,.62,.9,.54,.76,.8),"b"]];
    case"tail":return[[_E(.82,.76,.09,.06),"b"],[_E(.88,.66,.05,.08),"b"]];
    case"spout":return[[_R(.44,t-.08,.48,t+.02),"b"],[_E(.4,t-.1,.06,.04),"b"],[_E(.52,t-.12,.06,.04),"b"]];
    case"handle":return[[_R(.47,t-.1,.53,t+.02),"b"],[_R(.36,t-.12,.64,t-.07),"b"]];
    case"streamers":return[[_R(.2,.5,.27,.97),"b"],[_R(.73,.5,.8,.97),"c"],[_R(.3,.7,.36,.99),"c"],[_R(.64,.7,.7,.99),"b"]];
    case"star":return[[_T(.5,t-.2,.43,t-.07,.57,t-.07),GOLD],[_T(.5,t+.02,.43,t-.07,.57,t-.07),GOLD],[_T(.38,t-.09,.62,t-.09,.5,t-.03),GOLD]];
    case"peak":return[[_T(.4,t-.2,.26,t+.08,.54,t+.08),"b"],[_T(.4,t-.2,.35,t-.08,.45,t-.08),"c"],[_T(.64,t-.12,.52,t+.08,.78,t+.08),"b"],[_T(.64,t-.12,.6,t-.04,.68,t-.04),"c"]];
    case"belly":return[[_E(fx,fy+.12,.14,.09),"c"]];
    case"feet":return[[_E(.38,.9,.07,.04),"b"],[_E(.62,.9,.07,.04),"b"]];
    case"arms":return[[_E(.2,fy+.12,.06,.05),"b"],[_E(.8,fy+.12,.06,.05),"b"]];
    case"claws":return[[_E(.2,.74,.07,.05),"c"],[_E(.8,.74,.07,.05),"c"]];
    case"crown":return[[_R(.38,t-.05,.62,t+.02),GOLD],[_T(.38,t-.13,.38,t-.04,.45,t-.04),GOLD],[_T(.5,t-.15,.45,t-.04,.55,t-.04),GOLD],[_T(.62,t-.13,.55,t-.04,.62,t-.04),GOLD]];
    case"slot":return[[_R(.36,t+.06,.64,t+.09),"k"]];
    case"lid":return[[_R(.24,t-.04,.76,t+.03),"b"]];
    case"stripes":return[[_R(.25,.43,.75,.45),"b"],[_R(.24,.68,.76,.7),"b"]];
    case"glowtail":return[[_E(.5,.88,.12,.07),"c"]];
    case"rain":return[[_R(.36,.82,.38,.88),"c"],[_R(.5,.84,.52,.92),"c"],[_R(.64,.82,.66,.88),"c"]];
    case"cap":return[[_E(.5,t+.03,.27,.08),"b"],[_R(.49,t-.06,.51,t),"b"]];
    case"hardhat":return[[_E(.5,t+.04,.24,.08),"b"],[_R(.24,t+.06,.76,t+.09),"b"]];
    case"spots":return[[_E(.36,.72,.05,.04),"c"],[_E(.5,.76,.05,.04),"c"],[_E(.64,.72,.05,.04),"c"]];
    case"grid":return[[_R(.25,.6,.75,.61),"b"],[_R(.25,.76,.75,.77),"b"],[_R(.36,.5,.37,.86),"b"],[_R(.63,.5,.64,.86),"b"]];
    case"bricks":return[[_R(.28,.72,.72,.73),"b"],[_R(.28,.82,.72,.83),"b"],[_R(.4,.72,.41,.82),"b"],[_R(.58,.82,.59,.9),"b"]];
    case"grill":return[[_R(.25,.64,.75,.66),"b"],[_R(.25,.73,.75,.75),"b"],[_R(.3,.82,.7,.84),"b"]];
    case"sear":return[[_E(.42,.7,.06,.04),"b"],[_E(.58,.76,.06,.04),"b"],[_E(.48,.84,.05,.03),"b"]];
    case"legs":return[[_T(.2,.72,.02,.94,.06,.94),"b"],[_T(.8,.72,.98,.94,.94,.94),"b"],[_R(.04,.92,.2,.94),"b"],[_R(.8,.92,.96,.94),"b"]];
    case"crescent":return[[(u,v)=>_E(.5,t-.04,.2,.12)(u,v)&&!_E(.5,t-.09,.17,.1)(u,v),GOLD],[_R(.48,t-.03,.52,t+.04),GOLD]];
    case"tape":return[[_R(.27,.42,.73,.48),"b"],[_R(.46,.3,.54,.48),"b"]];
    case"kitetail":return[[_R(.49,.86,.51,.99),"k"],[_E(.44,.92,.05,.03),"b"],[_E(.56,.97,.05,.03),"c"]];
    case"halo":return[[(u,v)=>_E(.5,t-.1,.22,.06)(u,v)&&!_E(.5,t-.1,.15,.03)(u,v),GOLD]];
    case"foxtail":return[[_E(.8,.6,.1,.2),"a"],[_E(.84,.44,.07,.08),"c"]];
    case"rope":return[[_R(.14,t+.06,.86,t+.14),"b"],[_R(.24,t+.07,.3,t+.13),"c"],[_R(.38,t+.07,.44,t+.13),"c"],[_R(.52,t+.07,.58,t+.13),"c"],[_R(.66,t+.07,.72,t+.13),"c"]];
    case"shide":return[[_R(.2,t+.14,.25,t+.21),"w"],[_R(.23,t+.2,.28,t+.27),"w"],[_R(.72,t+.14,.77,t+.21),"w"],[_R(.75,t+.2,.8,t+.27),"w"]];
    case"nubs":return[[_E(.38,t-.01,.06,.09),"b"],[_E(.62,t-.03,.06,.09),"b"],[_E(.38,t-.09,.03,.02),"c"],[_E(.62,t-.11,.03,.02),"c"]];
    case"bib":return[[_T(.34,fy+.07,.66,fy+.07,.5,fy+.24),"#c0392b"]];
    case"lights":return[[_E(.3,.36,.03,.03),GOLD],[_E(.45,.24,.03,.03),GOLD],[_E(.62,.3,.03,.03),GOLD],[_E(.72,.44,.03,.03),GOLD],[_E(.38,.48,.03,.03),GOLD],[_E(.56,.42,.03,.03),"#ffffff"],[_E(.24,.48,.03,.03),"#ffffff"],[_E(.52,.16,.03,.03),"#ffffff"]];
    case"swirl":return[[_R(.36,.74,.64,.76),"b"],[_R(.4,.82,.6,.84),"b"]];
  }
  return [];
}
const _sprCache={};
function drawSprite(spec,stage,scale){
  const key=JSON.stringify(spec)+stage+scale; if(_sprCache[key])return _sprCache[key];
  const N=SPR_N, k=stage==="boss"?1.04:stage===3?1:stage===2?.9:.78;
  const body=bodyParts(spec.body), t=body.top, face=body.face;
  const back=(spec.back||[]).flatMap(f=>featureLayers(f,t,face));
  const front=(spec.front||[]).flatMap(f=>featureLayers(f,t,face));
  const layers=[...back,...body.L,...front];
  const g=[];for(let y=0;y<N;y++){g.push(new Array(N).fill(null));}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
    const u=((x+.5)/N-.5)/k+.5, v=((y+.5)/N-.94)/k+.94;
    for(const [fn,c] of layers)if(fn(u,v))g[y][x]=c;
  }
  // 顔
  const fx=Math.round((.5+(face[0]-.5)*k)*N), fy=Math.round((.94+(face[1]-.94)*k)*N);
  const set=(x,y,c)=>{if(x>=0&&y>=0&&x<N&&y<N)g[y][x]=c;};
  const mood=spec.face||"cute";
  if(mood==="sleepy"){[[-3,0],[-2,0],[2,0],[3,0]].forEach(([dx,dy])=>set(fx+dx,fy+dy,"k"));}
  else{[[-3,-1,"w"],[-2,-1,"k"],[-3,0,"k"],[-2,0,"k"],[2,-1,"w"],[3,-1,"k"],[2,0,"k"],[3,0,"k"]].forEach(([dx,dy,c])=>set(fx+dx,fy+dy,c));}
  if(mood==="angry"){set(fx-4,fy-3,"k");set(fx-3,fy-2,"k");set(fx+4,fy-3,"k");set(fx+3,fy-2,"k");}
  if(body.beak){set(fx-1,fy+1,"#f2a23a");set(fx,fy+1,"#f2a23a");set(fx,fy+2,"#f2a23a");set(fx-1,fy+2,"#f2a23a");}
  else{set(fx-1,fy+2,"k");set(fx,fy+2,"k");if(mood==="cute"){set(fx-4,fy+1,"#f29a9a");set(fx+4,fy+1,"#f29a9a");}}
  // 輪郭
  const out=g.map(r=>r.slice());
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){if(g[y][x])continue;
    if((g[y-1]&&g[y-1][x])||(g[y+1]&&g[y+1][x])||g[y][x-1]||g[y][x+1])out[y][x]="k";}
  const cv=document.createElement("canvas"),s=scale||4;cv.width=cv.height=N*s;const ctx=cv.getContext("2d");
  const col=Object.assign({k:"#1c2738",w:"#ffffff"},spec.pal);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=out[y][x];if(!c)continue;ctx.fillStyle=c[0]==="#"?c:(col[c]||"#1c2738");ctx.fillRect(x*s,y*s,s,s);}
  return(_sprCache[key]=cv.toDataURL());
}
const monImg=id=>drawSprite(SP[id].sp,SP[id].stage,4);

/* 小物（宝箱・たまご・場所アイコン）は12x12の手描き */
const _pxCache={};
function px12(rows,pal,s){const key=rows.join("")+JSON.stringify(pal)+s;if(_pxCache[key])return _pxCache[key];
  const cv=document.createElement("canvas");s=s||6;cv.width=cv.height=12*s;const g=cv.getContext("2d");const c=Object.assign({k:"#1c2738",w:"#fff"},pal);
  rows.forEach((r,y)=>{for(let x=0;x<12;x++){const ch=r[x];if(!ch||ch===".")continue;g.fillStyle=c[ch]||"#1c2738";g.fillRect(x*s,y*s,s,s);}});
  return(_pxCache[key]=cv.toDataURL());}
const CHEST_PX=["............","..kkkkkkkk..",".kaaaaaaaak.",".kabbbbbbak.","kaaaaaaaaaak","kbbbbccbbbbk","kaaaakkaaaak","kaaaaccaaaak","kaaaaaaaaaak","kbbbbbbbbbbk","kkkkkkkkkkkk","............"];
const EGG_PX=["............","....kkkk....","...kaaaak...","..kaabaaak..","..kaaaaaak..",".kabaaaabak.",".kaaaaaaaak.",".kaaaabaaak.",".kaaaaaaaak.","..kaaaaaak..","...kkkkkk...","............"];
const ICON_PX={
  challenge:["..k.........","..kkkkkkk...","..kaaaaaak..","..kaaaaaaak.","..kaaaaaak..","..kkkkkkk...","..k.........","..k.........","..k.........","..k.........",".kkk........","............"],
  rest:[".....kk.....","....kaak....","...kaaaak...","..kaaaaaak..",".kaaaaaaaak.","kkkkkkkkkkkk",".kbbbbbbbbk.",".kbkkkkkkbk.",".kbk....kbk.",".kbk....kbk.",".kkk....kkk.","............"],
  shrine:["............","kkkkkkkkkkkk","kaaaaaaaaaak","kkkkkkkkkkkk","..kaaaaaak..","..kkkkkkkk..","..ka....ak..","..ka....ak..","..ka....ak..","..ka....ak..","..kk....kk..","............"],
  stage:[".....kk.....","....kaak....","....kaak....","kkkkkaakkkkk","kaaaaaaaaaak",".kaaaaaaaak.","..kaaaaaak..","..kaakkaak..",".kaak..kaak.",".kak....kak.",".kk......kk.","............"],
  festival:[".....kk.....","....kaak....","kkkkkaakkkkk","kaaaaaaaaaak",".kaaaaaaaak.","..kaaaaaak..","..kaaaaaak..",".kaaakkaaak.",".kaak..kaak.","kkk......kkk","............","............"]
};
const ICON_PAL={challenge:{a:"#e2572b"},rest:{a:"#3fae6a",b:"#9a6b3f"},festival:{a:"#f2c230"},shrine:{a:"#d9381e"},stage:{a:"#8e4fb5"}};
