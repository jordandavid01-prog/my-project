const fs=require('fs');const f=new Function(fs.readFileSync('people.js','utf8')+fs.readFileSync('archive.js','utf8')+fs.readFileSync('evidence.js','utf8')+';return{GRADES,LEVELS,MEANS,gradeOf,PROOFS,LEADS,LETTER,PEOPLE,ART,PLACES,QUESTIONS,REPORTS,SHELVES,SHELF_OF,START,shelfOf}')();const P=f.PEOPLE,b=[];
for(const k in P){for(const r of[P[k].f,P[k].m,...(P[k].sp||[])])if(r&&!P[r])b.push(k+'>'+r);for(const r of P[k].sp||[])if(P[r]&&!(P[r].sp||[]).includes(k))b.push(k+'<>'+r)}
// An id used twice silently hides the first person
{const seen={};for(const m of fs.readFileSync('people.js','utf8').matchAll(/^([a-z]\w*):\{n:/gm)){if(seen[m[1]])b.push('id used twice: '+m[1]);seen[m[1]]=1}}
console.log('lint',b,Object.keys(P).length)
const G=f.GRADES,bad=[],arts=new Set(f.ART.map(a=>a.id));for(const c in G)for(const k in G[c]){if(!P[c]||!P[P[c][k]])bad.push(c+'.'+k+' has no such parent');if(!f.LEVELS.includes(G[c][k][0]))bad.push(c+'.'+k+' bad grade')}
for(const l of f.LEVELS)if(!f.MEANS[l])bad.push('no meaning for '+l);for(const k in P)for(const x of['f','m'])if(P[k][x]&&P[k].conf!=='mem'&&!(G[k]||{})[x])bad.push(k+'.'+x+' rests on a record but is not graded');
const up=[],go=id=>{const p=P[id];for(const k of['f','m'])if(p[k]){if(!/unknown/.test(P[p[k]].n)&&!(G[id]||{})[k])bad.push(id+'.'+k+' not graded');go(p[k])}};go('mel');go('renee');
for(const a of f.ART)if(!f.shelfOf(a))bad.push('no shelf for '+a.id+' ('+a.k+')');for(const x of[...Object.values(f.SHELF_OF).flat(),...f.START])if(!arts.has(x))bad.push('shelf list names a missing document '+x);
for(const x of f.PROOFS)if(!arts.has(x.a)||!fs.existsSync('img/crop-'+x.a+'.jpg'))bad.push('proof crop '+x.a);for(const l of f.LEADS)if(l.length!==5||!f.LEVELS.includes(l[1]))bad.push('lead '+l[0]);
for(const l of f.LETTER)if(l[2]&&!P[l[2]])bad.push('letter '+l[0]);
for(const r of f.REPORTS){for(const x of r.p)if(!P[x])bad.push('report person '+x);for(const x of r.pl)if(!f.PLACES.some(q=>q[0]===x))bad.push('report place '+x)}
for(const q of f.QUESTIONS){if(!Array.isArray(q.e)||!Array.isArray(q.p)||!Array.isArray(q.art))bad.push('question '+q.q+' needs e, p and art');for(const x of q.p||[])if(!P[x])bad.push('question person '+x);for(const x of q.art||[])if(!arts.has(x))bad.push('question document '+x)}
console.log('grades',bad)
// Relationship wording, from different people's points of view
{const K=require('./kin.js')(P),wrong=[];const is=(v,id,want)=>{const got=K.describe(v,id);if(got!==want)wrong.push(`${v} to ${id}: "${got}", expected "${want}"`)};
is('mel','mel','The centre of this tree');is('mel','sam','Mel’s father');is('mel','josef','Mel’s grandfather');is('mel','steven','Mel’s son');is('mel','liam','Mel’s great-grandson');is('mel','renee','Wife of Mel David');is('mel','sid','Mel’s brother');
is('noah','noah','This is you');is('noah','mel','Your grandfather');is('noah','josef','Your great-great-grandfather');is('noah','jordan','Your brother');is('noah','michael','Your uncle');is('noah','emily','Your first cousin');is('noah','liam','Your first cousin, once removed');is('noah','sid','Your great-uncle');is('noah','sophie','Your wife');
is('steven','josef','Your great-grandfather');is('liam','mel','Your great-grandfather');is('sid','steven','Your nephew');is('renee','sam','Your father-in-law');is('renee','josef','Your husband’s grandfather');is('sophie','steven','Your father-in-law');is('sophie','mel','Your husband’s grandfather');is('nicole','michael','Your husband’s uncle');
is('mel','moshec','Renee’s father');is('mel','dovido','Renee’s grandfather');is('mel','geri','Renee’s sister');is('mel','steven','Mel’s son');is('mel','shmuelm','Husband of Sarah Oppenheim Moed, Renee’s aunt');is('steven','moshec','Your grandfather');is('noah','moshec','Your great-grandfather');is('noah','geri','Your great-aunt');is('geri','renee','Your sister');
if(P.renee.living)wrong.push('Renee is still listed as living');for(const k in P)if((P[k].f&&P[P[k].f].s==='f')||(P[k].m&&P[P[k].m].s==='m'))wrong.push(k+' has mother and father swapped');for(const k in P)if(P[k].living&&P[k].d)wrong.push(k+' has a death year and is marked living');
for(const v in P)for(const id in P){const t=K.describe(v,id),l=K.path(v,id);if(/undefined|NaN/.test(t))wrong.push(v+' to '+id+': '+t);if(l&&(l[0]!==id||l.at(-1)!==v||l.some((x,i)=>i&&![P[x].f,P[x].m,...(P[x].sp||[])].includes(l[i-1])&&![P[l[i-1]].f,P[l[i-1]].m].includes(x))))wrong.push('path '+v+' to '+id)}
console.log('kin',wrong)}
