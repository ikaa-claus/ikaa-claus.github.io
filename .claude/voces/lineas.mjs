import fs from 'fs';import {PASOS} from '/tmp/w/h.mjs';const s=fs.readFileSync('/home/user/ikaa-claus.github.io/ikaa/gasolinera/index.html','utf8');
const l=PASOS.flatMap(p=>p.d.map(([q,t],i)=>({id:p.i+'_'+i,q,s:t})));for(const m of s.matchAll(/(\w+): \{ n: '[^']*', t: '[^']*', xp: \d+, v: '([^']*)'/g))l.push({id:'s_'+m[1],q:'J',s:m[2]});
const v=s.match(/VOZ = \{ libre: '([^']*)', linea: '([^']*)'/);l.push({id:'s_libre',q:'J',s:v[1]},{id:'s_linea',q:'J',s:v[2]});let i=0;for(const m of s.matchAll(/^  \{ v: \['[^']*', '([^']*)'\](?:, m: \['[^']*', '([^']*)'\])?/gm)){l.push({id:`t_${i}v`,q:'J',s:m[1]});if(m[2])l.push({id:`t_${i}m`,q:'J',s:m[2]});i++}
fs.writeFileSync('/tmp/voz/todo.json',JSON.stringify(l));console.log(l.length,l.reduce((a,x)=>a+x.s.length,0));
