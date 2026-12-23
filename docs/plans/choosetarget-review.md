# Plano: revisão do `chooseTarget` (planner Opus, 2026-12-23)

**Veredito:** não reescrever. Primeiro enxugar sem mudar decisões (A), depois corrigir falhas uma flag por vez (B). Nada foi rodado nem alterado nesta revisão: ganhos são [E] estimativa, salvo [M] medido.

## Teto de velocidade
- `chooseTarget` = 77,6% do script; script = 65,2% do total, ou seja ~51% de tudo [M].
- Custo zero daria ~2x: ~320 partidas/h reais (~1.120 equivalentes; equivalente = real x 3,5).
- Parte A: ~180-190/h (**630-665 equivalentes**) [E]. Com B3: ~210-225/h (**735-790**) [E].
- 800 é limite; 1.000+ não é realista só por aqui (núcleo do jogo = 31%).
- Custos no ciclo (sobrepostos, não somar) [M]: milestoneCandidate 26,6%, rescore 26,4, delta 26,3, refresh 23,2, plan 19,1, chainDelta 19,0, storageFor 15,6, economyOptions 12,0. Fórmula fechada só atacaria o refresh.

## A. Mesmas decisões, mais rápido (um commit cada; régua de ganho em "Decisões do usuário")
Ordem: A1, A3, A2, A4, depois novo perfil.
| # | O quê | Ganho do ciclo [E] | Risco |
|---|---|---|---|
| A1 | `delta`/`chainDelta`: guardar só os limites de estoque, não o `snap()` inteiro; `milestoneCandidate` só calcula `chainSteps`/`stepPrices` quando o cache falha (pode ir junto com A3) | 2-3% | baixo |
| A3 | `T`/`plan`: parar o laço do titânio quando a entrada repete; `expand` copiar menos objetos (manter ordem das chaves) | 5-8% | baixo-médio |
| A2 | Desfazer a sonda mais barato: salvar o estado uma vez e restaurar em vez de recalcular | 8-12% | médio |
| A4 | Lembrar `storageFor` dentro da chamada (devolver cópias; limpar a cada `refresh` e mudança de `goalNeedsAll`) | 2-4% | médio |

Cuidado em A2: o protótipo antigo divergiu em 394/441 casos, todos em `maxValue`. Itens com `upgrades` ainda precisam de `updateCaches` + `updateMaxValueAll` ao desfazer; o snapshot cobre efeitos globais, cache por tick, `maxValue`, `totalEffectsCached`, efeitos de prédios e poluição.

Verificação de cada passo A (PC runner): `perfsplit.py --seeds 1..11 --segments 8 --par 11 --fast-core` antes e depois; `cmp.py` (só timestamp/guid/lastBackup); `ka.py coretest L5 --fast-core` 2000/2000; `gate.py` sem falha nova (hoje já falha pelas mortes). Save diferente: reverter.

## B. Decisões melhores (flag desligada; corrida por seeds `--core`, jogo real, gate)
Ordem: B1, B2, B4, B3, B5, B6, B7.
- **B1 mortes no ano 0** (bloqueia release). Sondas não são a causa (só a partir de 40 gatinhos). Suspeita não reproduzida: no bootstrap, `chooseTarget` pula as checagens de comida e compra casas sem `fcSafe` (~l.2090-2121). Rastrear uma seed; pronto = 0 mortes com intervalo 20, 100 e 150.
- **B2 vazamento de `maxValue`:** `refresh` (~l.1670) atualiza limites antes dos efeitos de upgrades. Corrigir a ordem e restaurar tudo no desfazer. Efeito em T(130) desconhecido.
- **B3 sondar menos:** `t130EveryDays` 20 -> 40/60. ~1,15-1,2x [E]; efeito em T(130) desconhecido.
- **B4 gastar menos com armazém** (maior alavanca) [M]: `storageMaxSec=20000` -42,1 anos; `storageOtherShare=0.03` -34,2 (só núcleo); `storageBoosters=false` -37,7 núcleo, -32,1 real (se 14,9), mas só -7,0 na corrida por seeds. Não somar.
- **B5 comparação justa:** só 1 opção econômica recebe avaliação T130 (tentar 3); `investCandidate` entra sem avaliação.
- **B6 busca genética:** fundir `housingWeight`/`techWeight` com os pesos `pw.kind_*`.
- **B7 Run 2+:** `TARGET = 130` fixo (~l.1533) -> `S.goal.targetKittens`; `perWorkerSec` ignora Paragon; marcos configuráveis.

Platô y100-y300: não diagnosticado (ler o commit 75d4276 antes).

## Não fazer
Fórmula fechada copiada do jogo; reescrever de uma vez ou portar para Rust; misturar A e B no mesmo commit; podar variantes por y100/y200; `gate --update`.

## Decisões do usuário (2026-12-23, aprovadas)
1. Meta: ~650-800 partidas/h equivalentes (Parte A + B3).
2. Parte A primeiro, na ordem A1 -> A3 -> A2 -> A4: 1 commit por passo; reverter na hora se o save diferir. Régua de ganho (ajuste do usuário): A1, A3 e A4 (baixo risco) ficam com qualquer melhoria >= 1% sem regressão, com saves idênticos e L5 passando; só o A2 (risco médio) exige >= 3%. Em seguida, B1 (mortes no ano 0). Isto substitui o "A1 pode ir junto com A3" acima.
3. Validação real de B4 (`storageMaxSec=20000`) antecipada: logo depois que B1 zerar as mortes e liberar o `gate.py`.
