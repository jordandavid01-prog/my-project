const fs=require('fs');const f=new Function(fs.readFileSync('people.js','utf8')+fs.readFileSync('archive.js','utf8')+';return{PEOPLE,ART,PLACES,QUESTIONS}')();const P=f.PEOPLE,b=[];
for(const k in P){for(const r of[P[k].f,P[k].m,...(P[k].sp||[])])if(r&&!P[r])b.push(k+'>'+r);for(const r of P[k].sp||[])if(P[r]&&!(P[r].sp||[]).includes(k))b.push(k+'<>'+r)}
console.log('lint',b,Object.keys(P).length)
