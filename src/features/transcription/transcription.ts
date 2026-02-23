import { useCallback } from "react";
import {
  DEFAULT_WHISPER_STT_BASE_URL,
  DEFAULT_WHISPER_STT_LANGUAGE,
  DEFAULT_WHISPER_STT_MODEL,
  WhisperSttConfig,
  useTranscriptionByWhisper,
} from "./transcriptionByWhisper";

export const TRANSCRIPTION_LANGUAGES = ["auto", "id", "en", "ja"] as const;
export type TranscriptionLanguage = (typeof TRANSCRIPTION_LANGUAGES)[number];
export const DEFAULT_TRANSCRIPTION_LANGUAGE: TranscriptionLanguage =
  DEFAULT_WHISPER_STT_LANGUAGE;

export const DEFAULT_TRANSCRIPTION_BASE_URL = DEFAULT_WHISPER_STT_BASE_URL;
export const DEFAULT_TRANSCRIPTION_MODEL = DEFAULT_WHISPER_STT_MODEL;

export const useTranscription = () => {
  const {
    load: loadWhisper,
    transcribe: transcribeByWhisper,
    stopTranscribing: stopWhisper,
    setConfig,
  } = useTranscriptionByWhisper();

  const load = useCallback(async () => {
    await loadWhisper();
  }, [loadWhisper]);

  const transcribe = useCallback(async () => {
    return await transcribeByWhisper();
  }, [transcribeByWhisper]);

  const stopTranscribing = useCallback(() => {
    stopWhisper();
  }, [stopWhisper]);

  const updateConfig = useCallback(
    (config: WhisperSttConfig) => {
      setConfig(config);
    },
    [setConfig]
  );

  return { load, transcribe, stopTranscribing, updateConfig };
};
