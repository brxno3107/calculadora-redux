// Leitor de save de Black 2/White 2 (.sav e .dsv). Só lê, nunca altera o arquivo.
const ORD=['ABCD','ABDC','ACBD','ACDB','ADBC','ADCB','BACD','BADC','BCAD','BCDA','BDAC','BDCA','CABD','CADB','CBAD','CBDA','CDAB','CDBA','DABC','DACB','DBAC','DBCA','DCAB','DCBA'];
function crypt(d,from,to,seed){for(let i=from;i<to;i+=2){seed=(Math.imul(seed,0x41C64E6D)+0x6073)>>>0;d.setUint16(i,d.getUint16(i,true)^(seed>>>16),true)}}
function readMon(buf,off,size){const src=buf.slice(off,off+size),e=new DataView(src),pid=e.getUint32(0,true),chk=e.getUint16(6,true);if(!pid&&!chk)return null;
 crypt(e,8,136,chk);let sum=0;for(let i=8;i<136;i+=2)sum=(sum+e.getUint16(i,true))&65535;if(sum!==chk)return null;
 const out=new Uint8Array(size),s=new Uint8Array(src),o=ORD[((pid>>>13)&31)%24];out.set(s.subarray(0,8));for(let i=0;i<4;i++)out.set(s.subarray(8+i*32,40+i*32),8+'ABCD'.indexOf(o[i])*32);
 if(size>136){crypt(e,136,size,pid);out.set(s.subarray(136),136)}
 const d=new DataView(out.buffer),V=D.sv,n=d.getUint16(8,true);if(!n||n>649)return null;
 const form=d.getUint8(0x40)>>>3,six6=f=>{const [hp,atk,def,spe,spa,spd]=[0,1,2,3,4,5].map(f);return{hp,atk,def,spa,spd,spe}},iv=d.getUint32(0x38,true);if(iv>>>30&1)return{egg:true};
 let nick='';for(let i=0x48;i<0x5E;i+=2){const c=d.getUint16(i,true);if(c===0xFFFF||!c)break;nick+=String.fromCharCode(c)}
 const xp=d.getUint32(0x10,true);let l=1;for(const t=V.ex[V.gr[n-1]-1];l<100&&t[l]<=xp;l++);if(size>136)l=d.getUint8(0x8C)||l;
 const it=V.it[d.getUint16(0x0A,true)],pi=(V.fm[n]||[])[form]??V.sp[n];
 return{s:D.p[pi][0],l,a:V.ab[d.getUint8(0x15)]||'',i:it===undefined?'':D.i[it],n:Object.keys(NATN)[d.getUint8(0x41)]||'Hardy',iv:six6(i=>iv>>>i*5&31),ev:six6(i=>d.getUint8(0x18+i)),m:[0,1,2,3].map(i=>d.getUint16(0x28+i*2,true)).filter(Boolean).map(x=>V.mv[x]===undefined?'':D.m[V.mv[x]][0]),nick:iv>>>31?nick:'',pid,loc:V.loc[d.getUint16(0x80,true)]||'',
  stats:size>136?six6(i=>d.getUint16(0x90+i*2,true)):null}}
const NATN={Hardy:0,Lonely:0,Brave:0,Adamant:0,Naughty:0,Bold:0,Docile:0,Relaxed:0,Impish:0,Lax:0,Timid:0,Hasty:0,Serious:0,Jolly:0,Naive:0,Modest:0,Mild:0,Quiet:0,Bashful:0,Rash:0,Calm:0,Gentle:0,Sassy:0,Careful:0,Quirky:0};
function readSave(buf){if(buf.byteLength<0x80000)return null;for(const base of[0,0x26000]){const d=new DataView(buf),n=d.getUint8(base+0x18E04);if(n<1||n>6)continue;const team=[];for(let i=0;i<n;i++){const m=readMon(buf,base+0x18E08+i*220,220);if(m)team.push(m)}if(!team.length)continue;
 const box=[];for(let b=0;b<24;b++)for(let i=0;i<30;i++){const m=readMon(buf,base+0x400+b*0x1000+i*136,136);if(m&&!m.egg)box.push({...m,box:b+1})}return{team:team.filter(m=>!m.egg),eggs:team.filter(m=>m.egg).length,box}}return null}
