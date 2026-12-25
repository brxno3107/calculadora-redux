# Testa o simulador, as sugestões e o modo nuzlocke no Chrome: pip install playwright
import sys,random
from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).parent.parent/'index.html').as_uri();random.seed(5);falha=[]
def ok(n,c,x=''):
    print('ok ' if c else 'FALHOU',n,x); 
    if not c: falha.append(n)
with sync_playwright() as p:
    g=p.chromium.launch(channel='chrome').new_page(viewport={'width':1100,'height':1000});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(URL,wait_until='domcontentloaded')
    T=lambda i:g.inner_text('#'+i)
    print(T('say'))
    # HP em tempo real, antes mesmo de começar a luta
    linha=lambda k,n:g.inner_text(f'#r-{k} button:has-text("{n}")').replace('\n',' | ')
    a=linha('foe','Tackle');g.fill('#sh-me','15');b=linha('foe','Tackle');print(a,'=>',b);ok('porcentagem sobre o HP atual','86,7' in b and 'derrubar agora' in b);ok('palpite muda','pode te derrubar agora' in T('say'),T('say').split('Deve usar')[1][:90])
    ok('campo não perde o foco',g.evaluate("document.activeElement.id")=='sh-me');g.click('#sfim');ok('curar todos',g.input_value('#sh-me')=='40')
    # nada que altere a conta pode ficar escondido
    ok('sem aviso no estado normal',g.is_hidden('#ctx'));a=linha('foe','Tackle');adv=T('rk');g.click('#cr-me');ok('crítico só do meu lado','30,6' in linha('me','Leaf Tornado') and 'todos forem críticos' in linha('me','Leaf Tornado') and linha('foe','Tackle')==a and T('rk')==adv,linha('me','Leaf Tornado'));ok('aviso de crítico','crítico seu' in T('ctx'),T('ctx').replace('\n',' '));g.fill('#sh-foe','20');ok('aviso de HP','20 de 62' in T('ctx'));g.click('#ctxz');ok('voltar ao normal',g.is_hidden('#ctx') and g.get_attribute('#cr-me','aria-pressed')=='false' and g.input_value('#sh-foe')=='62')
    g.click('#cr-foe');g.fill('#q','hugh');ok('trocar de treinador desliga o crítico',g.get_attribute('#cr-foe','aria-pressed')=='false');g.fill('#q','');g.select_option('#tr',label='Cheren, até nv. 14');g.click('#foes button:has-text("Munchlax")')
    # turno conhecido: Snivy 14 x Munchlax 14, pior caso
    g.click('#sgo');g.select_option('#sa-me0','mv|Leaf Tornado');g.select_option('#sa-foe0','mv|Tackle');g.click('#splay')
    ok('dano do turno 1',g.input_value('#sh-foe')=='53' and g.input_value('#sh-me')=='24',T('slog').split('Início')[0])
    g.select_option('#sa-me0','mv|Leech Seed');g.select_option('#sa-foe0','nada|');g.click('#splay');print(T('slog').split('Turno 1')[0])
    ok('Leech Seed',g.input_value('#sh-foe')=='46' and g.input_value('#sh-me')=='31')
    g.fill('#sh-foe','35');g.keyboard.press('Tab');g.select_option('#sa-me0','mv|Leaf Tornado');g.select_option('#sa-foe0','mv|Work Up');g.click('#splay');t=T('slog').split('Turno 2')[0];print(t);ok('Oran Berry e Work Up','Oran Berry' in t and 'Ataque' in t)
    ok('topo acompanha o turno','29 atuais' in T('say') or g.input_value('#sh-foe')=='29',g.input_value('#sh-foe'))
    g.click('#sback');ok('voltar turno',g.input_value('#sh-foe')=='35');g.click('#sback');ok('voltar correção de HP',g.input_value('#sh-foe')=='46')
    g.fill('#sh-foe','0');ok('inimigo caído','caiu' in T('foes') and g.inner_text('#splay')=='Colocar em campo',T('adv'));g.click('#splay');ok('próximo entra',g.inner_text('#h-foe')!='Munchlax',g.inner_text('#h-foe'));g.reload();ok('luta continua após recarregar','caiu' in T('foes') and not g.is_hidden('#sbody'))
    g.click('#sfim');ok('encerrar restaura','caiu' not in T('foes') and g.input_value('#foe-i')!='' )
    # nuzlocke
    g.check('#ron');ok('limite Cheren',T('cap')=='14',T('over'))
    g.click('#won');ok('limite Roxie',T('cap')=='21');g.select_option('#lid','0')
    g.select_option('#ar',label='Route 19');print(T('odds').replace('\n',' '));g.fill('#es','Sentret');g.fill('#en','CloudWatch');g.click('#eadd');print(T('ause'),'|',T('encs'));o=T('odds');ok('Sentret vira repetido','repetido' in o.split('Sentret')[1][:60])
    g.click('#cufo button >> nth=1');ok('cura liberada',g.is_enabled('#cume button >> nth=0') and g.is_enabled('#cume button >> nth=1') and not g.is_enabled('#cume button >> nth=2'),T('cust'))
    g.click('#cume button >> nth=0');ok('cura gasta',not g.is_enabled('#cume button >> nth=0'),T('cust'))
    n=len(g.query_selector_all('#team button'));g.click('#die');ok('morte',T('nd')=='1' and len(g.query_selector_all('#team button'))==n-1,T('dead'));g.reload();ok('persistiu',T('nd')=='1' and 'CloudWatch' in T('encs'));g.click('#dead button');ok('reviver',T('nd')=='0')
    # lutas aleatórias
    g.uncheck('#boss');vals=g.eval_on_selector_all('#tr option','l=>l.map(o=>o.value)');tur=0
    ruins=g.evaluate("""async vals=>{const $=i=>document.getElementById(i),R=n=>Math.floor(Math.random()*n),bad=[];let t=0;for(const v of vals.filter((_,i)=>i%3===0)){$('tr').value=v;$('tr').dispatchEvent(new Event('change',{bubbles:true}));$('sgo').click();$('sc').value=['pior','medio','melhor'][R(3)];$('sc').dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<14&&!$('splay').hidden;i++){for(const s of document.querySelectorAll('[id^=sa-]')){const q=s.id.slice(3);s.selectedIndex=R(s.options.length);$('sk-'+q).checked=R(4)===0;$('sx-'+q).checked=R(2)===0;const a=$('st-'+q);if(a)a.selectedIndex=R(a.options.length)}$('splay').click();t++;const x=document.querySelector('main').innerText;if(/NaN|undefined|Infinity|\\[object/.test(x))bad.push($('tr').selectedOptions[0].textContent+': '+x.match(/.*(NaN|undefined|Infinity|\\[object).*/)[0]);for(const k of['me','foe']){const h=$('sh-'+k);if(+h.value<0||+h.value>+h.max)bad.push('hp')}}}return [t,[...new Set(bad)].slice(0,8)]}""",vals)
    ok('lutas aleatórias',not ruins[1],ruins);ok('sem erros de script',not er,er[:3]);sys.exit(1 if falha else 0)
