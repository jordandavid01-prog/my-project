const fs=require('fs');const f=new Function(fs.readFileSync('people.js','utf8')+fs.readFileSync('archive.js','utf8')+fs.readFileSync('evidence.js','utf8')+';return{GRADES,LEVELS,PROOFS,LEADS,LETTER,PEOPLE,ART,PLACES,QUESTIONS,REPORTS}')();const P=f.PEOPLE,b=[];
for(const k in P){for(const r of[P[k].f,P[k].m,...(P[k].sp||[])])if(r&&!P[r])b.push(k+'>'+r);for(const r of P[k].sp||[])if(P[r]&&!(P[r].sp||[]).includes(k))b.push(k+'<>'+r)}
console.log('lint',b,Object.keys(P).length)
const G=f.GRADES,bad=[],arts=new Set(f.ART.map(a=>a.id));for(const c in G)for(const k in G[c]){if(!P[c]||!P[P[c][k]])bad.push(c+'.'+k+' has no such parent');if(!f.LEVELS.includes(G[c][k][0]))bad.push(c+'.'+k+' bad grade')}
const up=[],go=id=>{const p=P[id];for(const k of['f','m'])if(p[k]){if(!/unknown/.test(P[p[k]].n)&&!(G[id]||{})[k])bad.push(id+'.'+k+' not graded');go(p[k])}};go('mel');
for(const x of f.PROOFS)if(!arts.has(x.a)||!fs.existsSync('img/crop-'+x.a+'.jpg'))bad.push('proof crop '+x.a);for(const l of f.LEADS)if(l.length!==5||!f.LEVELS.includes(l[1]))bad.push('lead '+l[0]);
for(const l of f.LETTER)if(l[2]&&!P[l[2]])bad.push('letter '+l[0]);
for(const r of f.REPORTS){for(const x of r.p)if(!P[x])bad.push('report person '+x);for(const x of r.pl)if(!f.PLACES.some(q=>q[0]===x))bad.push('report place '+x)}
for(const q of f.QUESTIONS){if(!Array.isArray(q.e)||!Array.isArray(q.p)||!Array.isArray(q.art))bad.push('question '+q.q+' needs e, p and art');for(const x of q.p||[])if(!P[x])bad.push('question person '+x);for(const x of q.art||[])if(!arts.has(x))bad.push('question document '+x)}
console.log('grades',bad)
