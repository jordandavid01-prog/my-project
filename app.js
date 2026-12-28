'use strict';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg',el=(t,a={},...k)=>{const e=document.createElementNS(NS,t);for(const i in a)e.setAttribute(i,a[i]);k.forEach(c=>e.append(c));return e};
const P=PEOPLE,A=Object.fromEntries(ART.map(a=>[a.id,a]));
const TINT={a:'#e3d3b2',b:'#c4d3b4',c:'#b9cbdc',d:'#e2c0bd',e:'#cdc6e2',f:'#b7d9d3',g:'#ecd0a8',h:'#dcc3d6','':'#efede5'},DARK={a:'#7d622a',b:'#4c6a36',c:'#36597c',d:'#8f4a45',e:'#574a86',f:'#2c6a62',g:'#8a5a17',h:'#7a4470'};
const CONF={doc:'Named in a record or dated photograph',idx:'Named in an index. Original page not seen',rep:'Reported by the genealogist. Record not seen',mem:'From family memory',trad:'From the Yichus letter, not yet verified'};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mix=(h,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.substr(i,2),16)*(1-t)+[250,249,245][(i-1)/2]*t).toString(16).padStart(2,'0')).join('');

/* ---------- kinship ---------- */
const kids=id=>Object.keys(P).filter(k=>P[k].f===id||P[k].m===id).sort((a,b)=>(P[a].b||9999)-(P[b].b||9999));
const KIN=kinship(P),up=KIN.up,ANC=up('mel'),ANCR=up('renee'),isFan=()=>mode==='fan'||mode==='fanr';
let me='mel';try{const m=localStorage.getItem('me');if(P[m]?.living)me=m}catch{} // who is looking. Kept on this device only
const kin=id=>KIN.describe(me,id),first=id=>P[id].n.split(' ')[0],also=id=>me==='mel'||!kin(id)?'':' · '+kin(id).replace(/^Y/,'y');
const badge=g=>`<span class="gr g${LEVELS.indexOf(g)}">${g}</span>`;
const LINKG={};(function w(id,g){for(const k of['f','m']){const q=P[id][k];if(!q)continue;const n=Math.max(g,LEVELS.indexOf(GRADES[id]?.[k]?.[0]??'Unresolved'));if(!(q in LINKG)||n<LINKG[q]){LINKG[q]=n;w(q,n)}}return w})('mel',0)('renee',0);
let unproven=true;const nm=p=>p.n+(p.conf==='trad'?' *':'');const shown=id=>unproven||!(LINKG[id]>2);
const ini=p=>p.n.replace(/^(Prof|Dr|R)\. /,'').split(/[\s(]+/).filter(w=>/^[A-Z?]/.test(w)).map(w=>w[0]).slice(0,2).join('')||'?';
const face=id=>`<span class="av" style="background:${TINT[P[id].line]}">${P[id].face?`<img src="face/${P[id].face}.jpg" alt="">`:ini(P[id])}</span>`;
const yrs=p=>p.y;

/* ---------- pan and zoom ---------- */
function panzoom(svg,apply,min,max){
 const v={x:0,y:0,k:1},pt=new Map;let moved=0,last;
 const at=(cx,cy,f)=>{const r=svg.getBoundingClientRect(),k=Math.min(max,Math.max(min,v.k*f)),px=cx-r.left,py=cy-r.top;v.x=px-(px-v.x)*k/v.k;v.y=py-(py-v.y)*k/v.k;v.k=k;apply(v)};
 svg.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||e.metaKey||Math.abs(e.deltaY)>=40||e.deltaMode)at(e.clientX,e.clientY,Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)));else{v.x-=e.deltaX;v.y-=e.deltaY;apply(v)}},{passive:false});
 svg.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);moved=0;last=null});
 addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[e.clientX,e.clientY]);
  if(pt.size===1){if(moved>4){v.x+=dx;v.y+=dy;apply(v)}}
  else if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(last)at((a[0]+b[0])/2,(a[1]+b[1])/2,d/last);last=d}});
 for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{pt.delete(e.pointerId);last=null});
 svg.addEventListener('click',e=>{if(moved>6){e.stopPropagation();e.preventDefault()}},true);
 let raf;const go=(x,y,k)=>{cancelAnimationFrame(raf);if(calm){Object.assign(v,{x,y,k});return apply(v)}const s={...v},t0=performance.now();const f=t=>{let q=Math.min(1,(t-t0)/420);q=1-(1-q)**3;v.x=s.x+(x-s.x)*q;v.y=s.y+(y-s.y)*q;v.k=s.k+(k-s.k)*q;apply(v);if(q<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)};
 return{v,go,set(x,y,k){Object.assign(v,{x,y,k});apply(v)},by(f){const r=svg.getBoundingClientRect();at(r.left+r.width/2,r.top+r.height/2,f)}}}

/* ---------- tree ---------- */
const fan=$('#fan'),layer=el('g');fan.append(layer);
let gens=11,mode='fan',sel=null,fitted={},cells={};
const pz=panzoom(fan,v=>{layer.setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k})`);const o=$('#zoom');if(o)o.textContent=Math.round(v.k*100)+'%'},.08,6);
const RAD=[64];[78,92,96,96,104,104,104,104,104,104].forEach(t=>RAD.push(RAD.at(-1)+t));
const known=id=>id&&P[id]&&shown(id);
const SHARE={sam:.6,miriam:.4,josef:.3,gisella:.7,tzvi:.54,rivka:.46};
function weight(id,d){if(d>=gens)return 0;if(SHARE[id])return SHARE[id];const p=P[id],k=[p.f,p.m].filter(known);if(!k.length||d+1>=gens)return d<3?1.5:1;let w=0;for(const q of['f','m'])w+=known(p[q])?weight(p[q],d+1):d<5?.55:0;return Math.max(w,d<3?1.7:1)}
const xy=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)].map(n=>n.toFixed(2));
const arc=(r0,r1,a0,a1)=>{const L=a1-a0>Math.PI?1:0;return`M${xy(r0,a0)}A${r0} ${r0} 0 ${L} 1 ${xy(r0,a1)}L${xy(r1,a1)}A${r1} ${r1} 0 ${L} 0 ${xy(r1,a0)}Z`};
const cv=document.createElement('canvas').getContext('2d');
function wrap(s,w,fs){cv.font=`${fs}px Newsreader, Georgia, serif`;const o=[];let l='';for(const x of s.split(' ')){const t=l?l+' '+x:x;if(cv.measureText(t).width>w&&l){o.push(l);l=x}else l=t}o.push(l);o.w=Math.max(...o.map(t=>cv.measureText(t).width));return o}
function label(name,yr,r0,r1,a0,a1){
 const raw=(a0+a1)/2,mid=Math.atan2(Math.sin(raw),Math.cos(raw)),rm=(r0+r1)/2,len=rm*(a1-a0),T=r1-r0,tan=len>100;let W=(tan?Math.min(len*.86,2*rm*Math.sin(Math.min(1.5,(a1-a0)/2))*.92):T)-12,H=(tan?T:len)-6,fs=tan?17:15,L;
 for(;fs>6;fs-=.5){L=wrap(name,W,fs);const n=L.length+(yr?.85:0);if(L.w<=W&&n*fs*1.08<=H)break}
 if(yr&&fs<8.5){yr='';for(fs=14;fs>6;fs-=.5){L=wrap(name,W,fs);if(L.w<=W&&L.length*fs*1.08<=H)break}}
 const lh=fs*1.08,tot=L.length*lh+(yr?fs*.9:0),[x,y]=xy(rm,mid),deg=mid*180/Math.PI,rot=tan?deg+(Math.abs(deg)>90?180:0):mid<0?deg+90:deg-90;
 const t=el('text',{transform:`translate(${x} ${y}) rotate(${rot})`,'font-size':fs});
 L.forEach((s,i)=>{const n=el('tspan',{x:0,y:-tot/2+lh*(i+.8)});n.textContent=s;t.append(n)});
 if(yr){const n=el('tspan',{x:0,y:-tot/2+lh*L.length+fs*.72,class:'yr','font-size':Math.max(7,fs*.68)});n.textContent=yr;t.append(n)}
 return t}
function act(g,fn,name,id){if(id){name+=also(id);if(id===me&&me!=='mel')g.classList.add('me')}g.setAttribute('tabindex',0);g.setAttribute('role','button');g.setAttribute('aria-label',name);g.addEventListener('click',fn);g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}});g.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const t=$('#tip');t.hidden=false;t.textContent=name;t.style.left=Math.min(innerWidth-110,Math.max(110,e.clientX))+'px';t.style.top=Math.max(46,e.clientY)+'px'});g.addEventListener('pointerleave',()=>$('#tip').hidden=true)}
function drawFan(root='mel'){ // Mel or Renee at the centre, with their shared descendants below
 layer.replaceChildren();cells={};
 const S=105*Math.PI/180;
 const put=(id,d,a0,a1)=>{const p=P[id];if(d){const g=el('g',{class:'cell '+p.conf+(sel===id?' sel':'')});const base=TINT[p.line],t=Math.min(.62,(d-2)*.1+(p.conf==='trad'?.2:0));
   g.append(el('path',{d:arc(RAD[d-1],RAD[d],a0,a1),fill:d===1?'#ece6d8':mix(base,Math.max(0,t))}),label(nm(p),yrs(p),RAD[d-1],RAD[d],a0,a1));if(p.conf==='trad')g.firstChild.setAttribute('stroke',DARK[p.line]);act(g,()=>open(id),(p.full||p.n)+(yrs(p)?', '+yrs(p):'')+(p.conf==='trad'?' (not confirmed lineage)':''),id);layer.append(g);cells[id]=[(RAD[d-1]+RAD[d])/2,(a0+a1)/2]}
  if(d+1>=gens)return;const has=known(p.f)||known(p.m);if(!has&&d>4)return;
  const wf=known(p.f)?weight(p.f,d+1):d<5?.55:0,wm=known(p.m)?weight(p.m,d+1):d<5?.55:0,s=wf+wm;if(!s)return;let a=a0;
  for(const[q,w]of[['f',wf],['m',wm]]){if(!w)continue;const b=a+(a1-a0)*w/s;
   if(known(p[q]))put(p[q],d+1,a,b);
   else if(d&&d<5){const g=el('g',{class:'cell unk'});g.append(el('path',{d:arc(RAD[d],RAD[d+1],a,b)}),label('?','',RAD[d],RAD[d]+40,a,b));act(g,()=>unknown(id,q),`${q==='f'?'Father':'Mother'} of ${p.n}: not known`);layer.append(g)}
   a=b}};
 put(root,0,-S,S);const other=root==='mel'?'renee':'mel';
 const c=el('g',{class:'cell'});c.append(el('clipPath',{id:'cc'},el('circle',{r:56})),el('circle',{r:58,fill:'#fff'}),el('image',{href:`face/${root}.jpg`,x:-56,y:-56,width:112,height:112,'clip-path':'url(#cc)',preserveAspectRatio:'xMidYMid slice'}));
 const t=el('text',{y:80,'font-size':21});t.textContent=P[root].n;c.append(t);act(c,()=>open(root),P[root].full||P[root].n,root);layer.append(c);
 const w=el('g',{class:'cell'}),t2=el('text',{y:103,'font-size':21});t2.textContent='& '+P[other].n;w.append(el('rect',{x:-100,y:86,width:200,height:24,fill:'transparent'}),t2);act(w,()=>open(other),P[other].full||P[other].n,other);layer.append(w);cells[other]=[98,Math.PI];
 drawDown()}
/* Mel's descendants, in the open part of the fan below him. Oldest on the left; a husband or wife has the slice beside. */
const SONS={steven:'#d3c8e3',jonathan:'#b9dad5',michael:'#f0cda9'},DOWN=[150,232,320,400];
function drawDown(){
 const pair=id=>[id,...(P[id].sp||[])],units=id=>Math.max(pair(id).length,kids(id).reduce((n,k)=>n+units(k),0)*(kids(id).some(k=>kids(k).length||P[k].sp)?1:.85));
 const put=(id,d,a,step,tint)=>{const w=units(id)*step,ids=pair(id);
  ids.forEach((q,i)=>{const a1=a-w*i/ids.length,a0=a1-w/ids.length,g=el('g',{class:'cell'+(sel===q?' sel':'')});g.append(el('path',{d:arc(DOWN[d],DOWN[d+1],a0,a1),fill:mix(tint,d*.18+(i?.3:0))}),label(nm(P[q]),yrs(P[q]),DOWN[d],DOWN[d+1],a0,a1));act(g,()=>open(q),(P[q].full||P[q].n)+(yrs(P[q])?', '+yrs(P[q]):''),q);layer.append(g);cells[q]=[(DOWN[d]+DOWN[d+1])/2,(a0+a1)/2]});
  const ch=kids(id),s=w/ch.reduce((n,k)=>n+units(k),0);let b=a;for(const k of ch){put(k,d+1,b,s,tint);b-=units(k)*s}};
 const sons=kids('mel'),all=sons.reduce((n,k)=>n+units(k),0),span=142*Math.PI/180;let a=Math.PI+span/2;
 for(const k of sons){put(k,0,a,span/all,SONS[k]||TINT['']);a-=units(k)*span/all}}
const ROOTS={mel:['Mel’s descendants',['mel']],david:['David',['chaya','fdavid']],sokal:['Sokal',['shmuela']],wolf:['Wolf & Krupka',['fkrupka']],keller:['Keller',['raisel','yeshaya']],cohen:['Cohen & Oppenheim',['estherfr','yitznahum']],bernstein:['Bernstein',['moshedov']],kaplan:['Kaplan',['zalman']],mishelevich:['Mishelevich',['menachemm']]};
let desc=true;
function tile(q,x,y,w,fill){ // one person's box, used by every chart except the fan
 const o=P[q],g=el('g',{class:'node'+(o.conf==='trad'?' trad':'')+(sel===q?' sel':''),transform:`translate(${x} ${y})`});g.append(el('rect',{width:w,height:40,rx:12,...(fill?{style:'fill:'+fill}:{})}));if(!fill)g.append(el('rect',{x:0,y:8,width:4,height:24,rx:2,style:`fill:${TINT[o.line]};stroke:none`}));
 const t=el('text',{x:14,y:yrs(o)?17:25}),N=nm(o);let s=N;cv.font='15px Newsreader, Georgia, serif';while(cv.measureText(s).width>w-24)s=s.slice(0,-2);t.textContent=s===N?s:s+'…';g.append(t);if(yrs(o)){const z=el('text',{x:14,y:32,class:'yr'});z.textContent=yrs(o);g.append(z)}
 act(g,()=>open(q),(o.full||o.n)+(o.conf==='trad'?' (not confirmed lineage)':''),q);layer.append(g);cells[q]??=[x+w/2,y+20,1]}
function drawKin(k){
 layer.replaceChildren();cells={};const root=ROOTS[k][1].at(-1);let row=0,W=228;const links=el('g');layer.append(links);
 const seen=new Set,node=(id,d)=>{seen.add(id);const p=P[id],ch=(id==='mel'||id==='renee')&&k!=='mel'&&!desc?[]:kids(id).filter(c=>!seen.has(c)),ys=ch.map(c=>node(c,d+1)),sp=(p.sp||[]).filter(s=>!(P[s].f&&!0&&seen.has(s))),h=46+sp.length*0;const y=ys.length?(ys[0]+ys.at(-1))/2:(row+=sp.length?86:58,row-(sp.length?86:58));
  const x=d*(W+58),mk=(q,yy,w)=>tile(q,x,yy,w);row=Math.max(row,y+(1+sp.length)*43+15);
  mk(id,y,W);sp.forEach((s,i)=>mk(s,y+(i+1)*43,W-18));
  ys.forEach(cy=>{const x0=x+W,x1=x+W+58;links.append(el('path',{class:'lnk',d:`M${x0} ${y+20}C${x0+30} ${y+20} ${x1-30} ${cy+20} ${x1} ${cy+20}`}))});return y};
 node(root,0)}
/* Everyone at once. Each column is a generation, with Mel's in the middle. Each person is drawn once. */
const SIDE={josef:['David','a'],gisella:['Sokal','b'],tzvi:['Wolf & Krupka','c'],rivka:['Keller','d'],dovido:['Cohen & Oppenheim','e'],rivkehb:['Bernstein','f'],davidk:['Kaplan','g'],golda:['Mishelevich','h']};
const DEEP={};(function w(id,d){if(!id||DEEP[id]>=d)return;DEEP[id]=d;w(P[id].f,d+1);w(P[id].m,d+1);return w})('mel',0)('renee',0);
function drawAll(){
 layer.replaceChildren();cells={};const W=228,STEP=W+58,pos={},done=new Set,joins=[],links=el('g');let row=0;layer.append(links);
 const free=a=>[...new Set(a)].filter(q=>q&&!done.has(q)),take=q=>(done.add(q),q);
 const stack=(ids,c,y)=>{ids.forEach((q,i)=>{const x=c*STEP,yy=y+i*43;pos[q]=[x,yy];tile(q,x,yy,i?W-18:W,P[q].line?mix(TINT[P[q].line],.25):'#e2ddd0')});row=Math.max(row,y+ids.length*43+15)};
 const down=(id,c,inlaws)=>{const ids=[take(id),...free(P[id].sp||[]).map(take)],top=row,ys=free(ids.flatMap(kids)).map(k=>{joins.push([id,k]);return down(k,c+1,inlaws)}),y=ys.length?(ys[0]+ys.at(-1))/2:top;
  ids.slice(1).forEach(q=>{if(P[q].f||P[q].m)inlaws.push([q,c])});stack(ids,c,y);return y};
 const above=(id,c)=>{ // the parents of id, their other children, and everyone before them
  const par=[P[id].f,P[id].m].filter(known);if(!par.length)return;joins.push([par[0],id]);if(par.some(q=>done.has(q)))return;
  par.forEach(take);const ids=[...par,...free(par.flatMap(q=>P[q].sp||[])).map(take)],col=Math.min(...par.map(q=>q in DEEP?-DEEP[q]:c-1));
  const side=q=>{const n=layer.childNodes.length;if(SIDE[q])row+=60;above(q,col);if(!SIDE[q])return;
   const b=[...layer.childNodes].slice(n).filter(e=>e.matches('.node')).map(e=>e.getAttribute('transform').match(/-?[\d.]+/g).map(Number));if(!b.length)return;
   const ys=b.map(p=>p[1]),t=el('text',{class:'side',x:Math.max(...b.map(p=>p[0]))+W+90,y:(Math.min(...ys)+Math.max(...ys))/2+60,style:'fill:'+DARK[SIDE[q][1]]});t.textContent=SIDE[q][0];layer.append(t);row+=60};
  if(P[id].f&&par.includes(P[id].f))side(P[id].f);
  const inlaws=[],top=row,ys=free(ids.flatMap(kids)).map(k=>{joins.push([kids(par[0]).includes(k)?par[0]:ids.find(q=>kids(q).includes(k)),k]);return down(k,col+1,inlaws)});stack(ids,col,ys.length?(ys[0]+ys.at(-1))/2:top);
  if(P[id].m&&par.includes(P[id].m))side(P[id].m);
  for(const q of inlaws)above(...q)}; // last, because a wife can also be a cousin already placed above
 above('mel',0);
 {const b=['mel',...Object.keys(P).filter(q=>'mel'in up(q))].map(q=>pos[q]),ys=b.map(p=>p[1]),t=el('text',{class:'side',x:Math.max(...b.map(p=>p[0]))+W+90,y:(Math.min(...ys)+Math.max(...ys))/2+60,style:'fill:#5f5b52'});t.textContent='Mel and Renee’s family';layer.append(t)}
 for(const[a,b]of joins){if(!pos[a]||!pos[b])continue;const x0=pos[a][0]+W,y0=pos[a][1]+20,[x1,y]=pos[b],y1=y+20,m=(x0+x1)/2,main=b in ANC||b in ANCR;links[main?'append':'prepend'](el('path',{class:'lnk'+(main?' main':''),d:`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`}))}}
function draw(){$('#tip').hidden=true;isFan()?drawFan(mode==='fan'?'mel':'renee'):mode==='all'?drawAll():drawKin(mode);$$('.me',layer).forEach(e=>layer.append(e))}
function fit(anim=true){const w=fan.clientWidth,h=fan.clientHeight;if(!w)return;let b=layer.getBBox();const pan=!$('#panel').hidden&&w>1000?430:0,mob=w<760;const pw=w-pan-(mob?16:60),ph=h-(mob?200:w<=1240?210:150);
 if(isFan()&&mob){const k=.62;return(anim?pz.go:pz.set)(w/2,Math.max(h*.36,Math.min(h*.5,h-410)),k)}
 let k=Math.min(pw/b.width,ph/b.height,1.15);if(mode==='all'&&mob){const[x,y]=cells.mel;return(anim?pz.go:pz.set)(w/2-x*.6,h*.42-y*.6,.6)}if(!isFan()&&mode!=='all')k=Math.max(k,mob?.6:.62);
 const x=k*b.width>pw?24-k*b.x:(w-pan)/2-k*(b.x+b.width/2),y=k*b.height>ph?Math.min(100-k*b.y,h*.42-k*(cells[ROOTS[mode]?.[1].at(-1)]?.[1]??0)):(mob?76:70)+ph/2-k*(b.y+b.height/2);(anim?pz.go:pz.set)(x,y,k)}
function focus(id){if((id in ANC||id in ANCR)&&!shown(id)){unproven=true;draw();tools()}if(!(id in cells)&&id!=='mel'){let m=id in ANC||id==='renee'?'fan':id in ANCR?'fanr':null;if(!m)for(const k in ROOTS){mode=k;draw();if(id in cells){m=k;break}}mode=m||'all';if(isFan())gens=11;draw();tools()}
 const c=cells[id];if(!c)return fit();const[x,y]=c.length===3?c:xy(c[0],c[1]).map(Number),w=fan.clientWidth,h=fan.clientHeight,pan=w>1000&&!$('#panel').hidden?430:0,k=Math.max(pz.v.k,1.1);pz.go((w-pan)/2-x*k,(w<760?h*.17:h/2)-y*k,k)}

/* ---------- panel ---------- */
const panel=$('#panel');let backTo;
const thumbs=l=>`<div class="strip">${l.map(a=>`<button data-a="${a}" aria-label="${A[a].t}"><img src="th/${a}.jpg" alt="" loading="lazy"></button>`).join('')}</div>`;
const person=id=>`<button data-p="${id}">${face(id)}<span>${P[id].full||P[id].n}<small>${yrs(P[id])||(P[id].living?'Details kept private':'')}</small></span></button>`;
const close=()=>{panel.hidden=true;sel=null;$$('.sel').forEach(e=>e.classList.remove('sel'));if(/^#(p|where)-/.test(location.hash))history.replaceState(null,'','#'+view);backTo?.focus?.()};
function open(id,tab='Story'){
 const p=P[id];if(!p)return;if(panel.hidden)backTo=document.activeElement;sel=id;if(view==='tree')draw();
 const ch=KIN.path(me,id),par=[p.f,p.m].filter(Boolean),sib=par.length?[...new Set(par.flatMap(kids))].filter(k=>k!==id):[],K=kids(id),n=(p.arts||[]).length;
 const grp=(t,l)=>l.length?`<h3>${t}</h3>${l.map(person).join('')}`:'';
 const T={Story:()=>`${ch&&id!==me?`<div class="path"><b>How ${p.n.split(' ')[0]==='?'?'he':'this person'} connects to ${me==='mel'?'Mel':'you'}</b>${ch.map((c,i)=>c===id?`<span>${p.n}</span>`:`<button class="lk" data-p="${c}">${c===me&&me!=='mel'?'You':P[c].n}</button>`).join('<span aria-hidden="true">›</span>')}</div>`:''}<p class="story">${p.story||''}</p>${n?`<h3>${n===1?'1 picture or document':n+' pictures and documents'}</h3>${thumbs(p.arts)}`:''}${p.facts?`<h3>Life events</h3>${p.facts.map(f=>`<div class="ev"><time>${f[0]}</time><div><b>${f[2]}</b>${f[1]?`<span>${f[1]}</span>`:''}${f[3]||''}${f[4]?` <button class="lk" data-a="${f[4]}">See the source</button>`:''}</div></div>`).join('')}`:''}`,
  Family:()=>`<div class="fam">${grp('Parents',par)}${grp((p.sp||[]).length?{m:'Husband',f:'Wife'}[P[p.sp[0]].s]||'Spouse':'',p.sp||[]).replace('>Wife<',(p.sp||[]).length>1?'>Wives<':'>Wife<')}${grp('Children',K)}${grp('Brothers and sisters',sib)}</div>${par.length?'':'<p class="sub">No parents are recorded.</p>'}`,
  Sources:()=>`${GRADES[id]?`<h3 style="margin-top:0">How sure are the parents?</h3>${['f','m'].filter(k=>GRADES[id][k]).map(k=>{const g=GRADES[id][k];return`<div class="gl"><b>${k==='f'?'Father':'Mother'}: ${P[p[k]].n}</b> ${badge(g[0])}<p>${g[1]}</p>${g[2]?`<p class="sub">Next record: ${g[2]}</p>`:''}</div>`}).join('')}<h3>What names this person</h3>`:par.length&&!('mel'in up(id))?'<p class="sub">The link to the parents has not been graded yet, so treat it as unproven.</p>':''}<p><span class="badge ${p.conf}">${CONF[p.conf]}</span></p><ul>${(p.src||['The family archive']).map(s=>`<li>${s}</li>`).join('')}</ul>${(p.links||[]).map(l=>`<p><a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a></p>`).join('')}${n?thumbs(p.arts):''}${background(REPORTS.filter(r=>r.p.includes(id)))}`,
  Notes:()=>{const q=QUESTIONS.filter(q=>q.p.includes(id));return`${p.notes?`<p class="note">${p.notes}</p>`:''}${q.map(q=>`<h3>${q.q}</h3><p>${q.a}</p><p class="sub">Next: ${q.w}</p>`).join('')}${p.notes||q.length?'':'<p class="sub">Nothing is in dispute for this person yet.</p>'}`}};
 panel.innerHTML=`<button class="x" aria-label="Close">✕</button>${face(id)}<h2 tabindex="-1">${p.full||p.n}</h2>${p.he?`<p class="he" dir="rtl" lang="he" style="text-align:left">${p.he}</p>`:''}<p class="sub">${[kin(id),yrs(p)].filter(Boolean).join(' · ')}</p>${p.conf==='trad'?`<p class="note" style="margin:12px 0 0"><b>Not confirmed lineage.</b> ${id==='meir'?'This name comes from online trees and is not in the letter.':'This name comes from the Yichus letter. No record seen so far confirms the descent.'}</p>`:''}${id in LINKG?`<p class="sub" style="margin-top:8px">As an ancestor of ${id in ANC?'Mel':'Renee'}: ${badge(LEVELS[LINKG[id]])}</p>`:''}<div class="row"><button class="btn" id="show">Show in tree</button><button class="btn l" id="edit">Suggest a correction</button></div><div class="seg" role="tablist">${Object.keys(T).map(t=>`<button role="tab" aria-selected="${t===tab}">${t}</button>`).join('')}</div><div id="tb"></div>`;
 const setT=t=>{$$('[role=tab]',panel).forEach(b=>b.setAttribute('aria-selected',b.textContent===t));$('#tb').innerHTML=T[t]()};setT(tab);
 $$('[role=tab]',panel).forEach(b=>b.onclick=()=>setT(b.textContent));$('#show').onclick=()=>{go('tree');focus(id);if(innerWidth<760)close()};$('#edit').onclick=()=>fixer(p.full||p.n);
 panel.hidden=false;panel.scrollTop=0;history.replaceState(null,'','#p-'+id);$('h2',panel).focus({preventScroll:true})}
const CHART={a:'david',b:'sokal',c:'wolf',d:'keller',e:'cohen',f:'bernstein',g:'kaplan',h:'mishelevich'};
const HINT={david:'The Jewish registers of Czernowitz start in 1856. A death record for Josef in February 1923 could name both his parents and where they came from.',sokal:'The registers of Gwoździec and Kolomyia are the place to look, since the Yichus letter puts a Sokal relative there.',wolf:'Try the Krupka letters held by the Hecht branch, and the records of Turka and Lutowiska through Gesher Galicia.',keller:'Everything known about the Kellers comes from one typed page. Records of Turka and Lutowiska through Gesher Galicia are the next step.',cohen:'The gravestones of Dovid Oppenheim and his son in Jerusalem, and the records of Slonim.',bernstein:'The Montefiore censuses of Jerusalem from 1855 to 1875 list Jewish households by name and home town.',kaplan:'Caplan relatives in England are said to have a tree that goes much further back.',mishelevich:'Birth and marriage records from Ariogala, at the state historical archive in Vilnius.'};
function unknown(id,q){const p=P[id],l=CHART[p.line];sel=null;draw();panel.innerHTML=`<button class="x" aria-label="Close">✕</button><span class="av">?</span><h2>${q==='f'?'The father':'The mother'} of ${p.n==='? '+p.n.slice(2)?'this '+p.n.slice(2):p.n}</h2><p class="sub">Not known yet</p><p class="story" style="margin-top:18px">No paper in the family archive names ${q==='f'?'him':'her'}.</p><h3>Where the answer might be</h3><p>${HINT[l]}</p><div class="row"><button class="btn" id="edit">I know something</button><button class="btn l" data-p="${id}">Open ${p.n}</button></div>`;panel.hidden=false;$('#edit').onclick=()=>fixer(`${q==='f'?'Father':'Mother'} of ${p.full||p.n}`)}
const report=r=>`<details class="q"><summary>${r.t}<span>${r.d}</span></summary><div><p class="sub">${r.k}</p><p>${r.s}</p><p><b>Our family:</b> ${r.names}</p><p><a href="${r.url}" target="_blank" rel="noopener">Read the original</a></p></div></details>`;
const background=l=>l.length?`<h3>Background reports</h3>${l.map(report).join('')}`:'';
function place(i){const p=PLACES[i],ev=events().filter(e=>e.pl&&e.pl.includes(p[0]));if(panel.hidden)backTo=document.activeElement;panel.innerHTML=`<button class="x" aria-label="Close">✕</button><h2 style="margin-top:0" tabindex="-1">${p[0]}</h2><p class="sub">${p[3]?'Position approximate':''}</p><p class="story" style="margin-top:14px">${p[4]}</p>${p[8]?`<div class="fam"><h3>Addresses to visit</h3>${p[8].map(a=>`<div class="ev" style="display:block"><div><b>${a[0]}</b>${a[1]}<br><a href="https://www.google.com/maps/search/?api=1&query=${a[2]}" target="_blank" rel="noopener">Open in Google Maps</a></div></div>`).join('')}</div>`:''}<div class="fam"><h3>People</h3>${p[5].map(person).join('')}</div>${ev.length?`<h3>What happened here</h3>${ev.map(e=>`<div class="ev"><time>${e.d}</time><div><b>${P[e.id].n}</b>${e.t}</div></div>`).join('')}`:''}${background(REPORTS.filter(r=>r.pl.includes(p[0])))}`;panel.hidden=false;panel.scrollTop=0}

/* ---------- artifacts ---------- */
let gmode='Gallery';
function gallery(){const r=i=>((i*37)%9-4)*.55,w=i=>78+(i*53)%23;
 $('#gal').innerHTML=`<div class="head"><div><h2>Artifacts</h2><p>${ART.length} photographs, letters and records from the family archive. Open one to read what it says and who is in it.</p></div><div class="chips">${['Gallery','Index','Background'].map(m=>`<button aria-pressed="${m===gmode}" data-g="${m}">${m}</button>`).join('')}</div></div>`+(gmode==='Gallery'?`<div class="scat">${ART.map((a,i)=>`<button data-a="${a.id}" style="--r:${r(i)}deg;--w:${w(i)}%"><img src="th/${a.id}.jpg" alt="" loading="lazy"><span>${a.t}</span><small>${a.d}</small></button>`).join('')}</div>`:gmode==='Index'?`<div class="idx">${ART.map(a=>`<button data-a="${a.id}"><img src="th/${a.id}.jpg" alt="" loading="lazy"><span>${a.d||'Undated'}</span><b>${a.t}</b><span>${a.k}</span></button>`).join('')}</div>`:`<div style="max-width:860px;padding-bottom:40px"><p class="lead">What others recorded about events around the family. These are our short summaries, with a link to each original. Some of it is hard to read.</p>${REPORTS.map(report).join('')}</div>`);
 $$('[data-g]').forEach(b=>b.onclick=()=>{gmode=b.dataset.g;gallery()})}
const box=$('#box');let cur=0;
function show(id){cur=ART.findIndex(a=>a.id===id);const a=ART[cur];if(!a)return;const rel=[...new Set([...(a.cmp||[]),...ART.filter(b=>b.id!==id&&(b.cmp||[]).includes(id)).map(b=>b.id),...ART.filter(b=>b.id!==id&&b.p.filter(x=>a.p.includes(x)).length>=2).map(b=>b.id)])].slice(0,4);
 box.innerHTML=`<div class="bar"><button data-x aria-label="Close">✕</button><button data-n="-1" aria-label="Previous">←</button><button data-n="1" aria-label="Next">→</button><output>${cur+1} / ${ART.length}</output></div><div class="stage"><img src="img/${id}.jpg" alt="${a.t}"></div><div class="info"><p class="sub">${[a.k,a.d].filter(Boolean).join(' · ')}</p><h2>${a.t}</h2><p>${a.s}</p>${(a.hl||[]).map(h=>`<div class="hl" dir="auto">${h}</div>`).join('')}${a.note?`<p class="note" style="margin-top:14px">${a.note}</p>`:''}${a.tx?`<h3>${a.tx[0]}</h3><div class="tx">${a.tx[1]}</div>`:''}${a.p.length?'<h3>People</h3>':''}${a.p.map(p=>`<button class="lk" data-p="${p}">${P[p].full||P[p].n}</button>`).join('')}${rel.length?`<h3>Compare</h3>${rel.map(r=>`<button class="cmp" data-a="${r}"><img src="th/${r}.jpg" alt=""><span>${A[r].t}<br><small class="sub">${A[r].d}</small></span></button>`).join('')}`:''}</div>`;
 const st=$('.stage',box);$('img',st).onclick=()=>st.classList.toggle('big');if(!box.open)box.showModal();$('.info',box).scrollTop=0;box.scrollTop=0;history.replaceState(null,'','#a-'+id)}
const step=n=>show(ART[(cur+n+ART.length)%ART.length].id);
box.addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});
box.addEventListener('close',()=>{if(location.hash.startsWith('#a-'))history.replaceState(null,'','#'+view)});

/* ---------- timeline ---------- */
let EV;const yr=s=>+((s.match(/1[5-9]\d\d|20\d\d/)||[])[0]||0);
function events(){return EV??=Object.entries(P).flatMap(([id,p])=>(p.facts||[]).map(f=>({id,y:yr(f[0]),d:f[0],pl:f[1],t:f[2],n:f[3],a:f[4]}))).sort((a,b)=>a.y-b.y)}
let tf='';
function timeline(){const seen=new Set,l=[...events().filter(e=>!tf||P[e.id].line===tf||['mel','sid'].includes(e.id)).filter(e=>{const k=e.y+e.t.replace(/Marries.*/,'m')+(e.a||e.id);return!seen.has(k)&&seen.add(k)}),...CONTEXT.map(c=>({y:c[0],t:c[1],cx:1}))].sort((a,b)=>a.y-b.y||(b.cx||0)-(a.cx||0));let py;
 $('#tl').innerHTML=`<div class="head" style="max-width:860px"><div><h2>Timeline</h2><p>Dated events from the archive. World events are in italics.</p></div><div class="chips">${[['','Everyone'],...Object.entries(LINES).map(([k,v])=>[k,v[0]])].map(([k,n])=>`<button data-l="${k}" aria-pressed="${k===tf}">${n}</button>`).join('')}</div></div><ol>${l.map(e=>{const s=e.y===py?'':e.y;py=e.y;return e.cx?`<li class="cx"><span class="yr">${s}</span><span class="ln"></span><div class="bd"><b>${e.t}</b></div></li>`:`<li><span class="yr">${s}</span><span class="ln" style="--dot:${DARK[P[e.id].line]||'#1f1d1a'}"></span><div class="bd"><b><button class="lk" data-p="${e.id}">${P[e.id].n}</button></b><p style="color:var(--ink)">${e.t}</p><p>${[e.d!=e.y?e.d:'',e.pl].filter(Boolean).join(' · ')}</p>${e.n?`<p>${e.n}</p>`:''}</div>${e.a?`<button data-a="${e.a}" aria-label="${A[e.a].t}"><img src="th/${e.a}.jpg" alt="" loading="lazy"></button>`:''}</li>`}).join('')}</ol>`;
 $$('[data-l]').forEach(b=>b.onclick=()=>{tf=b.dataset.l;timeline()})}

/* ---------- places ---------- */
const map=$('#map'),base=el('g'),pins=el('g');map.append(el('rect',{width:'100%',height:'100%',fill:'#d8e6ea'}),base,pins);
const mx=l=>(l+180)/360*4000,my=p=>2000-4000/(2*Math.PI)*Math.log(Math.tan(Math.PI/4+p*Math.PI/360));
let era='',mapOK=0,pend;
const mz=panzoom(map,v=>{base.setAttribute('transform',`translate(${v.x} ${v.y}) scale(${v.k})`);const o=$('#zoom');if(o)o.textContent=Math.round(v.k*100)+'%';cancelAnimationFrame(pend);pend=requestAnimationFrame(drawPins)},.25,60);
function drawPins(){const v=mz.v;pins.replaceChildren();const G=[],W=map.clientWidth,H=map.clientHeight,[e0,e1]=era?era.split('-').map(Number):[0,9999];
 PLACES.forEach((p,i)=>{if(p[6]>e1||p[7]<e0)return;const x=mx(p[2])*v.k+v.x,y=my(p[1])*v.k+v.y,n=p[5].length,g=G.find(g=>Math.hypot(g.x-x,g.y-y)<44);if(g){g.l.push(i);g.n+=n;if(n>g.top){g.top=n;g.i=i}}else G.push({x,y,l:[i],n,top:n,i})});
 G.forEach(g=>g.n=new Set(g.l.flatMap(i=>PLACES[i][5])).size);const boxes=G.map(g=>{const r=12+Math.sqrt(g.n)*2.6;return[g.x-r,g.y-r,g.x+r,g.y+r]});G.sort((a,b)=>b.n-a.n);
 for(const g of G){if(g.x<-60||g.x>W+60||g.y<-40||g.y>H+40)continue;const r=12+Math.sqrt(g.n)*2.6,name=PLACES[g.i][0]+(g.l.length>1?` + ${g.l.length-1} more`:'');const e=el('g',{class:'pin',transform:`translate(${g.x} ${g.y})`});e.append(el('circle',{r}));const c=el('text',{class:'c',y:4.5});c.textContent=g.n;e.append(c);
  const w=name.length*7.6,at=[[r+6,5],[-w/2,r+17],[-w/2,-r-7],[-r-6-w,5]].map(([x,y])=>({x,y,b:[g.x+x-2,g.y+y-14,g.x+x+w,g.y+y+5]})).find(({b})=>!boxes.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1]));if(at){boxes.push(at.b);const t=el('text',{class:'l',x:at.x,y:at.y});t.textContent=name;e.append(t)}
  act(e,()=>{if(g.l.length===1)return place(g.l[0]);if(tooClose(g.l))return nearby(g.l);frame(g.l.map(i=>PLACES[i]))},name);pins.append(e)}}
// Some places are too near each other to separate even at full zoom (60). Those open a list instead.
const tooClose=l=>l.every(a=>l.every(b=>Math.hypot(mx(PLACES[a][2])-mx(PLACES[b][2]),my(PLACES[a][1])-my(PLACES[b][1]))*60<44));
function nearby(l){if(panel.hidden)backTo=document.activeElement;panel.innerHTML=`<button class="x" aria-label="Close">✕</button><h2 style="margin-top:0" tabindex="-1">${l.length} places close together</h2><p class="sub">Choose one to open it.</p><div class="fam" style="margin-top:14px">${l.map(i=>`<button data-place="${i}"><span>${PLACES[i][0]}<small>${PLACES[i][5].length===1?'1 person':PLACES[i][5].length+' people'}</small></span></button>`).join('')}</div>`;$$('[data-place]',panel).forEach(b=>b.onclick=e=>{e.stopPropagation();place(+b.dataset.place);$('h2',panel).focus()});panel.hidden=false;panel.scrollTop=0}
function frame(l,anim=true){const X=l.map(p=>mx(p[2])),Y=l.map(p=>my(p[1])),w=map.clientWidth,h=map.clientHeight,k=Math.min(60,(w*.72)/Math.max(1,Math.max(...X)-Math.min(...X)),(h*.6)/Math.max(1,Math.max(...Y)-Math.min(...Y))),cx=(Math.max(...X)+Math.min(...X))/2,cy=(Math.max(...Y)+Math.min(...Y))/2;(anim?mz.go:mz.set)(w/2-cx*k,h/2-cy*k,k)}
const REG={'Old country':p=>p[2]>21&&p[2]<30.5&&p[1]>46&&p[1]<50.5,'Lithuania and Belarus':p=>p[2]>21&&p[2]<30.5&&p[1]>51.5,'Belgium and France':p=>p[2]>-1&&p[2]<8&&p[1]>42&&p[1]<52,'Israel':p=>p[2]>34&&p[2]<36&&p[1]>29&&p[1]<34,'New York':p=>p[2]<-73&&p[2]>-75,'Everywhere':()=>1};
async function places(){if(mapOK)return drawPins();mapOK=1;frame(PLACES.filter(REG['Old country']),false);
 try{const d=await(await fetch('map.json')).json();base.append(el('path',{d:d.land,fill:'#f4f3ec'}),el('path',{d:d.rivers,fill:'none',stroke:'#c3dae1','stroke-width':1.2,'vector-effect':'non-scaling-stroke'}),el('path',{d:d.borders,fill:'none',stroke:'#cfcbbd','stroke-width':1,'vector-effect':'non-scaling-stroke'}))}catch(e){$('.credit').textContent='The map outline did not load. The places are still in position.'}}

/* ---------- summary ---------- */
function summary(){const n=Object.keys(P).length,g=l=>Object.values(P).filter(p=>p.line===l).length;
 const T={a:'From Mendel Chaim, who leased land in Bukovina, to Sam, sent alone to New York. The gravestone says they were Levites.',b:'A once-wealthy Galician family. A handwritten letter claims a line back to the 1600s, still unproven.',c:'Villagers in the Carpathians. Miriam and her brother got out. Their parents and a sister did not.',d:'Nine children on a farm. The grandparents paid for Miriam’s passage.',e:'Kohanim from Slonim. Dovid went to Jerusalem alone, and is remembered for his vow of silence.',f:'They came to Jerusalem in 1852, because a girl of twelve had it written into her marriage contract.',g:'A rabbi’s family from Lithuania. A brother in New York helped Renee’s parents get their visas.',h:'From Ariogala, a small Lithuanian town. Golda died young, and her sister was killed there.'};
 $('#sum').innerHTML=`<div class="wrap"><div class="hero"><div><h2>From Bukovina and Galicia to Brooklyn</h2><p class="lead">Mel’s father came from farmland outside Czernowitz, and his mother from a village in the Carpathians. His wife, Renee, was born in Antwerp to a father from Jerusalem and a mother from Lithuania. This site gathers what the family saved, says where each fact comes from, and lists what is still missing.</p><dl class="nums"><div><dt>people</dt><dd>${n}</dd></div><div><dt>pictures and documents</dt><dd>${ART.length}</dd></div><div><dt>generations back</dt><dd>4</dd></div></dl></div><figure><button data-a="family1912" style="padding:0"><img src="img/family1912.jpg" alt="The David family in Zuczka, 1912"></button><figcaption>Zuczka, winter 1912. Sam, far left, was in New York and had his picture added.</figcaption></figure></div>
 <h2>Eight families</h2><p class="lead">One for each of Mel’s grandparents, then one for each of Renee’s.</p><div class="four">${Object.entries(LINES).map(([k,v])=>`<button data-tree="${CHART[k]}" style="background:${TINT[k]}"><b>${v[0]}</b><span>${v[1]} · ${g(k)} people</span><span>${T[k]}</span></button>`).join('')}</div>
 <div class="find" style="margin-top:62px"><button data-a="yichus" aria-label="Open the Yichus letter"><img src="img/yichus.jpg" alt="The handwritten Hebrew Yichus letter"></button><div><h2>The letter that may take the tree back 400 years</h2><p>The family notebook mentions a “Yichus letter” that Hilda owned. A photograph of it sits near the end of her memoir. It opens with Esther, daughter of the late Shmuel Aharon.</p><p>In a separate interview Hilda had said that Gisella’s father had a sister called Esther Sokal Schwartz. If this is the same Esther, Shmuel Aharon was probably Sam’s great-grandfather. The letter places the family near Kolomyia, and Gisella’s death record shows that she was born there. From him the letter climbs through R. Reuven Sokal and a family of rabbis named Katz to a brother of the Shach, who lived in the 1600s.</p><p>This is a family tradition, read from a photograph. Names that rest on it carry a star and a dashed border on the tree, which means <b>not confirmed lineage</b>. The full list is below, including four the letter does not say enough about to place.</p><p><button class="btn" data-p="shmuela" style="padding:10px 18px;font:15px 'Instrument Sans',sans-serif">Start with Shmuel Aharon</button></p></div></div>
 <h2>Names in the Yichus letter</h2><p class="lead">Everyone it mentions, and whether anything else supports the claim. Unless marked otherwise, the letter is the only source.</p><div class="gt">${LETTER.map(l=>{const c=!['esther','shalom','fanny'].includes(l[2]);return`<div><b>${l[2]?`<button class="lk" data-p="${l[2]}">${l[0]}</button>`:l[0]}</b><span class="gr ${c?'g3':'g1'}">${c?'Not confirmed':'Has support'}</span><p>${l[1]}.${l[3]?` <i>${l[3]}</i>`:''}</p></div>`}).join('')}</div>
 <h2 id="proof">What is proven</h2><p class="lead">Every link starts out unproven. These ${['','one','two','three','four','five','six','seven','eight','nine'][PROOFS.length]||PROOFS.length} passed, each on papers read from the image itself.</p>${PROOFS.map(p=>`<details class="q"><summary>${p.t}<span class="gr g0">Proven</span></summary><div><button data-a="${p.a}" class="crop"><img src="img/crop-${p.a}.jpg" alt="${p.c}" loading="lazy"></button><p class="sub">${p.c}. Open for the whole page.</p><ul>${p.w.map(w=>`<li dir="auto">${w}</li>`).join('')}</ul><p><b>Conflicts and limits:</b> ${p.x}</p></div></details>`).join('')}
 <h2>How sure is each link?</h2><p class="lead">One generation at a time, from Mel upward and then from Renee. An ancestor is only as sure as the weakest link on the way up.</p>${[['mel',ANC],['renee',ANCR]].map(([root,ANC])=>`<h3>${P[root].n}</h3><div class="gt">${Object.keys(ANC).sort((a,b)=>ANC[a]-ANC[b]).filter(k=>k===root||LINKG[k]<3).flatMap(k=>['f','m'].map(s=>{const g=GRADES[k]?.[s],q=P[k][s];if(!g)return ANC[k]<4?`<div><b>${s==='f'?'Father':'Mother'} of ${P[k].n}</b><span class="gr g3">${q?'First name unknown':'Open slot'}</span><p>Nobody has been named yet.</p></div>`:'';return`<div><b><button class="lk" data-p="${q}">${P[q].n}</button><small>${s==='f'?'father':'mother'} of ${P[k].n}</small></b>${badge(g[0])}<p>${g[1]}${g[2]?` <i>Next: ${g[2]}.</i>`:''}</p></div>`})).join('')}</div>`).join('')}
 <h2>Leads, not facts</h2><p class="lead">Ideas worth chasing. None of them counts as a fact yet.</p>${LEADS.map(l=>`<details class="q"><summary>${l[0]}${badge(l[1])}</summary><div><p><b>For:</b> ${l[2]}</p><p><b>Caution:</b> ${l[3]}</p><p><b>To settle it:</b> ${l[4]}.</p></div></details>`).join('')}
 <h2 id="questions">Questions to settle</h2><p class="lead">Where the papers disagree or stop. Each one has the evidence on both sides and who could answer it.</p>${QUESTIONS.map((q,i)=>`<details class="q"${i<1?' open':''}><summary>${q.q}<span>${q.st}</span></summary><div><p>${q.a}</p><ul>${q.e.map(e=>`<li dir="auto">${e}</li>`).join('')}</ul><p><b>To settle it:</b> ${q.w}</p>${`<div class="strip" style="margin:0;padding:4px 0">${q.art.map(a=>`<button data-a="${a}" aria-label="${A[a].t}"><img src="th/${a}.jpg" alt="" loading="lazy"></button>`).join('')}</div>`}</div></details>`).join('')}
 <h2>Where to look next</h2><p class="lead">In rough order of how much each could add.</p><ol class="recs">${RECORDS.map(r=>`<li><b>${r[2]?`<a href="${r[2]}" target="_blank" rel="noopener">${r[0]}</a>`:r[0]}</b><p>${r[1]}</p></li>`).join('')}</ol>
 <h2>What has been searched</h2><p class="lead">A blank only means something if you know where someone looked.</p><div class="gt">${CHECKED.map(c=>`<div><b>${c[0]}</b><p>${c[1]}</p><p>${c[2]}</p></div>`).join('')}</div>
 <h2>What is not here</h2><p class="lead">Contact details and full birth dates of living relatives, and some private papers. They stay in the family archive.</p><p class="sub">Researched and built with Claude, an AI, from the family’s own archive. Translations and conclusions marked as new should be checked by a person.</p></div>`}

/* ---------- chrome ---------- */
let view='tree';
function tools(){const t=$('#tools'),z=`<div class="pill"><button data-z=".8" aria-label="Zoom out">−</button><output id="zoom"></output><button data-z="1.25" aria-label="Zoom in">+</button><button id="fit" aria-label="Fit to screen" title="Fit to screen">⌖</button></div><div class="pill fs"><button id="full" aria-label="Full screen" title="Full screen">⛶</button></div>`;
 $('#key').innerHTML=view==='tree'&&isFan()?'<span><i></i>Record or family memory</span><span><i class="t"></i>* From the Yichus letter, not confirmed</span><span><i style="background:#fdfcf9;border:1px dotted #8c8877"></i>Not known yet</span>':view==='tree'&&mode==='all'?'<span>Each column is one generation</span><span><i class="d"></i>Mel’s and Renee’s direct lines</span><span><i class="t"></i>* From the Yichus letter, not confirmed</span>':'';
 if(view==='tree')t.innerHTML=`${isFan()?`<div class="pill"><select id="gen" aria-label="Generations">${[3,4,5,6,8,11].map(n=>`<option value="${n}"${n===gens?' selected':''}>${n} generations</option>`).join('')}</select></div>`:''}${mode in ROOTS&&mode!=='mel'?`<div class="pill"><button id="desc" aria-pressed="${desc}">${desc?'Hide':'Show'} descendants</button></div>`:''}${isFan()||mode==='all'?`<div class="pill"><button id="unp" aria-pressed="${unproven}">${unproven?'Hide':'Show'} unconfirmed</button></div>`:''}<div class="pill"><select id="mode" aria-label="Chart type"><option value="fan">Mel’s fan chart</option><option value="fanr"${mode==='fanr'?' selected':''}>Renee’s fan chart</option><option value="all"${mode==='all'?' selected':''}>Whole family</option>${Object.entries(ROOTS).map(([k,v])=>`<option value="${k}"${k===mode?' selected':''}>${k==='mel'?v[0]:v[0]+' cousins'}</option>`).join('')}</select></div>`+z;
 else if(view==='places')t.innerHTML=`<div class="pill"><select id="reg" aria-label="Region">${Object.keys(REG).map(r=>`<option>${r}</option>`).join('')}</select></div><div class="pill"><select id="era" aria-label="Years"><option value="">All years</option>${[['1600-1859','Before 1860'],['1860-1913','1860 – 1913'],['1914-1938','1914 – 1938'],['1939-1945','1939 – 1945'],['1946-2030','After 1945']].map(e=>`<option value="${e[0]}"${era===e[0]?' selected':''}>${e[1]}</option>`).join('')}</select></div>`+z;
 else{t.innerHTML='';return}
 const m=view==='places'?mz:pz;$('#zoom').textContent=Math.round(m.v.k*100)+'%';$$('[data-z]',t).forEach(b=>b.onclick=()=>m.by(+b.dataset.z));$('#fit').onclick=()=>view==='places'?frame(PLACES.filter(REG[$('#reg').value])):fit();
 if($('#unp'))$('#unp').onclick=()=>{unproven=!unproven;draw();tools();fit()};
 if($('#desc'))$('#desc').onclick=()=>{desc=!desc;draw();tools();fit()};
 $('#full').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
 const on=(s,f)=>{const e=$(s);if(e)e.onchange=()=>f(e.value)};on('#gen',v=>{gens=+v;draw();fit()});on('#mode',v=>{mode=v;draw();tools();fit()});on('#reg',v=>frame(PLACES.filter(REG[v])));on('#era',v=>{era=v;drawPins()})}
const BUILD={artifacts:gallery,timeline,summary},built={};
function go(v){const ch=v!==view;view=v;$$('.view').forEach(s=>s.hidden=s.id!=='v-'+v);$$('#tabs a').forEach(a=>a.hash==='#'+v?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));if(BUILD[v]&&!built[v]){built[v]=1;BUILD[v]()}tools();if(v==='places')places();if(v==='tree'){draw();if(!fitted.t){fitted.t=1;fit(false)}}return ch}
function route(){const h=location.hash.slice(1).replace('p-melsid','p-mel');if(box.open&&!h.startsWith('a-'))box.close();if(h.startsWith('p-')&&P[h.slice(2)]){if(!$('#tabs [aria-current]'))go('tree');open(h.slice(2));focus(h.slice(2))}else if(h.startsWith('a-')&&A[h.slice(2)]){go('artifacts');show(h.slice(2))}else{if(!panel.hidden)close();go(['artifacts','timeline','places','summary'].includes(h)?h:'tree')}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-p],[data-a],[data-tree],[data-n],[data-x],.x');if(!b)return;if(b.matches('.x'))return close();if('x'in b.dataset)return box.close();if(b.dataset.n)return step(+b.dataset.n);if(b.dataset.a)return show(b.dataset.a);if(b.dataset.tree){mode=b.dataset.tree;history.replaceState(null,'','#tree');go('tree');draw();return fit(false)}if(b.dataset.p){if(box.open)box.close();if(view==='summary'&&b.matches('.btn'))go('tree');open(b.dataset.p);if(view==='tree')focus(b.dataset.p)}});
addEventListener('hashchange',route);$('#home').onclick=()=>{close();mode='fan';gens=11;unproven=true;history.replaceState(null,'','#tree');go('tree');draw();fit()};
addEventListener('resize',()=>{if(view==='tree')fit(false);if(view==='places')drawPins()});

/* search */
const find=$('#find'),q=$('#q');let hi=0;const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/ł/g,'l').toLowerCase();
const IX=[...Object.entries(P).map(([k,p])=>({k:'p',id:k,t:p.full||p.n,s:'',h:norm([p.n,p.full,p.he,p.y].join(' '))})),...ART.map(a=>({k:'a',id:a.id,t:a.t,s:a.k+(a.d?' · '+a.d:''),h:norm([a.t,a.s,a.k,a.d,a.tx?.[1],...(a.hl||[])].join(' '))})),...PLACES.map((p,i)=>({k:'l',id:i,t:p[0],s:'Place',h:norm(p[0]+' '+p[4])}))];
function hits(){const w=norm(q.value).split(/\s+/).filter(Boolean),l=(w.length?IX.filter(i=>w.every(x=>i.h.includes(x))).sort((a,b)=>w.every(x=>norm(b.t).includes(x))-w.every(x=>norm(a.t).includes(x))):IX.filter(i=>['mel','sam','miriam','josef','gisella','rivka','tzvi','renee','moshec','malkak'].includes(i.id))).slice(0,30);hi=0;$('#hits').innerHTML=l.map((i,n)=>`<button class="${n?'':'on'}" data-k="${i.k}" data-i="${i.id}">${i.k==='p'?face(i.id):i.k==='a'?`<span class="av"><img src="th/${i.id}.jpg" alt=""></span>`:'<span class="av" style="background:#3d4f4c;color:#fff">◉</span>'}<span>${i.t}<small>${i.k==='p'?kin(i.id):i.s}</small></span></button>`).join('')||'<p style="padding:8px 14px">Nothing matches. Try a different spelling: names were written many ways.</p>'}
const pick=b=>{if(!b)return;find.close();const{k,i}=b.dataset;if(k==='p'){go('tree');open(i);focus(i)}else if(k==='a')show(i);else{go('places');place(+i);const p=PLACES[i],z=Math.max(mz.v.k,12);mz.go((map.clientWidth-(innerWidth>1000?430:0))/2-mx(p[2])*z,map.clientHeight*(innerWidth<760?.18:.5)-my(p[1])*z,z)}};
const ask=()=>{if(box.open)box.close();q.value='';hits();find.showModal();q.focus()};$('#searchb').onclick=ask;q.oninput=hits;$('#hits').onclick=e=>pick(e.target.closest('button'));
q.onkeydown=e=>{const b=$$('#hits button');if(e.key==='Enter'){e.preventDefault();pick(b[hi])}else if(/Arrow(Up|Down)/.test(e.key)&&b.length){e.preventDefault();b[hi]?.classList.remove('on');hi=(hi+(e.key==='ArrowDown'?1:-1)+b.length)%b.length;b[hi].classList.add('on');b[hi].scrollIntoView({block:'nearest'})}};
addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();find.open?find.close():ask()}else if(e.key==='Escape'&&!panel.hidden&&!$('dialog[open]'))close()});
for(const d of[find,$('#fix'),$('#who')])d.addEventListener('click',e=>{if(e.target===d)d.close()});

/* who is looking: changes the wording of every relationship */
const who=$('#who'),whoB=$('#whob');
function whoLabel(){whoB.textContent=me==='mel'?'Who are you?':'You: '+first(me);whoB.setAttribute('aria-label',me==='mel'?'Choose who you are':`You are viewing as ${P[me].full||P[me].n}. Change`)}
function whoList(){const w=norm($('#whoq').value).split(/\s+/).filter(Boolean),l=Object.keys(P).filter(k=>k!=='mel'&&P[k].living&&w.every(x=>norm([P[k].n,P[k].full].join(' ')).includes(x))).slice(0,40);
 $('#whol').innerHTML=(me!=='mel'?`<button data-me="mel">${face('mel')}<span>Go back to Mel’s view<small>Relationships described from Mel</small></span></button>`:'')+(l.map(k=>`<button data-me="${k}"${k===me?' class="on" aria-current="true"':''}>${face(k)}<span>${P[k].full||P[k].n}<small>${KIN.describe('mel',k)}</small></span></button>`).join('')||'<p style="padding:8px 14px">No living relative by that name is in the tree yet.</p>')}
function setMe(id){me=id;$('#tip').hidden=true;try{id==='mel'?localStorage.removeItem('me'):localStorage.setItem('me',id)}catch{}
 whoLabel();who.close();say(me==='mel'?'Relationships are described from Mel again.':`Hello ${first(me)}. Tap anyone to see how they are related to you.`);const tab=$('[role=tab][aria-selected=true]',panel)?.textContent;if(!panel.hidden&&sel)open(sel,tab);else if(view==='tree')draw()}
whoB.onclick=()=>{$('#whoq').value='';whoList();who.showModal();$('#whol').scrollTop=0};$('#whox').onclick=()=>who.close();$('#whoq').oninput=whoList;$('#whol').onclick=e=>{const b=e.target.closest('[data-me]');if(b)setMe(b.dataset.me)};whoLabel();

/* corrections: the page keeps nothing, so it hands over text to send */
function fixer(about=''){const d=$('#fix');d.innerHTML=`<h2>Add or correct something</h2><p>Write what you know and how you know it. Then copy it and send it to whoever shared this page with you. Nothing is sent from here.</p><textarea id="fixt" aria-label="Your note"></textarea><div class="row" style="margin-bottom:0"><button class="btn" id="copy">Copy note</button><button class="btn l" id="fixx">Close</button></div>`;$('#fixt').value=about?`About: ${about}\n\nWhat should change:\n\nHow I know:\n`:'Who or what this is about:\n\nWhat I know:\n\nHow I know:\n';$('#fixx').onclick=()=>d.close();$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#fixt').value);$('#copy').textContent='Copied'}catch{$('#fixt').select();$('#copy').textContent='Press ⌘C or Ctrl+C'}};d.showModal()}
$('#add').onclick=()=>fixer(sel?P[sel].full||P[sel].n:'');
route();document.fonts?.ready.then(()=>{if(view==='tree')draw()});
let sayT;function say(t){const s=$('#said');s.textContent=t;s.hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>s.hidden=true,4500)}

/* Phones keep an old copy of the page open for days. When someone comes back, ask the site when it last changed
   and reload once if this copy is older. GitHub Pages gives every file the same date each time it publishes. */
async function fresh(){if(!/^https/.test(location.protocol)||document.hidden||$('dialog[open]'))return;
 try{const r=await fetch(location.pathname,{method:'HEAD',cache:'no-store'}),now=Date.parse(r.headers.get('last-modified')),mine=Date.parse(document.lastModified);
 if(!r.ok||!(now>mine)||sessionStorage.getItem('fresh')===String(now))return;
 await Promise.all([location.pathname,'style.css',...[...document.scripts].map(s=>s.getAttribute('src')).filter(Boolean)].map(f=>fetch(f,{cache:'reload'})));
 sessionStorage.setItem('fresh',String(now));location.reload()}catch{}}
fresh();document.addEventListener('visibilitychange',fresh);addEventListener('pageshow',e=>{if(e.persisted)fresh()});
