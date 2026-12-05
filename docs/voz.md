# Voz do app

A criança ouve **uma única voz feminina**, calorosa e um pouco mais lenta que o
normal, em todo o app. Ela vem de arquivos MP3 em `public/audio/`, tocados sem
internet. A voz do aparelho (síntese do navegador) só é usada para o que ainda
não tem arquivo, e a do Google **nunca** é usada (pedido do usuário: soa
robótica). Sem outra voz boa no aparelho, a frase fica só escrita — por isso
toda fala do app tem arquivo.

## De onde vêm os arquivos

| Situação                    | Como fica                                                                                          |
| --------------------------- | -------------------------------------------------------------------------------------------------- |
| 🤖 Voz sintética provisória | Gerada no computador da equipe com `npm run voz:gerar` (listada em `public/audio/sinteticos.json`) |
| ✅ Gravação humana          | Gravada pela equipe/escola no mesmo caminho (ver `ASSETS-PENDENTES.md`)                            |
| ⏳ Sem arquivo              | Voz do aparelho: só vozes naturais/neurais (ex.: Francisca, Thalita, Luciana); Google nunca        |

A gravação humana é o ideal para a pesquisa (uma pessoa de verdade, com a
entonação de quem trabalha com crianças). A voz sintética existe para o app já
soar humano enquanto isso não acontece.

## Voz sintética: como é feita

- **Modelo:** [OmniVoice BR-PT v1.5](https://huggingface.co/edwixx/omnivoice-brpt-v15)
  (ajuste em português do Brasil do OmniVoice), licença **Apache-2.0**, uso
  comercial e acadêmico permitido. Roda no computador (CPU), offline depois de
  baixar o modelo: **nenhum texto vai para serviço de terceiros**.
- **Uma voz só:** todas as falas copiam o timbre de `scripts/voz/referencia.wav`,
  uma amostra que **também é sintética** (gerada pelo próprio modelo, sem
  pessoa real). Nenhuma voz de pessoa real é imitada.
- **Velocidade** 0,92 (um pouco mais devagar), números e "R$" escritos por
  extenso antes de falar (`num2words`); a letra de "Q de queijo" é lida pelo
  nome ("Quê de queijo"), porque sozinha a voz lia errado.
- **Conferência automática:** cada fala é transcrita pelo Whisper
  (`faster-whisper`, modelo _medium_). Se o que foi ouvido não bate com o texto
  (semelhança < 0,9), a fala é gerada de novo (até 3 vezes) e fica a melhor.
  O que continuar diferente vai para `revisar` em `sinteticos.json`: **ouça
  esses arquivos** antes de usar com crianças.
- **Formato:** MP3 mono, 24 kHz, 48 kbps, volume normalizado (−16 LUFS).
- **Mais animada** (pedido do usuário): depois de gerada, cada fala passa por
  `scripts/voz/animar.py` (ffmpeg/rubberband): ritmo ×1,08, tom +1 semitom e
  um pouco mais de brilho. O Whisper continua entendendo tudo. Cada arquivo é
  processado uma vez (lista `animadas` em `sinteticos.json`); gravação humana
  nunca é alterada. `npm run voz:gerar` já roda esse passo no fim.

Por que este modelo: foram comparados Kokoro (voz pf_dora: monótona, tom grave),
o modo "desenhar a voz" do próprio OmniVoice (timbre mudava a cada frase e
algumas saíam mudas) e o modo de cópia de uma amostra fixa, que deu falas
claras e expressivas, todas entendidas pelo Whisper no teste.

## Gerar (ou completar) a voz

Precisa de Python 3.10+, `ffmpeg` e uns 8 GB livres (bibliotecas e modelos). Leva cerca de
15 s por fala num computador sem placa de vídeo; o script pula o que já
existe, então pode parar e continuar depois.

```bash
python3 -m venv .venv-voz
```

```bash
.venv-voz/bin/pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu
```

```bash
.venv-voz/bin/pip install -r scripts/voz/requirements.txt
```

```bash
npm run voz:gerar
```

```bash
npm run audio:manifest && npm run assets:lista
```

Opções do gerador (`.venv-voz/bin/python -I scripts/voz/gerar_voz.py .voz-falas.json …`):
`--limite N` (só N falas), `--so feedback/` (só um grupo), `--forcar` (refaz
tudo) e `--revisar` (refaz só as da lista `revisar`).

## Trocar por voz humana

1. Grave no caminho da coluna _Arquivo_ de `ASSETS-PENDENTES.md` (mesmo nome
   de arquivo).
2. Tire o caminho de `arquivos` (e de `revisar`) em
   `public/audio/sinteticos.json`.
3. `npm run audio:manifest && npm run assets:lista`.

## No app

- `src/audio/voice.ts`: toca o arquivo se ele estiver em
  `public/audio/manifest.json`; senão, síntese do navegador (nunca a do Google).
- Demonstração hospedada (`npm run build:demo`): a página aceita no máximo 512
  arquivos, então `scripts/audio-pacotes.mjs` junta os MP3 em pacotes de ~1 MB
  por pasta (`audio/pacotes/*.mp3` + `audio/pacotes.json`); o app baixa o
  pacote na primeira fala daquela pasta e toca o pedaço certo.
- Velocidade da voz (configuração do adulto): na velocidade normal o arquivo
  toca pelo Web Audio; devagar ou rápido, toca por `<audio>`, que muda a
  velocidade **sem deixar a voz grossa ou fina**.
- Palavras do vocabulário têm um arquivo cada (`palavras/<palavra>.mp3`),
  usado na comemoração, no "Fale comigo", no jogo da memória e no "separar".
