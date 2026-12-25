// Adapta o motor do @smogon/calc para o Redux e junta tudo em um index.html único.
const fs=require('fs'),path=require('path'),esbuild=require('esbuild');
process.chdir(path.join(__dirname,'..'));
const dist=path.join('node_modules','@smogon','calc','dist'),tmp='build/motor';
fs.rmSync('build',{recursive:true,force:true});fs.cpSync(dist,tmp,{recursive:true});
const patch=(f,list)=>{let s=fs.readFileSync(`${tmp}/${f}`,'utf8');for(const [a,b] of list){if(typeof a==='string'?!s.includes(a):!a.test(s))throw new Error(`Trecho não encontrado em ${f}: ${a}`);s=typeof a==='string'?s.split(a).join(b):s.replace(a,b)}fs.writeFileSync(`${tmp}/${f}`,s)};
// Nível dos status separado do nível usado no dano (bug de nível do Challenge e do Easy).
patch('pokemon.js',[['this.gender = options.gender','this.statLevel = options.statLevel || this.level;\n        this.gender = options.gender'],['level: this.level,','level: this.level,\n            statLevel: this.statLevel,'],['this.evs[stat], this.level, this.nature','this.evs[stat], this.statLevel, this.nature']]);
// Só a mecânica da quinta geração entra no pacote.
patch('calc.js',[[/var (champions_1|gen12_1|gen3_1|gen4_1|gen789_1) = .*\n/g,''],[/var MECHANICS = \[[\s\S]*?\];/,'var MECHANICS = {5: gen56_1.calculateBWXY};']]);
// Triple Axel, que não existe na quinta geração original.
patch('mechanics/gen56.js',[["        case 'Crush Grip':","        case 'Triple Axel':\n            basePower = 20 + hit * 10;\n            desc.moveBP = basePower;\n            break;\n        case 'Crush Grip':"],['var newBasePower = calculateBasePowerBWXY(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc)','var newBasePower = calculateBasePowerBWXY(gen, attacker, defender, move, field, hasAteAbilityTypeChange, desc, times + 1)']]);
esbuild.buildSync({entryPoints:[`${tmp}/adaptable.js`],bundle:true,minify:true,format:'iife',globalName:'Calc',outfile:'build/motor.min.js'});
const r=f=>fs.readFileSync(f,'utf8');
const partes={__LICENSE__:r('LICENSE.damage-calc').replace(/</g,'&lt;'),__DATA__:r('data/data.json').replace(/</g,'\\u003c'),__ENGINE__:r('build/motor.min.js').replace(/<\/script/g,'<\\/script'),__GEN__:r('src/gen.js'),__SAVE__:r('src/save.js'),__SIM__:r('src/simulador.js'),__RUN__:r('src/nuzlocke.js')};
let h=r('src/page.html');for(const k in partes)h=h.replace(k,()=>partes[k]);
fs.writeFileSync('index.html',h);console.log('index.html:',h.length,'caracteres');
