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
fs.writeFileSync('data/data.json',JSON.stringify(out));console.log(JSON.stringify(out).length,out.i.length,out.m[mi['Wave Crash']],Object.keys(out.y).length);
