process.chdir(require('path').join(__dirname,'..'));
const fs=require('fs');const V=require('@smogon/calc');
const ctx=new Function('D',fs.readFileSync('build/motor.min.js','utf8')+fs.readFileSync('src/gen.js','utf8')+';return{Calc,G,id}')(JSON.parse(fs.readFileSync('data/data.json')));
const {Calc:C,G,id}=ctx,g5=V.Generations.get(5);let n=0,bad=0,ko=0;
const same=[...G.species].filter(s=>{const o=g5.species.get(s.id);return o&&o.types.join()===s.types.join()&&['hp','atk','def','spa','spd','spe'].every(k=>o.baseStats[k]===s.baseStats[k])&&!s.types.includes('Steel')});
const mv=[...G.moves].filter(m=>{const o=g5.moves.get(m.id);return o&&m.basePower&&o.basePower===m.basePower&&o.type===m.type&&o.category===m.category&&!m.type.includes('Fairy')});
const its=['Life Orb','Choice Band','Eviolite','Leftovers','','Fire Gem','Muscle Band','Occa Berry'];let x=7;const r=a=>a[(x=(x*48271)%2147483647)%a.length];const w=['Sun','Rain','Sand',undefined,undefined],diff={};
for(let i=0;i<20000;i++){const a=r(same),d=r(same),m=r(mv),A={level:r([14,30,50]),item:r(its),ability:r(a.abs),nature:r(['Adamant','Modest','Hardy'])},Dd={level:r([14,30,50]),item:r(its),ability:r(d.abs),nature:'Bold'},f={weather:r(w)},crit=r([false,true]);
 const go=(L,g)=>{const q=L.calculate(g,new L.Pokemon(g,a.name,{...A,gender:'N'}),new L.Pokemon(g,d.name,{...Dd,gender:'N'}),new L.Move(g,m.name,{isCrit:crit}),new L.Field(f));return q};
 const p=go(C,G),q=go(V,g5);n++;if(JSON.stringify(p.damage)!==JSON.stringify(q.damage)){bad++;(diff[m.name]??=[]).push([p.damage[0],q.damage[0]])}else if(p.range()[1]>0){try{if(p.kochance(false).text!==q.kochance(false).text)ko++}catch(e){}}}
console.log({same:same.length,mv:mv.length,n,bad,ko},Object.entries(diff).map(([k,v])=>k+':'+v.length).join(' '));
const t=(a,ao,d,dо,m,o)=>{const q=C.calculate(G,new C.Pokemon(G,a,ao),new C.Pokemon(G,d,dо),new C.Move(G,m,o));return a+' '+m+' > '+d+' '+q.range()+' / '+q.defender.maxHP()+' '+JSON.stringify(q.kochance(false))};
console.log(t('Riolu',{level:14},'Munchlax',{level:14,statLevel:13},'Force Palm'));
console.log(t('Riolu',{level:14},'Munchlax',{level:14},'Force Palm'));
console.log(t('Munchlax',{level:14,statLevel:13},'Riolu',{level:14},'Tackle'), '| sem bug:',t('Munchlax',{level:14},'Riolu',{level:14},'Tackle'));
console.log(t('Togekiss',{level:50},'Serperior',{level:50},'Dazzling Gleam'),t('Luxray',{level:50},'Metagross',{level:50},'Crunch'));
console.log(t('Weavile',{level:50},'Dragonite',{level:50,ability:'Inner Focus'},'Triple Axel'));

const cat=[...G.moves].filter(m=>{const o=g5.moves.get(m.id)||V.Generations.get(8).moves.get(m.id);return o&&(o.category||'Status')!==m.category});console.log('categoria diferente',cat.map(m=>m.name+' '+m.category).join());const st=[...G.moves].filter(m=>m.category==='Status').length;console.log('status',st);if(bad>1||ko)process.exit(1);
