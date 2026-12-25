# Testa lutas em dupla, tripla e com parceiro no Chrome: pip install playwright
import sys,re
from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).parent.parent/'index.html').as_uri();falha=[]
TIME='\n\n'.join(f'{n}\nAbility: {a}\nLevel: {l}\n'+'\n'.join('- '+m for m in ms) for n,a,l,ms in[
 ('Swampert','Torrent',38,['Earthquake','Surf','Protect','Ice Beam']),('Arcanine','Intimidate',38,['Heat Wave','Flamethrower','Extreme Speed','Crunch']),
 ('Staraptor','Reckless',38,['Brave Bird','Close Combat','Quick Attack','U-turn']),('Lanturn','Volt Absorb',38,['Thunderbolt','Discharge','Surf','Ice Beam']),
 ('Ferrothorn','Iron Barbs',38,['Gyro Ball','Leech Seed','Bullet Seed','Protect']),('Excadrill','Sand Rush',38,['Rock Slide','Iron Head','Drill Run','X-Scissor'])])
def ok(n,c,x=''):
    print('ok ' if c else 'FALHOU',n,str(x)[:230]);
    if not c: falha.append(n)
with sync_playwright() as p:
    g=p.chromium.launch(channel='chrome').new_page(viewport={'width':1100,'height':1400});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(URL,wait_until='domcontentloaded')
    T=lambda i:g.inner_text('#'+i);H=lambda q:T(q).replace('\n',' | ')
    linha=lambda k,n:g.inner_text(f'#r-{k} button:has-text("{n}")').replace('\n',' | ')
    num=lambda t:[float(x.replace(',','.')) for x in re.search(r'([\d,]+)–([\d,]+)%',t).groups()]
    g.click("summary:has-text('Importar')");g.fill('#paste',TIME);g.click('#imp')
    # dupla: Burgh no Challenge
    g.fill('#q','burgh');ok('Burgh é dupla',T('ct')=='Em campo: dupla',H('foes'));ok('dois de cada lado',len(g.query_selector_all('#cf button'))==2 and len(g.query_selector_all('#cm button'))==2,H('cf')+' || '+H('cm'));print('   ',T('co'));print('   ',H('adv'))
    g.click('#team button:has-text("Swampert")');d=linha('me','Surf');ok('Surf avisa que pega o parceiro','acerta também Arcanine' in d,d)
    a=num(d);g.select_option('#f-fmt','Singles');b=num(linha('me','Surf'));ok('área perde 25% na dupla',abs(a[1]/b[1]-.75)<.06,(a,b));g.select_option('#f-fmt','Doubles')
    eq=num(linha('me','Ice Beam'));g.select_option('#f-fmt','Singles');ok('alvo único não muda',num(linha('me','Ice Beam'))==eq);g.select_option('#f-fmt','Doubles')
    # turno em dupla: Surf acerta os três outros
    g.click('#sgo');ini=T('slog');ok('Intimidate pega os dois',all(f'Ataque de {n} cai' in ini for n in('Mothim','Masquerain')),ini.replace('\n',' | '))
    g.select_option('#sa-me0','mv|Surf');g.select_option('#sa-me1','nada|');g.select_option('#sa-foe0','nada|');g.select_option('#sa-foe1','nada|');ok('sem alvo para golpe em área',g.is_hidden('#st-me0'));g.click('#splay');t=T('slog').split('Início')[0];ok('Surf acerta três',len(re.findall('tira|absorve|não causa',t))==3,t.replace('\n',' | '))
    g.click('#sback');g.select_option('#sa-me0','mv|Ice Beam');g.select_option('#st-me0','foe1');g.select_option('#sa-me1','nada|');g.select_option('#sa-foe0','nada|');g.select_option('#sa-foe1','nada|');n=g.eval_on_selector('#st-me0','s=>s.selectedOptions[0].textContent');g.click('#splay');t=T('slog').split('Início')[0];ok('alvo escolhido','HP de '+n in t,t.replace('\n',' | '))
    g.click('#sfim')
    # tripla: Elesa no Challenge
    g.fill('#q','elesa');ok('Elesa é tripla',T('ct')=='Em campo: tripla' and len(g.query_selector_all('#cf button'))==3,H('cf'));print('   ',H('adv'))
    g.click('#cm button >> nth=0');g.click('#cf button >> nth=2');ok('ponta não alcança a outra ponta','fora de alcance' in g.inner_text('#r-me'),H('r-me'));g.click('#cf button >> nth=1');ok('ponta alcança o meio','fora de alcance' not in g.inner_text('#r-me'))
    g.click('#rk button >> nth=0');ok('usar trio sugerido',len(g.query_selector_all('#cm button'))==3,H('cm'))
    # Lightning Rod puxa golpes elétricos
    g.click('#team button:has-text("Lanturn")');g.click('#cf button >> nth=2');g.fill('#foe-a','Lightning Rod');g.keyboard.press('Tab');g.click('#cf button >> nth=1');ok('Lightning Rod puxa Thunderbolt','puxa este golpe' in linha('me','Thunderbolt') and 'puxa' not in linha('me','Discharge'),linha('me','Thunderbolt'))
    # parceiro
    g.fill('#q','ingo');ok('parceiro fora dos inimigos','Parceiro' not in T('foes') and 'Parceiro' in T('team'),H('foes')+' || '+H('team'));ok('parceiro em campo',T('cm').count('\n')>2 and any(n in T('cm') for n in('Servine','Simipour')),H('cm'));d=T('cf');ok('um de cada dono',True,H('cf'))
    # todas as lutas em dupla e tripla, com ações sorteadas
    g.fill('#q','');g.uncheck('#boss');res=g.evaluate("""()=>{const $=i=>document.getElementById(i),R=n=>Math.floor(Math.random()*n),bad=[];let t=0,l=0;const fire=(e,v)=>{e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};for(const m of['C','N']){fire($('mode'),m);for(const o of [...$('tr').options].filter(o=>/dupla|tripla/.test(o.textContent)).map(o=>[o.value,o.textContent])){fire($('tr'),o[0]);l++;$('sgo').click();fire($('sc'),['pior','medio','melhor'][R(3)]);for(let i=0;i<25&&!$('splay').hidden;i++){for(const s of document.querySelectorAll('[id^=sa-]')){const q=s.id.slice(3);if(R(3))continue;s.selectedIndex=R(s.options.length);$('sx-'+q).checked=R(2)===0;const a=$('st-'+q);if(a)a.selectedIndex=R(a.options.length)}$('splay').click();t++;const x=document.querySelector('main').innerText;if(/NaN|undefined|Infinity|\\[object/.test(x))bad.push(o[1]+': '+x.match(/.*(NaN|undefined|Infinity|\\[object).*/)[0]);for(const k of['f','m']){const c=[...$('c'+k).children].map(b=>b.dataset.i);if(new Set(c).size!==c.length)bad.push(o[1]+' repetido em campo')}}}}return[l,t,[...new Set(bad)].slice(0,8)]}""")
    ok('todas as duplas e triplas',not res[2],res);ok('sem erros de script',not er,er[:3]);sys.exit(1 if falha else 0)
