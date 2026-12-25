const id=s=>(s||'').toLowerCase().replace(/♂/g,'m').replace(/♀/g,'f').replace(/[^a-z0-9]/g,'');
const NAT={Adamant:['atk','spa'],Bashful:0,Bold:['def','atk'],Brave:['atk','spe'],Calm:['spd','atk'],Careful:['spd','spa'],Docile:0,Gentle:['spd','def'],Hardy:0,Hasty:['spe','def'],Impish:['def','spa'],Jolly:['spe','spa'],Lax:['def','spd'],Lonely:['atk','def'],Mild:['spa','def'],Modest:['spa','atk'],Naive:['spe','spd'],Naughty:['atk','spd'],Quiet:['spa','spe'],Quirky:0,Rash:['spa','spd'],Relaxed:['def','spe'],Sassy:['spd','spe'],Serious:0,Timid:['spe','atk']};
const ST=['hp','atk','def','spa','spd','spe'];
const table=a=>{const o={};for(const x of a)o[id(x.name)]=x;return{get:i=>o[i],[Symbol.iterator]:()=>Object.values(o)[Symbol.iterator](),o}};
const G={num:5,
 species:table(D.p.map(p=>({kind:'Species',id:id(p[0]),name:p[0],baseStats:Object.fromEntries(ST.map((s,i)=>[s,p[1][i]])),types:p[2],weightkg:p[3],nfe:!!p[4],abilities:{0:p[5][0]},abs:p[5],lu:p[6]}))),
 moves:table(D.m.map(m=>{const x=m[5];return{kind:'Move',id:id(m[0]),name:m[0],basePower:m[1],type:m[2],category:{P:'Physical',S:'Special'}[m[3]]||'Status',flags:{...(x.punch&&{punch:1}),...(x.sound&&{sound:1}),...(x.contact&&{contact:1}),...(x.bullet&&{bullet:1})},secondaries:x.sec,recoil:x.rec?[1,3]:undefined,hasCrashDamage:!!x.crash,willCrit:!!x.wc,drain:x.drain,priority:x.pr||0,target:x.tg,multihit:x.mh,multiaccuracy:!!x.ma,overrideDefensiveStat:x.ods,overrideOffensiveStat:x.oos,overrideOffensivePokemon:x.oop,ignoreDefensive:!!x.ign,acc:m[4]}})),
 items:table(D.i.map(n=>({kind:'Item',id:id(n),name:n,isBerry:/ Berry$/.test(n),naturalGift:D.ng[n]&&{basePower:D.ng[n][0],type:D.ng[n][1]}}))),
 abilities:table([]),
 types:table([...Object.entries(D.y)].map(([n,e])=>({kind:'Type',id:id(n),name:n,effectiveness:e}))),
 natures:table(Object.entries(NAT).map(([n,v])=>({kind:'Nature',id:id(n),name:n,plus:v?v[0]:'atk',minus:v?v[1]:'atk'})))};
