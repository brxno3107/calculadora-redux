process.chdir(require('path').join(__dirname,'..'));
const D=require('./extrair-docs.js'),fs=require('fs');
const moves=Object.values(D.keep).map(m=>m.n).sort(),mi=Object.fromEntries(moves.map((n,i)=>[n,i]));
const tidy=(s='')=>s.replace(/^LEADER /,'').replace(/ - Hoenn Leader/,'').replace(/\b([A-ZÉ])([A-ZÉ]+)\b/g,(m,a,b)=>['TM','HM','PWT'].includes(m)?m:a+b.toLowerCase());
const out={p:Object.values(D.sp).map(s=>[s.n,s.bs,s.t,s.w,s.nfe?1:0,[...new Set(s.ab)],(s.lu||[]).map(([l,m])=>[l,mi[m]])]),
 m:moves.map(n=>{const {num,n:_,...m}=Object.values(D.keep).find(x=>x.n===n);return [n,m.bp,m.t,m.c==='Status'?'T':m.c[0],m.acc,Object.fromEntries(Object.entries(m).filter(([k,v])=>!['bp','t','c','acc'].includes(k)&&v!==undefined&&v!==false))]}),
 t:D.T.map(t=>({n:tidy(t.name),a:t.area,u:t.sub||undefined,b:(t.boss||/^[A-Z][A-Z]{2,}/.test(t.name.replace(/^LEADER /,'')))?1:undefined,r:t.req||undefined,s:t.sh||undefined,d:t.mode==='all'?undefined:t.mode,f:t.fmt,st:t.st,p:t.p.map(p=>[p.s,p.a||'',p.l,p.i||'',p.m.filter(Boolean).map(m=>mi[m]),p.st||'',(p.g||'').replace(/Nate\/Rosa.*/,'Parceiro').replace(/^Partner /,'Parceiro ').replace(/^Cheren's team.*/,'Parceiro Cheren').replace(/^Hugh's team.*/,'Parceiro Hugh').replace(/ - \((Left|Right).*/,'').replace(/^Left side:? ?/i,'Esquerda ').replace(/^Right side:? ?/i,'Direita ').trim()])})),
 i:Object.values(D.itn).filter(i=>!/ (Ball|Mail|Fossil|Key|Case|Ticket|Pass|Scarf|Repel|Potion|Shard)$|^(TM|HM)\d|^Mail/.test(i)||/Iron Ball|Light Ball|Smoke Ball|Silk Scarf|Choice Scarf|Red Orb/.test(i)).sort(),
 y:D.TYPE_CHART[8]};
delete out.y.Stellar;
{const X=JSON.parse(fs.readFileSync('data/savetab.json')),nid=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),byId=Object.fromEntries(out.i.map((n,i)=>[nid(n),i]));
const {Dex}=require('@pkmn/dex');const num={};for(const m of Object.values(D.keep))if(!/^Hidden Power ./.test(m.n)&&m.num<560)num[m.num]=mi[m.n];
const rep=D.reps.map(([o,n])=>{num[Dex.moves.get(o).num]=mi[n];return [Dex.moves.get(o).num,o,n]});if(rep.some(r=>!(r[0]>0)))throw rep;
const F={351:['','-Sunny','-Rainy','-Snowy'],386:['','-Attack','-Defense','-Speed'],413:['','-Sandy','-Trash'],479:['','-Heat','-Wash','-Frost','-Fan','-Mow'],487:['','-Origin'],492:['','-Sky'],550:['','-Blue-Striped'],641:['','-Therian'],642:['','-Therian'],645:['','-Therian'],646:['','-White','-Black'],647:['','-Resolute']};
const sp=[];for(const s of Object.values(D.sp))sp[s.num]??=s.n;const pi=Object.fromEntries(out.p.map((p,i)=>[p[0],i]));
const fm={};for(const k in F)fm[k]=F[k].map(x=>{const i=pi[sp[k]+x];if(i===undefined)throw k+x;return i});
const it={};for(const k in X.g){const i=byId[nid(X.g[k])];if(i!==undefined)it[k]=i}
const ab=[];for(const a of Dex.forGen(5).abilities.all())if(a.num>0&&a.num<165)ab[a.num]=a.name;
const used=new Set(D.T.flatMap(t=>t.p.map(p=>p.i)).filter(Boolean));console.log('itens de treinador sem índice:',[...used].filter(n=>!Object.values(it).some(i=>out.i[i]===n)).join());
out.ng=Object.fromEntries(out.i.map(n=>[n,Dex.forGen(5).items.get(n).naturalGift]).filter(x=>x[1]).map(([n,g])=>[n,[g.basePower,g.type]]));
out.sv={sp:sp.map((n,i)=>i?pi[n]:0),fm,mv:num,it,ab:ab.map(a=>a||0),gr:X.gr,ex:X.ex}}
// Família evolutiva de cada Pokémon, para a regra de repetidos.
{const {Dex}=require('@pkmn/dex'),d5=Dex.forGen(5),d8=Dex.forGen(8);const root=n=>{let s=d5.species.get(n);s=d5.species.get(s.baseSpecies);while(s.prevo&&d5.species.get(s.prevo).exists&&d5.species.get(s.prevo).num>0)s=d5.species.get(s.prevo);return s.num};out.fam=out.p.map(p=>root(p[0]));
// Efeitos dos golpes para o simulador, com as mudanças do Redux por cima.
const num=o=>o&&Object.fromEntries(Object.entries(o).filter(([k,v])=>v));
const R={'Wild Charge':{r:undefined},'Scald':{s:[{c:10,st:'brn'}]},'Rock Smash':{s:[{c:100,b:{def:-1}}]},'Power Gem':{s:[{c:10,b:{spd:-1}}]},'Strength':{s:[{c:10,sb:{atk:1}}]},'Poison Fang':{s:[{c:50,st:'tox'}]},'Headlong Rush':{sb:{def:-1,spd:-1}},'Psyshield Bash':{s:[{c:100,sb:{def:1,spd:1}}]},'Wave Crash':{r:[1,3]},'Crabhammer':{s:[{c:10,b:{def:-1}}]},'String Shot':{b:{spe:-2}}};
out.fx={};for(const m of out.m){const g8=d8.moves.get(m[0]),x=g8.exists?g8:Dex.moves.get(m[0]),self=['self','allies','allySide','allyTeam','adjacentAllyOrSelf'].includes(x.target),f={};
 if(x.boosts)f[self?'sb':'b']=num(x.boosts);if(x.self?.boosts)f.sb={...f.sb,...num(x.self.boosts)};if(x.selfBoost?.boosts)f.sb=num(x.selfBoost.boosts);if(x.status)f.st=x.status;if(x.heal)f.h=x.heal;if(x.recoil)f.r=x.recoil;if(x.drain)f.d=x.drain;if(x.selfdestruct)f.x=1;if(x.volatileStatus==='leechseed')f.ls=1;if(['protect'].includes(x.volatileStatus)||x.name==='Detect')f.pr=1;
 const s=(x.secondaries||[]).map(y=>({c:y.chance,b:num(y.boosts),sb:num(y.self?.boosts),st:y.status,fl:y.volatileStatus==='flinch'?1:undefined})).filter(y=>y.b||y.sb||y.st||y.fl);if(s.length)f.s=s;
 Object.assign(f,R[m[0]]);const c=JSON.parse(JSON.stringify(f));if(Object.keys(c).length)out.fx[m[0]]=c}}
// Encontros por área. Cada grupo: [subárea, método, [[pokémon, nível mínimo, máximo, %]]]
{const L=D.rd('Wild Area Changes.txt').split('\n'),areas=[],pi=Object.fromEntries(out.p.map((p,i)=>[p[0],i]));let ar=null,sub='',cols=[],post=0,bad=[];
 for(const l of L){if(/^Postgame Locations/.test(l))post=1;if(/^Hidden Grotto Guide/.test(l))break;let m=l.match(/^~{5} (.+?) ~{5}/);
  if(m){let [b,...s]=m[1].split(' - ');if(/^Virbank Complex/.test(m[1])){b=m[1].replace(' - Outside',' (externo)').replace(' - Inside',' (interno)');s=[]}if(/^Reversal|^Route 8,/.test(b))b=b.replace(', Moor of Icirrus',' e Moor of Icirrus');b=b.replace('Striation','Striaton');sub=s.join(' - ').replace(/^All (Seasons|Areas)$/,'');ar=areas.find(x=>x.n===b);if(!ar)areas.push(ar={n:b,post:post||undefined,g:[]});cols=[];continue}
  if(!ar)continue;const parts=[l.slice(0,41),l.slice(41)];
  parts.forEach((p,c)=>{p=p.trim();if(!p)return;const h=p.match(/^((?:Grass|Surf|Fish|Cave|Bridge|Sewer|Sand|Swamps|Floor|Rooms|Roof|Dust|Special)[^:%]*?):?$/);if(h&&!/Lv\./.test(p)){const g=[sub,h[1].replace(/:$/,''),[]];ar.g.push(g);cols[c]=g;if(c===0&&!l.slice(41).trim())cols[1]=null;return}
   const e=p.match(/^(.+?)\s*(?:Lv\.?)?\s*(\d+)(?:-(\d+))?\s+(\d+)%/);if(e){let n=e[1].trim().replace(/^Basculin-R$/,'Basculin').replace(/^Basculin-B$/,'Basculin-Blue-Striped');const s=D.spFuzzy(n),cheio=c===0&&cols[1]&&!l.slice(41).trim()&&cols[0]&&cols[0][2].reduce((q,y)=>q+y[3],0)>=100,g=cheio?cols[1]:cols[c]||cols[0];if(!s||!g){bad.push(l);return}g[2].push([pi[s],+e[2],+(e[3]||e[2]),+e[4]])}else if(/%/.test(p))bad.push(p)})}
 for(const x of areas)x.g=x.g.filter(g=>g[2].length);const soma=areas.flatMap(x=>x.g.filter(g=>Math.abs(g[2].reduce((q,y)=>q+y[3],0)-100)>0).map(g=>`${x.n} ${g[0]} ${g[1]}: ${g[2].reduce((q,y)=>q+y[3],0)}%`));
 console.log('áreas',areas.length,'grupos',areas.reduce((q,x)=>q+x.g.length,0),'não lidos',bad.length,bad.slice(0,8));console.log('somas diferentes de 100%:',soma.join(' | '));out.w=areas}
out.sv.loc=JSON.parse(fs.readFileSync('data/savetab.json')).loc;
fs.writeFileSync('data/data.json',JSON.stringify(out));console.log(JSON.stringify(out).length,out.i.length,out.m[mi['Wave Crash']],Object.keys(out.y).length);
