# Privacidade e proteção de dados

Base legal e referências: **LGPD (Lei 13.709/2018), art. 14** (dados de
crianças: consentimento específico e em destaque de um dos pais ou
responsável, no melhor interesse da criança) e **ECA Digital (Lei
15.211/2025)** (produtos digitais acessados por crianças: proteção por padrão,
sem publicidade direcionada, sem perfilamento comercial, mecanismos de
supervisão pelos responsáveis).

> Este documento descreve o que o app faz. Não substitui orientação jurídica
> nem a aprovação do comitê de ética da pesquisa.

## O que é coletado

| Dado                                                            | Por quê                            | Onde                                 |
| --------------------------------------------------------------- | ---------------------------------- | ------------------------------------ |
| Apelido da criança (até 20 letras)                              | A voz chama a criança pelo apelido | Aparelho (e nuvem, se houver login)  |
| Avatar (desenho de bicho)                                       | A criança se reconhece sem ler     | Idem                                 |
| Faixa de idade (4–5, 6–7, 8–10, outra)                          | Painel e pesquisa                  | Idem                                 |
| Como a voz fala ("esperta"/"esperto"/neutro)                    | Concordância das frases            | Idem                                 |
| Brincadeiras: atividade, resultado, tempo, nível de apoio       | Adaptação e evolução               | Idem                                 |
| Fala: alvo treinado, duração do som (ms), nota do adulto        | Evolução da fala (fono)            | Idem                                 |
| Desenhos feitos no lugar "Desenhar" (imagem, até 30)            | A criança rever o que fez          | **Só no aparelho** (não vai à nuvem) |
| Rotina do dia (passos escolhidos e o que já foi feito hoje)     | Agenda visual "Minha rotina"       | **Só no aparelho** (não vai à nuvem) |
| Voz do **adulto** dizendo palavras do treino da fono (opcional) | A criança ouvir uma voz conhecida  | **Só no aparelho** (não vai à nuvem) |
| Código pseudônimo (ex.: C-7F3K)                                 | Substitui o apelido na pesquisa    | Idem                                 |
| E-mail e senha do **adulto** (só com Supabase)                  | Login                              | Supabase Auth                        |
| Aceite do termo (versão, data, sim/não para pesquisa)           | Prova do consentimento             | Aparelho (e nuvem)                   |

**Não coletamos:** nome completo, foto, gravação da voz da criança, vídeo, endereço, escola, CPF,
localização, contatos, identificadores de publicidade, dados do aparelho para
rastreamento.

## Princípios aplicados no código

- **Privacidade por padrão:** sem configuração o app é 100% local; nenhuma
  requisição sai do aparelho (verificado no teste E2E).
- **Zero terceiros:** sem anúncios, sem Meta Pixel, sem Google Analytics, sem
  SDKs de propaganda, sem fontes ou scripts de CDN (fontes vêm do npm,
  empacotadas no app).
- **Área dos pais livre:** a pedido do usuário, não há mais portão (segurar 3 s
  - conta). O botão "👪 Para os pais" é pequeno e fica no canto; dentro, nada é
    apagado sem confirmação. Quem quiser proteger o aparelho usa o bloqueio do
    próprio sistema (Acesso Guiado no iPhone, Fixar app no Android).
- **Consentimento antes de tudo:** o termo em linguagem simples aparece antes
  do primeiro cadastro. A pesquisa é um aceite **separado e opcional**.
- **Minimização:** só apelido, avatar e faixa de idade.
- **Acesso mínimo na nuvem:** Row Level Security; o professor só lê crianças
  que o responsável autorizou (ver `docs/supabase.md`).
- **Direitos do titular, na prática:**
  - ver e corrigir: painel e configurações da criança;
  - portabilidade: "Baixar cópia" (JSON) em Conta e nuvem (inclui fala e desenhos);
  - eliminação: "Apagar todos os dados" (cascata no aparelho e na nuvem);
  - revogar a pesquisa: botão em Privacidade, a qualquer momento.
- **Pesquisa anônima:** o CSV não tem apelido nem e-mail; usa o código
  pseudônimo e a faixa de idade; perfis marcados como demonstração e crianças
  sem aceite de pesquisa ficam de fora (`docs/metricas.md`).

## Na área da criança

Não há links para fora, compras, chat, anúncios nem contato com outras
pessoas. A criança não digita nada.

A **câmera só é usada no "Espelho"** (opcional, desligado, o adulto liga em
Configurações → Fala): nos exercícios de boca a imagem da câmera da frente
aparece na tela, espelhada, para a criança ver a própria boca. Ela **não é
gravada, fotografada, analisada nem enviada**, e a câmera desliga quando o
exercício termina (`src/activities/Espelho.tsx`).

O **microfone é opcional** e vem desligado: só
o adulto liga, nas configurações da criança (o navegador pede a permissão
nesse toque). Quando ligado, nos exercícios de fala:

- o som é lido em pedaços de 40 ms **só na memória do aparelho** e descartado
  na hora; de cada pedaço sobram três números (volume em dB, "clareza" de voz
  e tom), usados para encher o balão, apagar a vela ou fazer o sapo pular;
- **nada é gravado, guardado nem enviado**: não há arquivo de áudio, nem
  reconhecimento de fala, nem serviço na internet (`src/audio/mic.ts`);
- o que fica guardado da tentativa é o alvo ("pa", "bola"), quanto tempo o som
  durou e, no modo fono, a nota do adulto (`speech_trials`);
- enquanto o app fala, o microfone é ignorado; ele é solto 4 s depois da
  última escuta e desligado ao trocar de criança.

Sem microfone, tudo funciona: a criança ou o adulto toca em "Eu fiz!" /
"Eu falei!". O app não entende palavras; quem diz como foi é o adulto.

No **treino da fono**, o **adulto** pode gravar a própria voz dizendo uma
palavra do treino ("boneca"), na área dos pais. A gravação fica só neste
aparelho (IndexedDB), nunca vai para a nuvem, pode ser apagada a qualquer
momento e some junto com a criança (`src/data/vozAdulto.ts`). A voz da
criança nunca é gravada.

A voz do app são arquivos de áudio que vêm junto com o app (`docs/voz.md`):
nenhum texto é enviado a serviço de voz na internet.

## Versão do termo

`src/features/adult/consentText.ts` (`CONSENT_VERSION`). Mudou o texto, mude a
versão: o adulto vê e aceita de novo.
