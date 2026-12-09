# Local, free TTS for the video factory: VieNeu-TTS (VI) and Kokoro (EN). No accounts or keys.
FROM pytorch/pytorch:2.6.0-cuda12.4-cudnn9-runtime
RUN apt-get update && apt-get install -y --no-install-recommends espeak-ng ffmpeg git libsndfile1 && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir vieneu kokoro soundfile
ENV HF_HOME=/cache/hf XDG_CACHE_HOME=/cache
WORKDIR /work
