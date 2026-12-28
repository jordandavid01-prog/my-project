'use strict';
/* Works out how two people in the tree are related, from the parent and spouse links in people.js. */
function kinship(P){
 // Uses only the sex recorded as s. The f and m slots just hold two parents, so they say nothing about it.
 const word=(id,m,f,either)=>({m,f}[P[id].s]||either);
 const up=(id,d=0,o={})=>{if(!id||o[id]<=d)return o;o[id]=d;up(P[id].f,d+1,o);up(P[id].m,d+1,o);return o};
 const great=(n,w)=>n<=0?w:n===1?'great-'+w:n===2?'great-great-'+w:n+'× great-'+w;
 const ord=n=>['','first','second','third','fourth','fifth','sixth'][n]||n+'th';
 const spouses=id=>P[id].sp||[];
 function nearest(v,id){const a=up(v),b=up(id);let best;for(const k in b)if(k in a&&(!best||a[k]+b[k]<best[1]+best[2]))best=[k,a[k],b[k]];return best}
 function blood(v,id){ // what id is to v, or '' if they share no ancestor
  const n=nearest(v,id);if(!n)return'';const[,a,b]=n;
  if(!a)return b===1?word(id,'son','daughter','child'):great(b-2,word(id,'grandson','granddaughter','grandchild'));
  if(!b)return a===1?word(id,'father','mother','parent'):great(a-2,word(id,'grandfather','grandmother','grandparent'));
  if(a===1&&b===1)return word(id,'brother','sister','brother or sister');
  if(b===1)return a>2?word(id,great(a-2,'uncle'),great(a-2,'aunt'),great(a-2,'uncle')+' or '+great(a-2,'aunt')):word(id,'uncle','aunt','uncle or aunt');
  if(a===1)return word(id,great(b-2,'nephew'),great(b-2,'niece'),great(b-2,'niece')+' or '+great(b-2,'nephew'));
  const r=Math.abs(a-b);return ord(Math.min(a,b)-1)+' cousin'+(r?r===1?', once removed':r===2?', twice removed':', '+r+' times removed':'')}
 const partner=id=>word(id,'husband','wife','spouse');
 function relation(v,id){ // 'grandfather', 'husband’s uncle', 'mother-in-law', or ''
  const b=blood(v,id);if(b)return b;
  if(spouses(v).includes(id))return partner(id);
  for(const s of spouses(v)){const n=nearest(s,id);if(!n)continue;const[,x,y]=n;
   if(x===1&&!y)return word(id,'father','mother','parent')+'-in-law';
   if(x===1&&y===1)return word(id,'brother-in-law','sister-in-law','brother- or sister-in-law');
   return partner(s)+'’s '+blood(s,id)}
  for(const s of spouses(id)){const n=nearest(v,s);if(!n)continue;const[,x,y]=n;
   if(!x&&y===1)return word(id,'son-in-law','daughter-in-law','son- or daughter-in-law');
   if(x===1&&y===1)return word(id,'brother-in-law','sister-in-law','brother- or sister-in-law')}
  return''}
 function describe(v,id){ // the line under a person's name
  const own=v==='mel'?'Mel’s ':'your ',cap=s=>s[0].toUpperCase()+s.slice(1);
  if(v===id)return v==='mel'?'The centre of this tree':'This is you';
  if(v==='mel'){const b=blood(v,id);if(b)return own+b}
  else{const r=relation(v,id);if(r)return cap(own+r)}
  // The page speaks as Mel by default, so his wife's side is described from her: “Renee’s grandfather”
  const hers=k=>{for(const s of spouses(v))if(s!==k){const b=blood(s,k);if(b)return P[s].n.split(' ')[0]+'’s '+b}return''};
  if(v==='mel'&&hers(id))return hers(id);
  for(const s of spouses(id)){const h=v==='mel'&&!blood(v,s)&&hers(s);if(h)return word(id,'Husband of ','Wife of ','Married to ')+P[s].n+', '+h;const r=v==='mel'?'':relation(v,s);return word(id,'Husband of ','Wife of ','Married to ')+P[s].n+(r?', '+own+r:'')}
  return''}
 function line(v,id){ // everyone on the way from id to v by descent, or null
  const n=nearest(v,id);if(!n)return null;const top=n[0];
  const to=from=>{const o=[];let c=from;while(c!==top){o.push(c);const f=P[c].f?up(P[c].f)[top]:undefined,m=P[c].m?up(P[c].m)[top]:undefined;c=m===undefined||f<=m?P[c].f:P[c].m}return o};
  return[...to(id),top,...to(v).reverse()]}
 function path(v,id){
  const l=line(v,id);if(l)return l;if(spouses(v).includes(id))return[id,v];
  for(const s of spouses(v)){const l=line(s,id);if(l)return[...l,v]}
  for(const t of spouses(id)){const l=line(v,t);if(l)return[id,...l]}
  for(const t of spouses(id))for(const s of spouses(v)){const l=line(s,t);if(l)return[id,...l,v]}
  return null}
 return{up,blood,relation,describe,path}}
if(typeof module!=='undefined')module.exports=kinship;
