process.chdir(require('path').join(__dirname,'..'));
const fs=require('fs');const {PK5}=require('pokemon-files');
const X=new Function('D',fs.readFileSync('build/motor.min.js','utf8')+fs.readFileSync('src/gen.js','utf8')+fs.readFileSync('src/save.js','utf8')+';return{Calc,G,id,readSave,NATN,crypt}')(JSON.parse(fs.readFileSync('data/data.json')));
const D=JSON.parse(fs.readFileSync('data/data.json'));let x=11;const R=n=>(x=(x*48271)%2147483647)%n;const NN=Object.keys(X.NATN);
const mvids=Object.keys(D.sv.mv).map(Number),its=Object.keys(D.sv.it).map(Number);let n=0,bad=0;
function make(party){const num=1+R(649),lv=1+R(100),t=D.sv.ex[D.sv.gr[num-1]-1];const S=['hp','atk','def','spe','spa','spd'];const st=m=>Object.fromEntries(S.map(s=>[s,R(m)]));
 const p=new PK5(new ArrayBuffer(party?220:136),false);Object.assign(p,{personalityValue:R(2147483647)*2+1,dexNum:num,heldItemIndex:its[R(its.length)],exp:t[lv-1],abilityIndex:1+R(164),evs:st(253),ivs:st(32),moves:[0,1,2,3].map(()=>mvids[R(mvids.length)]),nature:R(25),isNicknamed:true,nickname:'Bolha'+R(99),formeNum:0,isEgg:false,contest:{cool:0,beauty:0,cute:0,smart:0,tough:0,sheen:0}});p.refreshChecksum();return{p,lv,num}}
const buf=new ArrayBuffer(0x80000+122),u=new Uint8Array(buf);const ex=[],bx=[];u[0x18E04]=6;
for(let i=0;i<6;i++){const m=make(true);const b=new Uint8Array(m.p.toPCBytes());u.set(b.slice(0,136),0x18E08+i*220);
 const mon=new X.Calc.Pokemon(X.G,D.p[D.sv.sp[m.num]][0],{level:m.lv,nature:NN[m.p.nature],ivs:m.p.ivs,evs:m.p.evs});m.stats=mon.rawStats;const pd=new DataView(new ArrayBuffer(220));pd.setUint8(0x8C,m.lv);['hp','atk','def','spe','spa','spd'].forEach((s,k)=>pd.setUint16(0x90+k*2,mon.rawStats[s],true));X.crypt(pd,136,220,m.p.personalityValue);u.set(new Uint8Array(pd.buffer).slice(136),0x18E08+i*220+136);ex.push(m)}
for(let b=0;b<24;b++)for(let i=0;i<30;i++){const m=make(false);u.set(new Uint8Array(m.p.toPCBytes()),0x400+b*0x1000+i*136);bx.push(m)}
const r=X.readSave(buf);
const chk=(o,m)=>{n++;const p=m.p,e=[o.s===D.p[D.sv.sp[m.num]][0],o.l===m.lv,o.a===D.sv.ab[p.abilityIndex],o.i===D.i[D.sv.it[p.heldItemIndex]],o.n===p.natureName,...['hp','atk','def','spe','spa','spd'].map(s=>o.iv[s]===p.ivs[s]&&o.ev[s]===p.evs[s]),o.m.join()===p.moves.map(q=>D.m[D.sv.mv[q]][0]).join(),o.nick===p.nickname];if(e.includes(false)){bad++;if(bad<4)console.log(e.join(),o,p.natureName,p.abilityName)}};
r.team.forEach((o,i)=>{chk(o,ex[i]);if(JSON.stringify(o.stats)!==JSON.stringify(Object.fromEntries(Object.keys(o.stats).map(k=>[k,ex[i].stats[k]])))){bad++;console.log('stats',o.stats,ex[i].stats)}});r.box.forEach((o,i)=>chk(o,bx[i]));console.log({time:r.team.length,caixa:r.box.length,n,bad});
console.log('golpe 328 =',D.m[D.sv.mv[328]][0],'| 583?',D.sv.mv[583],'| nomes de item conferidos:',its.length);
if(bad||n!==726)process.exit(1);
