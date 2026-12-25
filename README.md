# Calculadora Redux

Calculadora de dano para **Pokémon Blaze Black 2 Redux** e **Volt White 2 Redux** (versão Complete, v1.4.1). Roda no navegador, em um único arquivo, sem internet e sem instalar nada.

*Damage calculator for Pokémon Blaze Black 2 / Volt White 2 Redux (Complete, v1.4.1). The interface is in Brazilian Portuguese.*

![Tela da calculadora, com o seu Pokémon à esquerda e o adversário à direita](img/tela.png)

## Como usar

1. Baixe o [`index.html`](index.html) (botão "Download raw file").
2. Abra com dois cliques.

Seu time fica salvo no próprio navegador. Nada é enviado para lugar nenhum.

## O que ela faz

- Traz os times dos treinadores no Easy, Normal e Challenge, com nível, item, habilidade e golpes.
- Usa os tipos, status, habilidades e golpes do Redux, incluindo o tipo Fada.
- Corrige o bug de nível do Challenge e do Easy, em que o inimigo usa status de um nível diferente do mostrado.
- Mostra o pior caso, já que a natureza dos inimigos é aleatória.
- Avisa qual golpe do adversário é o mais perigoso e quem do time dele pode te nocautear, com e sem crítico.
- Calcula golpes que dependem da situação, como Counter, Bide, Super Fang e Magnitude.
- Sugere quem mandar para começar e quem aguenta entrar na troca.
- Acompanha a luta ao vivo: a cada turno ou mudança de HP, recalcula porcentagens, golpes para derrubar e sugestões.
- Trata lutas em dupla e tripla: dano somado em cada alvo, golpes em área que pegam o parceiro, alcance na tripla e a melhor combinação do seu time.
- Dá um palpite do próximo golpe do adversário.
- Tem um modo nuzlocke: limite de nível, encontros por área com as chances sem repetidos, caixa dos mortos e controle de curas.
- Compara o seu time inteiro com o do adversário em uma tabela.
- Lê o time e as caixas direto do save (`.sav` ou `.dsv`). O arquivo é só lido, nunca alterado.
- Importa e copia times no formato do Showdown.

## Limitações

- A versão Classic do Redux não está incluída.
- As criações do Colress no estilo Pokéstar ficaram de fora.
- O próximo golpe do adversário é só um palpite, porque a IA do Redux não é documentada.
- A luta ao vivo não aplica golpes de dois turnos, Substitute, confusão e alguns outros efeitos, e avisa quando isso acontece.
- Lutas em rotação são calculadas um contra um.
- As listas de encontro não incluem Hidden Grottos, presentes e trocas.
- Rivalry não é calculada, e Hidden Power usa sempre poder 70.
- Os dados vêm da documentação do hack, que tem alguns erros de digitação. As correções feitas e os valores duvidosos estão listados na própria página, em "O que a conta considera".

Achou um dano diferente do jogo? Abra uma issue com os dois Pokémon, os níveis, o golpe e a dificuldade.

## Para desenvolver

Precisa do Node.js 18 ou mais novo.

```
npm install
npm run build   # gera o index.html
npm test        # gera e testa
```

| Pasta | O que tem |
|---|---|
| `src/` | Página, adaptação dos dados para o motor, leitor de save, luta ao vivo e modo nuzlocke |
| `data/` | Dados do Redux já processados |
| `scripts/` | Extração dos dados e montagem do `index.html` |
| `test/` | 20 mil cálculos comparados com a calculadora original e leitura de um save gerado. `test/pagina.py`, `test/run.py` e `test/duplas.py` testam a página no Chrome (Playwright) |

O `index.html` é gerado, então edite os arquivos em `src/`. Para refazer os dados, coloque a pasta `Documentation` do Redux aqui com o nome `docs` e rode `npm run dados`. A documentação e os patches não estão neste repositório.

## Créditos

- **Blaze Black 2 / Volt White 2 Redux:** AphexCubed e Drayano.
- **Motor de cálculo:** [@smogon/calc](https://github.com/smogon/damage-calc), licença MIT, em [`LICENSE.damage-calc`](LICENSE.damage-calc).
- **Dados de apoio:** [@pkmn/dex](https://github.com/pkmn/ps) e [PokeAPI](https://github.com/PokeAPI/pokeapi).
- **Teste do leitor de save:** [pokemon-files](https://www.npmjs.com/package/pokemon-files), baseada no [PKHeX](https://github.com/kwsch/PKHeX).

Projeto de fã, sem vínculo com Nintendo, Game Freak ou The Pokémon Company. O código deste repositório está sob a licença [MIT](LICENSE).
