#!/usr/bin/env python3
"""
Gera a voz sintética provisória do app para todas as falas sem arquivo em
public/audio/ (ver docs/voz.md).

- Modelo: OmniVoice BR-PT v1.5 (edwixx/omnivoice-brpt-v15, Apache-2.0), roda no
  computador, sem enviar texto para fora.
- Uma única voz (feminina) para o app todo: todas as falas clonam a mesma
  amostra de referência, que também é sintética (scripts/voz/referencia.wav),
  então nenhuma pessoa real tem a voz copiada.
- Conferência automática: cada fala é transcrita pelo Whisper; se não bater
  com o texto, é gerada de novo (até 3 vezes). O que continuar diferente vai
  para "revisar" em public/audio/sinteticos.json.

Uso: npm run voz:gerar  (ou: node scripts/falas.mjs > falas.json &&
     python -I scripts/voz/gerar_voz.py falas.json [--limite N] [--forcar])
"""
import argparse
import difflib
import json
import os
import re
import subprocess
import sys
import tempfile
import time
import unicodedata

import numpy as np
import soundfile as sf
import torch
import torchaudio.functional as AF
from faster_whisper import WhisperModel
from num2words import num2words
from omnivoice.models.omnivoice import OmniVoice

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.abspath(os.path.join(AQUI, "..", ".."))
AUDIO = os.path.join(RAIZ, "public", "audio")
SINT = os.path.join(AUDIO, "sinteticos.json")
MODELO = "edwixx/omnivoice-brpt-v15"
REFERENCIA = os.path.join(AQUI, "referencia.wav")
REF_TEXTO = "Você conseguiu! Estou orgulhosa de você!"
VELOCIDADE = 0.92  # um pouco mais devagar que o normal
PASSOS = 16
TENTATIVAS = 3


# Nome das letras em "Q de queijo!": sozinha, a letra é lida errado (o "Q"
# chegou a sair como palavrão no teste do Whisper).
NOME_LETRA = {
    "A": "Á", "B": "Bê", "C": "Cê", "D": "Dê", "E": "É", "F": "Éfe", "G": "Gê", "H": "Agá",
    "I": "I", "J": "Jota", "K": "Cá", "L": "Éle", "M": "Ême", "N": "Êne", "O": "Ó", "P": "Pê",
    "Q": "Quê", "R": "Érre", "S": "Ésse", "T": "Tê", "U": "U", "V": "Vê", "W": "Dáblio",
    "X": "Xis", "Y": "Ípsilon", "Z": "Zê",
}


def para_falar(texto: str) -> str:
    """Escreve números e nomes de letras por extenso e tira o que a voz não deve ler."""
    t = texto.replace("…", "...")
    t = re.sub(r"^([A-Z]) de ", lambda m: f"{NOME_LETRA[m.group(1)]} de ", t)
    t = re.sub(r"R\$\s*(\d+)", lambda m: f"{m.group(1)} {'real' if m.group(1) == '1' else 'reais'}", t)
    t = re.sub(r"\d+", lambda m: num2words(int(m.group(0)), lang="pt_BR"), t)
    t = t.strip()
    if t and t[-1] not in ".!?":
        t += "."
    return t


def normal(texto: str) -> str:
    t = unicodedata.normalize("NFD", texto.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return " ".join(re.findall(r"[a-z0-9]+", t))


def nota(esperado: str, ouvido: str) -> float:
    # Números por extenso dos dois lados: o Whisper escreve "10", a voz falou "dez".
    a, b = normal(para_falar(esperado)), normal(para_falar(ouvido))
    return difflib.SequenceMatcher(None, a, b).ratio()


def carregar_estado() -> dict:
    if os.path.exists(SINT):
        with open(SINT, encoding="utf-8") as f:
            return json.load(f)
    return {}


def salvar_estado(estado: dict) -> None:
    estado["arquivos"] = sorted(set(estado.get("arquivos", [])))
    estado["revisar"] = sorted(set(estado.get("revisar", [])) & set(estado["arquivos"]))
    with open(SINT, "w", encoding="utf-8") as f:
        json.dump(estado, f, ensure_ascii=False, indent=1)
        f.write("\n")


def para_mp3(wav: np.ndarray, sr: int, destino: str) -> None:
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        sf.write(tmp.name, wav, sr)
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", tmp.name,
             "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ac", "1", "-ar", "24000",
             "-c:a", "libmp3lame", "-b:a", "48k", destino],
            check=True,
        )


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("falas", help="JSON gerado por scripts/falas.mjs")
    ap.add_argument("--limite", type=int, default=0, help="gera no máximo N falas nesta rodada")
    ap.add_argument("--forcar", action="store_true", help="gera de novo mesmo se o arquivo existir")
    ap.add_argument("--so", default="", help="só arquivos que começam com este caminho")
    ap.add_argument("--revisar", action="store_true", help="gera de novo só os da lista revisar")
    args = ap.parse_args()

    with open(args.falas, encoding="utf-8") as f:
        falas = json.load(f)
    estado = carregar_estado()
    estado.update({
        "motor": f"OmniVoice BR-PT v1.5 ({MODELO}), Apache-2.0",
        "voz": "feminina, clonada de scripts/voz/referencia.wav (também sintética)",
        "aviso": "Voz sintética provisória. Troque por gravação humana no mesmo caminho e tire o arquivo desta lista.",
    })
    revisar = set(estado.get("revisar", []))
    pendentes = [
        r for r in falas
        if r["file"].startswith(args.so)
        and (r["file"] in revisar if args.revisar
             else args.forcar or not os.path.exists(os.path.join(AUDIO, r["file"])))
    ]
    if args.limite:
        pendentes = pendentes[: args.limite]
    print(f"{len(pendentes)} fala(s) para gerar", flush=True)
    if not pendentes:
        return

    torch.set_num_threads(os.cpu_count() or 4)
    modelo = OmniVoice.from_pretrained(MODELO, device_map="cpu", dtype=torch.float32)
    prompt = modelo.create_voice_clone_prompt(REFERENCIA, ref_text=REF_TEXTO)
    ouvinte = WhisperModel("medium", device="cpu", compute_type="int8")
    sr = modelo.sampling_rate

    # Ao refazer a lista "revisar", outras sementes e mais tentativas (as
    # primeiras já deram a fala que ficou em dúvida).
    semente = 5000 if args.revisar else 1000
    tentativas = 6 if args.revisar else TENTATIVAS
    inicio = time.time()
    for n, r in enumerate(pendentes, 1):
        texto = para_falar(r["text"])
        melhor = (-1.0, None, "")
        for tentativa in range(tentativas):
            torch.manual_seed(semente + tentativa)
            wav = modelo.generate(text=texto, language="pt", voice_clone_prompt=prompt,
                                  speed=VELOCIDADE, num_step=PASSOS)[0]
            wav16 = AF.resample(torch.from_numpy(np.asarray(wav, dtype=np.float32)), sr, 16000).numpy()
            segs, _ = ouvinte.transcribe(wav16, language="pt", beam_size=5)
            ouvido = " ".join(s.text.strip() for s in segs)
            q = nota(texto, ouvido)
            if q > melhor[0]:
                melhor = (q, wav, ouvido)
            if q >= 0.9:
                break
        q, wav, ouvido = melhor
        para_mp3(wav, sr, os.path.join(AUDIO, r["file"]))
        estado.setdefault("arquivos", []).append(r["file"])
        if q < 0.9 and r["file"] not in estado.get("revisar", []):
            estado.setdefault("revisar", []).append(r["file"])
        elif r["file"] in estado.get("revisar", []):
            estado["revisar"].remove(r["file"])
        salvar_estado(estado)
        gasto = time.time() - inicio
        print(f"[{n}/{len(pendentes)}] {q:.2f} {r['file']} | {texto} | ouvido: {ouvido} "
              f"| {gasto / n:.1f}s/fala", flush=True)


if __name__ == "__main__":
    sys.exit(main())
