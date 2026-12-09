# Whisper (GPU) + TTS SDK for the video factory. Remotion is NOT here.
FROM pytorch/pytorch:2.5.1-cuda12.4-cudnn9-runtime
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg && rm -rf /var/lib/apt/lists/*
RUN pip install --no-cache-dir openai-whisper elevenlabs
ENV XDG_CACHE_HOME=/cache
WORKDIR /work
