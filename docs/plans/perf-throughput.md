# Plano: mais partidas por hora nas buscas (2026-12-23)

**Decisão:** acelerar o JS sem mudar decisões e gastar menos partidas por variante. 5-12x "por partida" não é realista só com JS exato; 600+/h só como **equivalente** (menos partidas para a mesma escolha). Rust: não agora.

[M] = medido; [E] = estimativa. Detalhes: `tools/harness/out/perf/`.

## Onde vai o tempo (seed 1 sozinha, 25.413 ciclos, 124,5 s) [M]
| Parte | s | % |
|---|---|---|
| `kittens-auto.js` | 81,2 | 65 |
| Núcleo do jogo | 38,1 | 31 |
| Boot/load/save Node | 4,7 | 4 |
| IPC + JSON | 0,45 | 0,4 |

Os "5,5 min" incluem disputa de CPU: com 11 em paralelo cada processo fica ~2,4x mais lento; de 6 para 11 o ganho é só ~10-15%.

Pontos quentes (% do ciclo, sobrepostos) [M]: `refresh` das sondas T130 33; `planHousing` 9; `bldPrices` 9; log/tela 2-3.

## Passos
| # | Passo | Ganho | Partidas/h | Risco |
|---|---|---|---|---|
| 0 | Hoje | - | 119 [M] | - |
| 1 | Núcleo rápido + refresh sem duplicata | 1,14x [M, 11 par.] | ~135 | baixo |
| 2 | Memos no script (reduzido) | teto ~1,09x [C] (era 1,2-1,5x) | ~135-147 com o Passo 1 | médio |
| 3 | Corrida por seeds | 3,9x menos partidas [E] | 600-800 equiv. | estatístico |
| 4 | Reusar save y200 | até 1,47x [E] | até ~1.100 equiv. | só flags tardias |

**1 (M).** Criar `tools/core/fastcore.js` a partir de `tools/harness/out/perf/proto/lib.js` (opção `core`), ligado em `corerun.js` com `--fast-core`. A parte `dedupe` muda `refresh` em `kittens-auto.js`.
Pronto: `perfsplit.py --seeds 1 2 3 --segments 8` com e sem; `proto/cmp.py` só acusa `timestamp`, `guid`, `lastBackup` e o recurso 18 (já varia entre duas runs iguais); L1-L5 PASS. Falhou: desligar metade a metade até achar a diferença.

**2 (M).** Um item por commit: (a) desligar log/tela no harness; (b) memo de `planHousing`. **(c) memo de `bldPrices` PULADO** (quase igual ao `priceCache` já testado: mesmas decisões, 0-8% mais lento [M]). Pronto: saves idênticos e L5 2000/2000. Item sem 3% de ganho ou com diferença: descartar.
Não restaurar caches no undo: testado, muda decisões, pois hoje a sonda deixa `maxValue` diferente (394 de 441 casos [M]).

**3 (M, pode vir primeiro).** Em `ka.py tune --core`: 27 variantes x 4 seeds; as 9 melhores até 12; as 3 melhores até 36 (252 partidas em vez de 972). Pronto: repetir uma busca já conhecida e o vencedor antigo chegar à final. Falhou: começar com 8 seeds.

**4 (S). CANCELADO (planner, 12-23): só `ff0` é tardia; ganho ~0.** `--load` do save y200 da mesma seed e settings. É exato, pois cada trecho de 100 anos já recomeça de um save. Só para flags que não agem antes de y200; pesos `pw*` agem desde o início. Pronto: save y300 igual ao da run completa.

Rodar um job pesado por vez: o runner aceita dois e eles se atrapalham.

## Ordem revisada (user 2026-12-23, após avaliação do planner)
1a núcleo rápido (`fastcore.js`, só harness) -> 1b `refresh` sem duplicata (commit separado; invalida `--reuse`) -> 4 (`--load` y200) -> 2 reduzido (a, b) -> medir perfil de novo; maior alvo restante: `chooseTarget` (77% do script [M]), otimizar por dentro com saída idêntica. Passos 1+2 dão ~135-147/h, não 160-200. Cada passo: comparar saves antigo x novo (`cmp.py`) + L5. Um job pesado por vez.

## Não fazer
- **Arquitetura em 2 Ritmos (reflexa a cada 20 ticks + estratégica por evento).** Teto ~1,3x [C] (155,6 s -> ~121 s mesmo com a camada pesada a custo zero); o `--wake` (parente próximo) moveu T(130) 605,8 -> 583,5/569,5; rodar sondas menos muda `maxValue` em 394/441 casos, quebrando L5/L6 e a comparação com resultados antigos. Reconsiderar só como experimento de qualidade de jogo (flag off, teste no jogo real).
- **Podar em y100/y200/y350.** Dentro da mesma configuração, y100/y200 não preveem T(130) (Spearman ~0 [M]). A variante `ff0` (núcleo, 10 seeds) tem em média os mesmos gatinhos e tecnologias até y400 e termina 73 anos pior [M]. Entre variantes há só 4-5 pontos: insuficiente.
- **Rust/WASM (R0 = não).** Núcleo infinitamente rápido daria no máximo 1,44x; o resto exige portar o script. Rever se o núcleo passar de 60% do tempo.
- **Flags de memória do Node:** sem ganho claro [M].

## Decisões do usuário
1. Aceitar "600+ equivalentes" como meta?
2. Passos 1b e 2 editam o script de produção (mesmas decisões): ok, com `gate.py` antes de `main`?
3. Corrigir o `maxValue` das sondas depois, como mudança de comportamento com teste próprio?
