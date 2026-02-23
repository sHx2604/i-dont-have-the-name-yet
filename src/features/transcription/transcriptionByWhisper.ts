import { useCallback, useRef } from "react";

export type WhisperSttConfig = {
  baseUrl: string;
  model: string;
  language: string;
};

export const DEFAULT_WHISPER_STT_BASE_URL = "http://127.0.0.1:8000/v1";
export const DEFAULT_WHISPER_STT_MODEL = "small";
export const DEFAULT_WHISPER_STT_LANGUAGE = "auto";

type TranscriptionErrorCode =
  | "unsupported"
  | "permission-denied"
  | "audio-capture"
  | "request-failed"
  | "aborted"
  | "unknown";

export class TranscriptionError extends Error {
  public readonly code: TranscriptionErrorCode;

  constructor(code: TranscriptionErrorCode, message?: string) {
    super(message ?? code);
    this.code = code;
    this.name = "TranscriptionError";
  }
}

const normalizeBaseUrl = (baseUrl: string) => {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return trimmed || DEFAULT_WHISPER_STT_BASE_URL;
};

export const useTranscriptionByWhisper = () => {
  const configRef = useRef<WhisperSttConfig>({
    baseUrl: DEFAULT_WHISPER_STT_BASE_URL,
    model: DEFAULT_WHISPER_STT_MODEL,
    language: DEFAULT_WHISPER_STT_LANGUAGE,
  });
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const resolveRef = useRef<((text: string) => void) | null>(null);
  const rejectRef = useRef<((reason?: unknown) => void) | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);

  const clearPending = () => {
    resolveRef.current = null;
    rejectRef.current = null;
    mediaRecorderRef.current = null;
    chunksRef.current = [];
  };

  const load = useCallback(async () => {
    // Whisper STT does not need model preload in browser side.
    return;
  }, []);

  const setConfig = useCallback((nextConfig: WhisperSttConfig) => {
    configRef.current = {
      ...nextConfig,
      baseUrl: normalizeBaseUrl(nextConfig.baseUrl),
      model: nextConfig.model.trim() || DEFAULT_WHISPER_STT_MODEL,
      language: nextConfig.language.trim() || DEFAULT_WHISPER_STT_LANGUAGE,
    };
  }, []);

  const transcribeByWhisperApi = useCallback(async (blob: Blob) => {
    const { baseUrl, model, language } = configRef.current;
    const formData = new FormData();
    formData.append("file", blob, "recording.webm");
    formData.append("model", model);
    if (language !== "auto") {
      formData.append("language", language);
    }

    const response = await fetch(`${normalizeBaseUrl(baseUrl)}/audio/transcriptions`, {
      method: "POST",
      body: formData,
    }).catch((error) => {
      throw new TranscriptionError("request-failed", String(error));
    });

    if (!response.ok) {
      const reason = await response.text().catch(() => "");
      throw new TranscriptionError(
        "request-failed",
        `Whisper request failed (${response.status}): ${reason || "unknown error"}`
      );
    }

    const payload = await response.json().catch(() => null);
    const text =
      (typeof payload?.text === "string" && payload.text) ||
      (typeof payload === "string" && payload) ||
      "";
    return text.trim();
  }, []);

  const transcribe = useCallback(async () => {
    if (!window.MediaRecorder) {
      throw new TranscriptionError(
        "unsupported",
        "MediaRecorder is not supported in this browser."
      );
    }

    if (!mediaStreamRef.current) {
      try {
        mediaStreamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
      } catch {
        throw new TranscriptionError(
          "permission-denied",
          "Microphone permission denied."
        );
      }
    }

    const stream = mediaStreamRef.current;
    if (!stream) {
      throw new TranscriptionError("audio-capture", "No microphone available.");
    }

    chunksRef.current = [];
    const recorder = new MediaRecorder(stream);
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunksRef.current.push(event.data);
      }
    };

    return await new Promise<string>((resolve, reject) => {
      resolveRef.current = resolve;
      rejectRef.current = reject;

      recorder.onstop = async () => {
        try {
          const blob = new Blob(chunksRef.current, {
            type: recorder.mimeType || "audio/webm",
          });
          if (blob.size === 0) {
            resolve("");
            clearPending();
            return;
          }

          const transcription = await transcribeByWhisperApi(blob);
          resolve(transcription);
          clearPending();
        } catch (error) {
          reject(error);
          clearPending();
        }
      };

      recorder.onerror = () => {
        reject(new TranscriptionError("unknown", "Failed to record audio."));
        clearPending();
      };

      try {
        recorder.start();
      } catch {
        reject(new TranscriptionError("aborted", "Unable to start recording."));
        clearPending();
      }
    });
  }, [transcribeByWhisperApi]);

  const stopTranscribing = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) {
      if (resolveRef.current) {
        resolveRef.current("");
      }
      clearPending();
      return;
    }

    if (recorder.state === "inactive") {
      return;
    }

    recorder.stop();
  }, []);

  return { load, transcribe, stopTranscribing, setConfig };
};
