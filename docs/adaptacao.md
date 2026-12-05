# Adaptação da dificuldade

Implementação: `src/engine/adaptation.ts`, `src/engine/support.ts`, `src/engine/session.ts`.
Testes: `src/engine/adaptation.test.ts`, `src/engine/session.test.ts`.

O objetivo é manter a criança **na zona em que ela acerta quase sempre**, com
desafio pequeno. Crianças com síndrome de Down aprendem melhor com repetição,
sucesso frequente e apoio visual; por isso o app **começa fácil**, sobe devagar
e desce rápido quando percebe dificuldade. Nada disso aparece para a criança:
ela não vê "nível", não perde nada e nunca ouve "errado".

## 1. Resultado de cada atividade

| Resultado        | Quando                                                    | Nome no código      |
| ---------------- | --------------------------------------------------------- | ------------------- |
| Acerto sem ajuda | Acertou de primeira, sem esperar a dica                   | `correct`           |
| Acerto com ajuda | 1 ou 2 toques errados antes, ou esperou a dica do nível 1 | `correct_with_hint` |
| Demonstrado      | No 3º erro a mãozinha mostrou; a criança tocou depois     | `demonstrated`      |

A escada de acolhimento (igual em todas as atividades de escolha):

1. **1º erro:** som suave ("bloop"), frase acolhedora ("Quase! Tenta de novo!"), repete o enunciado.
2. **2º erro:** a opção tocada some (fica apagada) e a certa brilha: "Olha essa aqui brilhando!".
3. **3º erro:** a mãozinha aponta a certa: "Vamos juntos? É essa aqui!". Depois do toque: "Isso! Agora você aprendeu!".

## 2. Níveis de suporte (por habilidade)

| Nível | Opções na tela | Apoio extra                                                             |
| ----- | -------------- | ----------------------------------------------------------------------- |
| 1     | 2              | Se a criança esperar 6 s, a opção certa brilha (conta como "com ajuda") |
| 2     | 2              | —                                                                       |
| 3     | 3              | —                                                                       |
| 4     | 4              | —                                                                       |

- Toda habilidade começa no **nível 1**.
- O adulto pode limitar o máximo de opções (2, 3 ou 4) nas configurações; isso
  limita o nível máximo (`maxLevelFor`).
- Os distratores usados primeiro são os **primeiros da lista no JSON** (quem
  escreve o conteúdo coloca o mais fácil de diferenciar primeiro).
- Sequência da rotina: níveis 1–2 mostram só as 2 primeiras cenas.
- Arrastar e encaixar: nível 1–2 com 1 distrator, nível 3 com 2, nível 4 com todos.
- Traçar: no nível 1–2 a tolerância ao desvio é maior (raio 16 em vez de 12).

## 3. Regras de subir e descer

Constantes em `RULES`:

| Regra             | Valor                                   | Efeito                   |
| ----------------- | --------------------------------------- | ------------------------ |
| Janela            | últimas **5** tentativas no nível atual | —                        |
| Subir             | **4** acertos sem ajuda na janela       | nível + 1 (até o máximo) |
| Descer            | **3** acertos com ajuda **seguidos**    | nível − 1 (até 1)        |
| Ao mudar de nível | janela e sequência zeram                | evita sobe-desce         |

Exemplo: no nível 2, a criança faz ✔ ✔ ~ ✔ ✔ (✔ = sem ajuda, ~ = com ajuda)
→ 4 acertos sem ajuda nas 5 últimas → sobe para o nível 3 (3 opções).

## 4. Habilidade dominada

Uma habilidade é **dominada** quando a criança teve **80% ou mais de acertos sem
ajuda em pelo menos 3 sessões diferentes** (só contam sessões com 2 ou mais
tentativas daquela habilidade). A data fica em `masteredAt` e aparece no painel
do responsável ("Já sabe").

## 5. Revisão espaçada leve

Em sessões com 4 ou mais atividades, **1 vaga** pode ir para uma habilidade de
**outra fase da mesma trilha** já praticada. A escolha é sorteada com peso igual
ao número de acertos com ajuda entre os 10 últimos resultados daquela
habilidade (`reviewWeight`). Habilidade sem dificuldade recente tem peso 0 e
não volta. A revisão nunca é a primeira atividade da sessão (a primeira deve
ser familiar) e é marcada como `review` na tentativa.

## 6. Montagem da sessão

`buildSession` escolhe N atividades (padrão 5, configurável de 3 a 10) das
habilidades da fase, no nível atual de cada uma, sem repetir a mesma atividade
duas vezes seguidas; se a fase tem poucas atividades, elas voltam com as opções
em outra ordem. Atividades com `minSupportLevel` acima do nível atual ficam de
fora até a criança chegar lá.

## 7. Fala: nível pela prática

Nos exercícios de fala (lugar "Vamos falar") não existe erro: toda tentativa
termina em festa. Por isso o nível não usa acertos, e sim a **prática**
(`speechLevels` em `src/engine/speech.ts`): nas 9 últimas tentativas de cada
etapa, sobe um nível a cada 3 (até 4). "Ainda não", marcado pelo adulto no
modo fono, não conta, e assim o nível volta a ficar mais fácil.

| Nível | Som comprido | Sopro | Sílabas | Movimentos da boca |
| ----- | ------------ | ----- | ------- | ------------------ |
| 1     | 1 s          | 0,6 s | 2       | 1                  |
| 2     | 1,5 s        | 0,9 s | 2       | 2                  |
| 3     | 2 s          | 1,2 s | 3       | 3                  |
| 4     | 3 s          | 1,6 s | 4       | 3                  |

Frases de 3 palavras só aparecem a partir do nível 3. Se a fono marcou sons
do treino, cada fase mostra primeiro os exercícios desses sons; se nenhum
exercício da fase tem o som, a fase segue normal. A fala não muda os
percentuais do painel (como "Fale comigo", memória e dança).

## 8. O que é registrado (para o painel e a pesquisa)

Cada tentativa guarda: atividade, tipo, habilidade, trilha, nível de suporte,
resultado, nº de erros antes do acerto, tempo de resposta (ms) e se era
revisão. Cada sessão guarda início, fim, quantas atividades foram planejadas e
feitas e, se abandonada, em qual atividade (seção 11 do SPEC). Cada tentativa
de fala guarda o alvo, os sons em foco, quem percebeu (microfone ou toque), as
durações medidas e a nota do adulto (`docs/metricas.md`, `fala.csv`).
