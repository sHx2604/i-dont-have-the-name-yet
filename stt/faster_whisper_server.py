from __future__ import annotations

import os
import tempfile
from functools import lru_cache
from typing import Optional, Tuple

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from faster_whisper import WhisperModel
import uvicorn


DEFAULT_MODEL = os.getenv("WHISPER_MODEL", "small")
DEFAULT_DEVICE = os.getenv("WHISPER_DEVICE", "auto")
DEFAULT_COMPUTE_TYPE = os.getenv("WHISPER_COMPUTE_TYPE", "int8")
DEFAULT_HOST = os.getenv("WHISPER_HOST", "127.0.0.1")
DEFAULT_PORT = int(os.getenv("WHISPER_PORT", "8000"))

app = FastAPI(title="Local Faster-Whisper STT API")


@lru_cache(maxsize=8)
def get_model(model_name: str, device: str, compute_type: str) -> WhisperModel:
  return WhisperModel(model_name, device=device, compute_type=compute_type)


def decode_with_whisper(
  audio_path: str,
  model_name: str,
  language: Optional[str],
  prompt: Optional[str],
) -> Tuple[str, str]:
  model = get_model(model_name, DEFAULT_DEVICE, DEFAULT_COMPUTE_TYPE)
  segments, info = model.transcribe(
    audio_path,
    language=language,
    initial_prompt=prompt,
    vad_filter=True,
    beam_size=5,
    condition_on_previous_text=False,
  )
  text = "".join(segment.text for segment in segments).strip()
  detected_language = info.language if info and info.language else language or "unknown"
  return text, detected_language


@app.post("/v1/audio/transcriptions")
async def transcriptions(
  file: UploadFile = File(...),
  model: str = Form(DEFAULT_MODEL),
  language: Optional[str] = Form(None),
  prompt: Optional[str] = Form(None),
):
  if not file.filename:
    raise HTTPException(status_code=400, detail="No file uploaded.")

  suffix = os.path.splitext(file.filename)[1] or ".webm"

  with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
    temp_path = tmp.name
    try:
      content = await file.read()
      if not content:
        raise HTTPException(status_code=400, detail="Uploaded audio is empty.")
      tmp.write(content)
    finally:
      await file.close()

  try:
    text, detected_language = decode_with_whisper(
      temp_path,
      model_name=model.strip() or DEFAULT_MODEL,
      language=(language or "").strip() or None,
      prompt=(prompt or "").strip() or None,
    )
  except Exception as exc:
    raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}") from exc
  finally:
    try:
      os.remove(temp_path)
    except OSError:
      pass

  return {"text": text, "language": detected_language}


if __name__ == "__main__":
  uvicorn.run(
    "faster_whisper_server:app",
    host=DEFAULT_HOST,
    port=DEFAULT_PORT,
    reload=False,
  )
