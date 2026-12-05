"""Portable per-scene edge-tts voiceover + ffmpeg silence-trim + procedural SFX generator.

Usage:
  python generate_audio.py --input scenes.json --out-dir ./public --slug my-short
"""

import argparse
import asyncio
import json
import math
import random
import struct
import subprocess
import wave
from pathlib import Path

import edge_tts

DEFAULT_VOICE = "en-US-BrianNeural"
FALLBACK_VOICE = "en-US-ChristopherNeural"
DEFAULT_RATE = "+18%"


def write_wav(path: Path, samples: list[float], sample_rate: int = 44100) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        frames = bytearray()
        for s in samples:
            clamped = max(-1.0, min(1.0, s))
            frames.extend(struct.pack("<h", int(clamped * 32767)))
        wf.writeframes(bytes(frames))


def generate_sfx(sfx_dir: Path) -> None:
    sr = 44100
    random.seed(42)

    pop_len = int(sr * 0.095)
    pop_samples, phase = [], 0.0
    for i in range(pop_len):
        t = i / sr
        env = math.exp(-t * 42.0) * min(1.0, i / 120.0)
        freq = 180.0 + 360.0 * math.exp(-t * 55.0)
        phase += 2 * math.pi * freq / sr
        pop_samples.append(0.32 * env * math.sin(phase))
    write_wav(sfx_dir / "pop.wav", pop_samples, sr)

    whoosh_len = int(sr * 0.19)
    whoosh_samples, prev, prev2 = [], 0.0, 0.0
    for i in range(whoosh_len):
        u = i / whoosh_len
        env = math.sin(math.pi * u) ** 1.4
        noise = random.uniform(-1.0, 1.0)
        alpha = 0.06 + 0.22 * math.sin(math.pi * u)
        prev = prev + alpha * (noise - prev)
        hp = prev - prev2
        prev2 = prev2 + 0.03 * (prev - prev2)
        whoosh_samples.append(0.38 * env * hp)
    write_wav(sfx_dir / "whoosh.wav", whoosh_samples, sr)

    ding_len = int(sr * 0.24)
    ding_samples = []
    for i in range(ding_len):
        t = i / sr
        env = math.exp(-t * 15.0) * min(1.0, i / 160.0)
        val = 0.65 * math.sin(2 * math.pi * 880 * t) + 0.35 * math.sin(2 * math.pi * 1318.5 * t)
        ding_samples.append(0.18 * env * val)
    write_wav(sfx_dir / "ding.wav", ding_samples, sr)


def probe_duration_sec(mp3_path: Path) -> float:
    res = subprocess.run(["ffmpeg", "-i", str(mp3_path), "-f", "null", "-"], capture_output=True, text=True, check=False)
    for line in res.stderr.splitlines():
        if "Duration:" in line:
            part = line.split("Duration:")[1].split(",")[0].strip()
            h, m, s = part.split(":")
            return int(h) * 3600 + int(m) * 60 + float(s)
    return 3.2


async def synth_scene(text: str, out_mp3: Path, voice: str, rate: str) -> float:
    out_mp3.parent.mkdir(parents=True, exist_ok=True)
    audio_chunks = bytearray()
    for v in (voice, FALLBACK_VOICE):
        try:
            comm = edge_tts.Communicate(text, v, rate=rate)
            audio_chunks = bytearray()
            async for chunk in comm.stream():
                if chunk["type"] == "audio":
                    audio_chunks.extend(chunk["data"])
            if audio_chunks:
                break
        except Exception:
            if v == FALLBACK_VOICE:
                raise

    out_mp3.write_bytes(bytes(audio_chunks))
    trimmed = out_mp3.with_suffix(".trim.mp3")
    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(out_mp3),
            "-af", "silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB,areverse,silenceremove=start_periods=1:start_duration=0:start_threshold=-42dB,areverse",
            str(trimmed),
        ],
        capture_output=True,
        check=False,
    )
    if trimmed.exists() and trimmed.stat().st_size > 1000:
        trimmed.replace(out_mp3)

    return round(max(2.0, probe_duration_sec(out_mp3) + 0.16), 2)


async def run(args: argparse.Namespace) -> None:
    pub = Path(args.out_dir).resolve()
    generate_sfx(pub / "sfx")
    scenes = json.loads(Path(args.input).read_text(encoding="utf-8"))
    manifest = []
    for i, sc in enumerate(scenes):
        rel = f"audio/{args.slug}/scene-{i + 1}.mp3"
        dur = await synth_scene(sc["narration"], pub / rel, args.voice, args.rate)
        manifest.append({"id": sc.get("id", f"scene-{i+1}"), "audioSrc": rel, "durationSec": dur})
        print(f"[{i+1}/{len(scenes)}] {rel} -> {dur}s")

    manifest_path = pub / "audio" / args.slug / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
    print(f"Wrote {manifest_path}")


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--input", required=True, help="JSON list of {id, narration}")
    p.add_argument("--out-dir", default="public", help="Remotion public/ directory")
    p.add_argument("--slug", default="short-01", help="Subfolder name under public/audio/")
    p.add_argument("--voice", default=DEFAULT_VOICE)
    p.add_argument("--rate", default=DEFAULT_RATE)
    asyncio.run(run(p.parse_args()))
