#!/usr/bin/env python3
"""
Deixa a voz sintética mais animada (pedido do usuário): um pouco mais rápida,
um pouco mais aguda e com mais brilho, sem mudar o timbre de uma vez.

- Só mexe nos arquivos 🤖 sintéticos (lista "arquivos" de
  public/audio/sinteticos.json); gravação humana nunca é tocada.
- Cada arquivo é processado uma vez só (lista "animadas"), então pode rodar
  de novo depois de gerar falas novas.
- Usa só o ffmpeg (filtro rubberband): nada sai do computador.

Uso: python3 -I scripts/voz/animar.py   (ou: npm run voz:animar)
"""
import json
import os
import subprocess
import sys
import tempfile

AQUI = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(AQUI, "..", "..", "public", "audio")
SINT = os.path.join(AUDIO, "sinteticos.json")

# Ritmo ×1,08 (a voz foi gerada a 0,92: fica perto do normal), tom +1 semitom,
# brilho em 3,2 kHz e volume normalizado (−16 LUFS), como no gerador.
FILTRO = (
    "rubberband=tempo=1.08:pitch=1.06,"
    "equalizer=f=3200:t=q:w=1:g=2.5,"
    "loudnorm=I=-16:TP=-1.5:LRA=11"
)
VERSAO = "tempo 1,08 · tom 1,06 · brilho +2,5 dB"


def animar(caminho: str) -> None:
    fd, tmp = tempfile.mkstemp(suffix=".mp3", dir=os.path.dirname(caminho))
    os.close(fd)
    try:
        subprocess.run(
            ["ffmpeg", "-loglevel", "error", "-y", "-i", caminho, "-af", FILTRO,
             "-ar", "24000", "-ac", "1", "-b:a", "48k", tmp],
            check=True,
        )
        os.replace(tmp, caminho)
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def main() -> int:
    with open(SINT, encoding="utf-8") as f:
        estado = json.load(f)
    feitas = set(estado.get("animadas", []))
    fila = [a for a in estado.get("arquivos", []) if a not in feitas and os.path.exists(os.path.join(AUDIO, a))]
    print(f"{len(fila)} fala(s) para animar")
    for i, a in enumerate(fila, 1):
        animar(os.path.join(AUDIO, a))
        feitas.add(a)
        if i % 50 == 0 or i == len(fila):
            estado["animadas"] = sorted(feitas)
            estado["animacao"] = VERSAO
            with open(SINT, "w", encoding="utf-8") as f:
                json.dump(estado, f, ensure_ascii=False, indent=1)
            print(f"  {i}/{len(fila)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
