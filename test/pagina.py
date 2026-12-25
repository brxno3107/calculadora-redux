# Testa a página no Chrome: pip install playwright
import sys
from playwright.sync_api import sync_playwright
from pathlib import Path
URL=(Path(__file__).parent.parent/'index.html').as_uri()
CASOS=[('Counter','Sentret'),('Mirror Coat','Sentret'),('Metal Burst','Sentret'),('Bide','Sentret'),('Super Fang','Sentret'),('Endeavor','Sentret'),('Magnitude','Sentret'),('Present','Sentret'),('Psywave','Sentret'),('Fissure','Sentret'),('Beat Up','Sentret'),('Super Fang','Gastly'),('Counter','Gastly'),('Magnitude','Gastly'),('Dream Eater','Sentret'),('Tackle','Sentret')]
with sync_playwright() as p:
    g=p.chromium.launch(channel='chrome').new_page(viewport={'width':1100,'height':1000});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto(URL,wait_until='domcontentloaded')
    g.click("summary:has-text('Importar')")
    def meu(n): g.fill('#paste',f'{n}\nLevel: 14\n- Quick Attack\n- Swift');g.click('#imp')
    for golpe,alvo in CASOS:
        meu(alvo);g.fill('#foe-m0',golpe);g.keyboard.press('Tab');print(f'{golpe} > {alvo}:',g.inner_text('#r-foe button >> nth=0').replace('\n',' | '))
    n=g.evaluate("""()=>{const b=document.getElementById('boss');if(b.checked)b.click();const s=document.getElementById('tr');let n=0,ruim=[];for(const o of [...s.options]){s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}));n++;if(/NaN|undefined|Infinity/.test(document.querySelector('main').innerText))ruim.push(o.textContent)}return [n,ruim]}""")
    print('treinadores',n,'erros',er);print(g.inner_text('#say'));sys.exit(1 if er or n[1] else 0)
