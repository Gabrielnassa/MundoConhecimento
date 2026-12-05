# Métricas da pesquisa

Como os dados de uso viram resultados para o TCC. Código: `src/engine/research.ts`
(exportação) e `src/engine/report.ts` (painel). Exportação na área do adulto →
**Pesquisa**.

## Quem entra

- Só crianças cadastradas pelo responsável que **aceitou a pesquisa** (aceite
  separado e opcional, revogável em Privacidade).
- Perfis marcados como **demonstração** ficam de fora.
- Nenhum apelido, e-mail ou id do banco sai no arquivo. A criança é um código
  pseudônimo (`C-7F3K`) com a faixa de idade; a sessão é numerada por criança
  (`S001`, `S002`…). As datas saem só com o dia (sem hora).

## Arquivos

### `tentativas.csv` (uma linha por atividade feita)

| Coluna                  | Significado                                                                                                                                                         |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pseudonimo`            | Código da criança                                                                                                                                                   |
| `faixa_idade`           | 4-5, 6-7, 8-10 ou outra                                                                                                                                             |
| `sessao`                | S001, S002… (ordem de início, por criança)                                                                                                                          |
| `data`                  | AAAA-MM-DD                                                                                                                                                          |
| `trilha`                | falar, nomes, primeiros-passos, letras, numeros, dia-a-dia, brincar                                                                                                 |
| `habilidade`            | ex.: cores, vogais, contar-ate-5                                                                                                                                    |
| `atividade`             | id da atividade no conteúdo (`src/content/atividades/*.json`; `no-…` = trilha Nomes)                                                                                |
| `tipo`                  | choose-image, match, count-tap, trace, drag-drop, sequence, emotion, word-read, free-tap, say-word, sort, memory, body-tap, puzzle, hide, clip, scene, dance, dress |
| `nivel_suporte`         | 1 (2 opções + dica), 2 (2 opções), 3 (3 opções), 4 (4 opções)                                                                                                       |
| `resultado`             | `correct` (sem ajuda), `correct_with_hint` (com ajuda), `demonstrated` (a mãozinha mostrou)                                                                         |
| `erros_antes_do_acerto` | 0, 1, 2 ou 3+                                                                                                                                                       |
| `tempo_resposta_ms`     | do enunciado até o acerto                                                                                                                                           |
| `revisao`               | 1 se era atividade de revisão espaçada                                                                                                                              |

### `sessoes.csv` (uma linha por sessão)

| Coluna                                                          | Significado                                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `pseudonimo`, `faixa_idade`, `sessao`, `data`, `trilha`, `fase` | como acima                                                               |
| `planejadas` / `feitas`                                         | atividades previstas e terminadas                                        |
| `situacao`                                                      | `concluida`, `abandonada` (saiu pelo 🏠) ou `em_andamento` (app fechado) |
| `parou_na_posicao` / `parou_na_atividade`                       | onde a criança parou, se abandonou                                       |
| `duracao_min`                                                   | minutos (1 casa decimal)                                                 |

### `fala.csv` (uma linha por tentativa de fala)

Só números medidos no aparelho e a nota do adulto: **nenhum áudio**.

| Coluna                                                                                              | Significado                                                                        |
| --------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `pseudonimo`, `faixa_idade`, `sessao`, `data`, `trilha`, `habilidade`, `atividade`, `nivel_suporte` | como acima (na fala, o nível vai de 1 a 4 e sobe com a prática)                    |
| `tipo`                                                                                              | mouth, blow, sound, syllables, say-word, phrase ou `fale-agora` (depois do acerto) |
| `alvo`                                                                                              | o que foi treinado ("aaa", "pa", "bola", "Quero água", "vela", "beijo+sorriso")    |
| `sons`                                                                                              | sons em foco (ids de `src/content/sons.ts`; no "Agora fale!", o 1º som da palavra) |
| `percebido_por`                                                                                     | `microfone` (o aparelho percebeu o som) ou `toque` ("Eu fiz!")                     |
| `microfone_ligado`                                                                                  | 1 se o microfone estava ligado nas configurações                                   |
| `som_ms` / `trecho_maior_ms` / `voz_ms`                                                             | tempo total de som, maior trecho sem parar e tempo com voz (vazio sem microfone)   |
| `pedacinhos`                                                                                        | pedaços de som separados por pausa (≈ sílabas)                                     |
| `nota_adulto`                                                                                       | `conseguiu`, `com_ajuda`, `ainda_nao` (modo fono) ou vazio                         |

Métricas sugeridas: tempo máximo de fonação (`trecho_maior_ms` nos sons
compridos) ao longo das semanas; proporção de `conseguiu` por som; quantas
tentativas do "Agora fale!" foram percebidas pelo microfone (a criança tentou
falar). O app não reconhece palavras: `percebido_por = microfone` quer dizer
"houve fala", não "falou certo".

### `sus.csv`

`papel` (responsavel/professor/outro), `data`, `q1`…`q10` (1 a 5) e `pontuacao_sus` (0 a 100).

## Métricas sugeridas

| Métrica                      | Pergunta                           | Como calcular                                                                                                                                                                                                                                                 |
| ---------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Taxa de acerto sem ajuda** | A criança está aprendendo?         | `resultado == correct` ÷ total, por criança e semana, **sem** `say-word`, `memory` e `dance` (sempre terminam em acerto: o app não ouve a fala, não filma a dança e a memória não tem erro). Comparar as primeiras com as últimas sessões de cada habilidade. |
| **Ajuda necessária**         | Quanto apoio ainda precisa?        | Média de `erros_antes_do_acerto`; % de `demonstrated`. Espera-se queda ao longo do tempo.                                                                                                                                                                     |
| **Progressão de nível**      | A adaptação funciona?              | `nivel_suporte` médio por habilidade ao longo das sessões (deve subir).                                                                                                                                                                                       |
| **Tempo de resposta**        | Mais fluência?                     | Mediana de `tempo_resposta_ms` por habilidade (mediana, não média: há pausas longas).                                                                                                                                                                         |
| **Conclusão de sessão**      | O tamanho da sessão está bom?      | % de sessões `concluida`. Muitas `abandonada` na mesma posição indicam sessão longa demais.                                                                                                                                                                   |
| **Ponto de abandono**        | Alguma atividade afasta a criança? | Frequência de `parou_na_atividade`.                                                                                                                                                                                                                           |
| **Engajamento**              | Voltou a brincar?                  | Dias distintos com sessão por criança; minutos por semana.                                                                                                                                                                                                    |
| **Habilidades dominadas**    | O que já sabe?                     | Painel "Já sabe": 80%+ sem ajuda em 3 sessões (docs/adaptacao.md).                                                                                                                                                                                            |
| **Usabilidade (SUS)**        | Adultos conseguem usar?            | Média de `pontuacao_sus` por papel. 68 é a média de referência; 72+ é bom; 85+ excelente (Bangor, Kortum e Miller, 2009).                                                                                                                                     |

### Exemplo em Python (pandas)

```python
import pandas as pd
t = pd.read_csv("tentativas.csv")
t["sem_ajuda"] = t["resultado"].eq("correct")
semana = pd.to_datetime(t["data"]).dt.to_period("W")
print(t.groupby(["pseudonimo", semana])["sem_ajuda"].mean().unstack(0).round(2))
```

### Cuidados na análise

- Amostra pequena: prefira descrever cada criança (estudo de caso) a médias de grupo.
- Nível de suporte muda a dificuldade: compare acertos **dentro do mesmo nível**
  ou use o nível como covariável.
- `correct_with_hint` também é aprendizagem (erro sem punição faz parte do método).
