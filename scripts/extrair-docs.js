const fs=require('fs');const lib='@smogon/calc/dist/';
const {SPECIES}=require(lib+'data/species'),{MOVES}=require(lib+'data/moves'),{TYPE_CHART}=require(lib+'data/types'),{ITEMS}=require(lib+'data/items'),{ABILITIES}=require(lib+'data/abilities');
const {Dex}=require('@pkmn/dex');const d8=Dex.forGen(8),d5=Dex.forGen(5);
const id=s=>s.toLowerCase().replace(/♂/g,'m').replace(/♀/g,'f').replace(/é/g,'e').replace(/[^a-z0-9]/g,'');
const rd=f=>fs.readFileSync(require('path').join(__dirname,'..','docs',f),'utf8').replace(/\r/g,'').replace(/\u00a0/g,' ');
const log=[];
const lev=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(q[j-1]+1,p[j]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
const fuzzy=(name,map,kind)=>{const i=id(name);if(map[i])return map[i];let best=null,bd=3;for(const k in map){const x=lev(i,k);if(x<bd){bd=x;best=k}}log.push(`${kind}: "${name}" -> ${best?map[best]:'???'}`);return best?map[best]:null};
// ---------- moves
const mv={};
for(const g of [9,8]) for(const n in MOVES[g]) if(g===8||/^(Esper Wing|Headlong Rush|Psyshield Bash|Raging Fury|Wave Crash)$/.test(n)) mv[id(n)]={n,...MOVES[g][n]};
for(const n in MOVES[5]) if(!mv[id(n)]) mv[id(n)]={n,...MOVES[5][n]};
const keep={};for(const k in mv){const m=mv[k];const e=d8.moves.get(m.n);const x=e.exists?e:Dex.moves.get(m.n);
 if(m.maxMove&&0)continue; if(!x.exists||x.num<=0||x.isZ||x.isMax||(x.num>559&&!['Accelerock'].includes(m.n)&&0))continue; keep[k]={n:x.name,num:x.num,bp:m.bp||0,t:m.type||x.type,c:x.category,acc:x.accuracy===true?0:x.accuracy,pr:x.priority||undefined,
  mh:m.multihit,sec:m.secondaries||undefined,rec:m.recoil?1:undefined,crash:m.hasCrashDamage||undefined,wc:m.willCrit||undefined,tg:m.target,
  drain:m.drain,punch:m.isPunch||undefined,sound:m.isSound||undefined,bullet:m.isBullet||undefined,contact:m.makesContact||undefined,ods:m.overrideDefensiveStat,oos:m.overrideOffensiveStat,oop:m.overrideOffensivePokemon,ign:m.ignoreDefensive||undefined,ma:m.multiaccuracy};}
const names=Object.fromEntries(Object.entries(keep).map(([k,m])=>[k,m.n]));
Object.assign(names,{judgement:'Judgment',faintattack:'Feint Attack',hijumpkick:'High Jump Kick',minimise:'Minimize',acidarmour:'Acid Armor',visegrip:'Vise Grip',vicegrip:'Vise Grip'});
const M=n=>{const r=fuzzy(n,names,'golpe');return r&&keep[id(r)]};
// replacements
const mc=rd('Move Changes.txt');const gone=new Set(),added=new Set(),reps=[];
{const b=mc.split('Move Replacements')[1].split('Type Changes')[0];for(const l of b.split('\n')){const m=l.match(/^([A-Z][\w' -]+?)\s{2,}([A-Z][\w' -]+?)\s*$/);if(m&&m[1]!=='Old Move'&&!/^-/.test(m[1])){reps.push([M(m[1]).n,M(m[2]).n]);gone.add(id(M(m[1]).n));added.add(id(M(m[2]).n))}}}
// modern diffs not listed
const listed=new Set();
let cur=null;const body=mc.slice(mc.indexOf('here are the changes to moves'));
for(const l0 of body.split('\n')){const l=l0.trimEnd();
 if(/^[A-Z][\w' -]+\**\s*$/.test(l)&&!/Moves$|Modifications$/.test(l)){cur=M(l.replace(/\*+$/,''));if(cur)listed.add(id(cur.n));continue}
 if(!cur)continue;let m;
 if(m=l.match(/^\s*- Power (?:(\d+) -> )?(\d+)/))cur.bp=+m[2];
 else if(m=l.match(/^\s*- Accuracy (?:(\d+) -> )?(\d+|Never)/))cur.acc=m[2]==='Never'?0:+m[2];
 else if(m=l.match(/^\s*- Type \w+ -> (\w+)/))cur.t=m[1];
 else if(/Iron Fist/.test(l))cur.punch=true;
 else if(/None -> .*(Sp\. Def Drop|Raise Attack)|-> 10% Def -1/.test(l))cur.sec=true;
 else if(/No Recoil/.test(l))cur.rec=undefined;
 else if(/\+1 Priority/.test(l))cur.pr=1;}
{const b=mc.split('Type Changes')[1].split('Redux Move Mod')[0];let c;for(const l of b.split('\n')){const m=l.match(/^ - (\w+) -> (\w+)/);if(m&&c)M(c).t=m[2];else if(/^[A-Z][\w ]+$/.test(l)&&l.length<20)c=l}}
keep.shadowclaw.bp=90;for(const k in keep)if(/^hiddenpower/.test(k))keep[k].bp=70; keep.tripleaxel.bp=30; keep.tripleaxel.mh=3;
if(keep.wavecrash)keep.wavecrash.rec=1;
for(const k in keep){const m=keep[k];if((m.num>559&&!added.has(k))||gone.has(k))delete keep[k]}
const diffs=[];for(const k in keep){const o=MOVES[5][keep[k].n];if(o&&!listed.has(k)&&!added.has(k)&&((o.bp||0)!==keep[k].bp||(o.type&&o.type!==keep[k].t)))diffs.push(`${keep[k].n}: gen5 ${o.bp}/${o.type} usado ${keep[k].bp}/${keep[k].t}`)}
const moveNames=Object.fromEntries(Object.entries(names).filter(([k,v])=>keep[id(v)]));
const MV=n=>{n=n.trim().replace(/\.$/,'');const x=id(n);const hp=x.match(/^hiddenpower([a-z]+)$/);if(hp){const t=hp[1][0].toUpperCase()+hp[1].slice(1);const k='hiddenpower'+hp[1];if(!keep[k])keep[k]={...keep.hiddenpower,n:'Hidden Power '+t,t};moveNames[k]=keep[k].n;return keep[k].n}
 return fuzzy(n,moveNames,'golpe')};
// ---------- species
const ST=['hp','atk','def','spa','spd','spe'];const sp={};const spn={};
const get=(g,n)=>{const s=SPECIES[g][n];return s&&[s.bs.hp,s.bs.at,s.bs.df,s.bs.sa,s.bs.sd,s.bs.sp]};
for(const n in SPECIES[5]){const e=d8.species.get(n);const f=e.exists?e:Dex.species.get(n);if(f.num<1||f.num>649)continue;const a=f.abilities;
 sp[n]={n,num:f.num,bs:get(8,n)||get(5,n),t:[...(SPECIES[8][n]||SPECIES[5][n]).types],w:SPECIES[5][n].weightkg,nfe:SPECIES[5][n].nfe||undefined,ab:[a[0],a[1]||a[0],a.H||a[0]],base:f.baseSpecies};spn[id(n)]=n}
const forms={};for(const n in sp)(forms[sp[n].num]??=[]).push(n);
const abn={};for(const a of Dex.abilities.all())if(a.num>0)abn[id(a.name)]=a.name;for(const l of ABILITIES)for(const a of l)abn[id(a)]??=a;
const AB=s=>s.trim()==='-'?null:fuzzy(s.replace(/[*[\]]/g,'').trim(),abn,'habilidade');
const pc=rd('Pokemon Changes.txt');const blocks=pc.split(/\n=+\n(?=\d{3} - )/).slice(1);
const oldMis=[];const setAb=(n,l)=>{const a=l.split('/').map(AB);sp[n].ab=[a[0]||sp[n].ab[0],a[1]||a[0]||sp[n].ab[1],a[2]||a[0]]};
for(const b of blocks){const num=+b.slice(0,3);const all=forms[num];const main=all[0];const L=b.split('\n');let ls=null,first=true;
 for(let i=1;i<L.length;i++){const h=L[i].trim();
  const nw=()=>{for(let j=i+1;j<i+4;j++)if(/^New\s/.test(L[j]))return L[j].replace(/^New\s+/,'').trim()};const od=()=>L[i+1].replace(/^Old\s+/,'').trim();
  const fr=(h.match(/(Plant|Sandy|Trash) Cloak/)||h.match(/(Normal|Attack|Defense|Speed|Fan) Form/)||[])[1];
  const pick=()=>{if(!fr||fr==='Plant'||fr==='Normal')return fr?[main]:null;return all.filter(x=>x.includes(fr))};
  if(/^Base Stats/.test(h)){const v=nw().match(/\d+/g).map(Number).slice(0,6),o=od().match(/\d+/g).map(Number).slice(0,6);const t=pick()||[main];
    const g8=get(8,t[0]),g5=get(5,t[0]);if(o.join()!==g8?.join()&&o.join()!==g5?.join())oldMis.push(`${t[0]} doc-old ${o} g5 ${g5} g8 ${g8}`);
    if(/Regular Form/.test(h)||fr)for(const x of t)sp[x].bs=v;else for(const x of all){if(x===main||get(5,x).join()===get(5,main).join())sp[x].bs=v}
    const sum=nw().match(/(\d+) BST/);if(sum&&+sum[1]!==v.reduce((a,b)=>a+b))log.push(`BST não bate: ${main} ${v} (${sum[1]})`)}
  else if(/^Type \(/.test(h)){const v=nw().split('/').map(s=>s.trim());for(const x of all)if(x===main||sp[x].t.join()===sp[main].t.join()&&x!==main||num===413&&0)sp[x].t=v;sp[main].t=v}
  else if(/^Ability/.test(h)&&!/^Ability \(Classic/.test(h)){const t=pick();const o=main;if(t)t.forEach(x=>setAb(x,nw()));else all.forEach(x=>{if(x===main||sp[x].ab[0]===sp[main].ab0||all.length<9&&num!==479&&num!==386)setAb(x,nw())})}
  else if(/^Level Up/.test(h)||first&&/^1 - /.test(h)){const l=[];if(!/^Level/.test(h))i--;while(++i<L.length&&L[i].trim()){const m=L[i].match(/^\s*(\d+)\s*-\s*(.+?)\s*(\[.*\])?\s*$/);if(m){const q=MV(m[2]);if(q)l.push([+m[1],q])}}const t=pick()||(first?all:[main]);t.forEach(x=>sp[x].lu=l);first=false}
 }}
// ---------- items
const itn={};for(const l of ITEMS.slice(0,6))for(const i of l)itn[id(i)]=i;for(const i of d5.items.all())if(i.num>0&&i.gen<=5)itn[id(i.name)]??=i.name;delete itn.assaultvest;
const IT=s=>fuzzy(s.trim(),itn,'item');
// ---------- trainers
const T=[];let area='',sub='',shift=0,tr=null,starter=null,side='',pre=null;
const TL=rd('Trainer Changes.txt').split('\n');for(let i=0;i<TL.length;i++)TL[i]=TL[i].replace(/\]\. lv/,'], lv').replace(/(lv\.\d+): @/,'$1 @').replace(/@:/,':').replace('Sitrus Berries: E','Sitrus Berry: E').replace(/^Kyurem-B /,'Kyurem-Black ').replace(/^Kyurem-W /,'Kyurem-White ').replace(/^Rotom-Base/,'Rotom').replace(/^Wormadam-Plant/,'Wormadam').replace('Noctowl [Wacan Berry]','Noctowl [Insomnia]').replace('Slee Powder','Sleep Powder').replace('@Water Absorb','').replace(', "Grab"','');
const start=TL.findIndex(l=>/^Route 20$/.test(l));const bad=[];
for(let i=start-1;i<TL.length;i++){const l=TL[i].trimEnd();if(!l.trim()){starter=null;side='';if(tr&&!TL[i+1]?.match(/\], ?(lv)?/)&&!/^---/.test(TL[i+1]||''))0;continue}
 if(/^=+$/.test(l)&&/^=+$/.test(TL[i+2]||'')){area=TL[i+1].trim();sub='';shift=0;pre=null;tr=null;i+=2;continue}
 if(/^~+$/.test(l)&&/^~+$/.test(TL[i+2]||'')){sub=TL[i+1].trim().replace(/:$/,'');pre=null;tr=null;i+=2;continue}
 let m;
 if(/^ - .*No level shift/.test(l)){if(!/Burgh/.test(l))shift=0;continue}
 if(m=l.match(/\+(\d)(\(!\))? on Challenge/i)){shift=+m[1];continue}
 if(m=l.match(/^\(?If you picked (Snivy|Tepig|Oshawott)\)?/i)){if(/\.\.\.|…/.test(l)){pre=m[1];tr=null}else starter=m[1];continue}
 if(/^Regardless/i.test(l)){starter=null;continue}
 if(/^---+$/.test(l)){starter=null;continue}
 if(m=l.match(/^[●○]/)){let s=l.replace(/^[●○]\*?\s*/,'').replace(/[♕♛*]/g,'').trim();const o={req:l[0]==='●'?1:0,boss:/[♕♛]/.test(l)?1:0,area,sub,sh:shift,mode:'all',st:pre||undefined,p:[]};
   if(m=s.match(/\[?\(?(Easy and Normal|Challenge|Normal)( mode)?\)?\]?/i))o.mode=/^chall/i.test(m[1])?'C':'N';
   if(/\((2x|3x|Rot|Tag)\)/i.test(s))o.fmt=s.match(/\((2x|3x|Rot|Tag)\)/i)[1].toLowerCase();
   if(m=s.match(/\{(.+?)\}/))o.gift=m[1];
   o.name=s.replace(/\[[^\]]*mode[^\]]*\]/ig,'').replace(/\{.*?\}/g,'').replace(/\((2x|3x|Rot|Tag)\)/ig,'').replace(/[-\s:]+$/,'').replace(/\s+-\s+(?=-|$)/g,'').replace(/\s{2,}/g,' ').trim();
   if(/BURGH/.test(o.name))o.sh=0;tr=o;T.push(o);starter=null;side='';continue}
 if(/^(F-00|UFO|MT2?) /.test(l))continue;
 if(!tr&&/:\s*$|^FIRST BATTLE/.test(l)&&/lv\.\s*\d/.test(TL[i+1]||'')){tr={req:0,boss:1,area,sub,sh:shift,mode:/Victini/.test(l)?'C':'all',fmt:/2x/.test(l)?'2x':undefined,name:(area==='N'?'N, ':'')+l.replace(/[-\s]*(\(2x\))?:?\s*$/,''),p:[]};T.push(tr);continue}
 if(m=l.match(/^(.+?)\s*\[(.+?)\],?\s*(?:lv\.?)?\s*(\d+)\s*(?:@\s*([^:]+?))?\s*:\s*(.+)$/i)){if(!tr){bad.push('sem treinador: '+l);continue}
   const n=fuzzy(m[1].trim().replace(/ ?\((.+)\)/,'-$1'),spn,'pokémon');if(!n){bad.push(l);continue}
   tr.p.push({s:n,a:AB(m[2]),l:+m[3],i:m[4]?IT(m[4]):undefined,m:m[5].split(',').map(x=>x.trim()).filter(Boolean).map(MV),st:starter||undefined,g:side||undefined});continue}
 if(m=l.match(/^(.*\bside:?.*|Partner.*|.*team - \(Partner\).*|.*\((Left|Right) Side\).*|.*\(Partner.*)$/i)){side=l.replace(/:\s*$/,'').trim();continue}
 if(/\], ?|lv/.test(l)&&!/^ /.test(l))bad.push(`[${i+1}] `+l)}
for(let i=T.length;i--;)if(!T[i].p.length)T.splice(i,1);
for(const t of T)for(const p of t.p)if(p.s==='Pansage'&&p.l===19&&/HUGH/.test(t.name)){p.l=9;log.push('nível: Pansage do Hugh 19 -> 9')}
module.exports={spFuzzy:n=>fuzzy(n,spn,'encontro'),rd,sp,keep,T,itn,abn,TYPE_CHART,log,bad,diffs,oldMis,gone,added,reps};
if(require.main===module){console.log('pokemon',Object.keys(sp).length,'golpes',Object.keys(keep).length,'treinadores',T.length,'com time',T.filter(t=>t.p.length).length,'mons',T.reduce((a,t)=>a+t.p.length,0));
 console.log([...new Set(log)].join('\n'));console.log('--bad\n'+bad.join('\n'));console.log('--diffs\n'+diffs.join('\n'));console.log('--oldMis\n'+oldMis.join('\n'));
 console.log('--vazios\n'+T.filter(t=>!t.p.length).map(t=>t.area+' | '+t.name).join('\n'));console.log('sem lu',Object.values(sp).filter(s=>!s.lu).map(s=>s.n).join())}
