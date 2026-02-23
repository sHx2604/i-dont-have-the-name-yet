import { wait } from "@/utils/wait";
import { synthesizeVoiceApi } from "../voices/koeiromapSynthesizeVoice";
import { Viewer } from "../vrmViewer/viewer";
import {
  ComfyUiTtsTalk,
  ElevenLabsTtsTalk,
  KoeiromapTalk,
  KokoroTtsTalk,
  OpenAiCompatibleTtsTalk,
  Screenplay,
  SoVitsTtsTalk,
  VoiceEngine,
} from "./messages";
import { kokoroTts } from "../voices/kokoroTts";
import { synthesizeOpenAiCompatibleTts } from "../voices/openAiCompatibleTts";
import { synthesizeComfyUiTts } from "../voices/comfyUiTts";
import { synthesizeSoVitsTts } from "../voices/soVitsTts";
import { synthesizeElevenLabsTts } from "../voices/elevenLabsTts";

type SpeakRuntimeConfig = {
  koeiromapApiKey: string;
  openAiCompatibleTtsApiKey: string;
  openAiCompatibleTtsBaseUrl: string;
  elevenLabsApiKey: string;
  comfyUiBaseUrl: string;
  comfyUiWorkflowJson: string;
  soVitsBaseUrl: string;
};

const MAX_AUDIO_CACHE_SIZE = 128;

const createSpeakCharacter = () => {
  let lastTime = 0;
  let prevFetchPromise: Promise<unknown> = Promise.resolve();
  let prevSpeakPromise: Promise<unknown> = Promise.resolve();
  const audioCache = new Map<string, ArrayBuffer>();

  const rememberAudio = (key: string, buffer: ArrayBuffer) => {
    if (audioCache.has(key)) {
      audioCache.delete(key);
    }
    audioCache.set(key, buffer);

    if (audioCache.size > MAX_AUDIO_CACHE_SIZE) {
      const oldest = audioCache.keys().next().value;
      if (oldest) {
        audioCache.delete(oldest);
      }
    }
  };

  const getAudioFromCache = (key: string) => {
    const cached = audioCache.get(key);
    if (!cached) {
      return null;
    }

    // clone to keep cached buffer immutable for future consumers
    return cached.slice(0);
  };

  const continuousFetchAudio = (
    screenplay: Screenplay,
    viewer: Viewer,
    fetchInterval: number,
    fetchAudio: () => Promise<ArrayBuffer>,
    onStart?: () => void,
    onComplete?: () => void
  ) => {
    const fetchPromise = prevFetchPromise.then(async () => {
      const now = Date.now();
      if (now - lastTime < fetchInterval) {
        await wait(fetchInterval - (now - lastTime));
      }

      const buffer = await fetchAudio().catch((error) => {
        console.error(
          `[TTS] Failed for engine "${screenplay.talk.voiceEngine}"`,
          error
        );
        return null;
      });
      lastTime = Date.now();
      return buffer;
    });

    prevFetchPromise = fetchPromise;
    prevSpeakPromise = Promise.all([fetchPromise, prevSpeakPromise]).then(
      ([audioBuffer]) => {
        onStart?.();
        if (!audioBuffer) {
          return;
        }
        return viewer.model?.speak(audioBuffer, screenplay);
      }
    );
    prevSpeakPromise.then(() => {
      onComplete?.();
    });
  };

  const getFunctionToFetchKoeiromapAudio =
    (talk: KoeiromapTalk, apiKey: string) => async (): Promise<ArrayBuffer> => {
      const cacheKey = [
        "koeiromap",
        talk.style,
        talk.speakerX,
        talk.speakerY,
        talk.message,
      ].join("|");

      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const ttsVoice = await synthesizeVoiceApi(
        talk.message,
        talk.speakerX,
        talk.speakerY,
        talk.style,
        apiKey
      );
      const url = ttsVoice.audio;

      if (!url) {
        throw new Error("Failed to synthesize Koeiromap voice");
      }

      const response = await fetch(url);
      const buffer = await response.arrayBuffer();
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const getFunctionToFetchKokoroTtsAudio =
    (talk: KokoroTtsTalk) => async (): Promise<ArrayBuffer> => {
      const cacheKey = ["kokoro", talk.voiceName, talk.message].join("|");
      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const buffer = await kokoroTts.generate(talk);
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const getFunctionToFetchProviderAudio =
    (talk: OpenAiCompatibleTtsTalk, config: SpeakRuntimeConfig) =>
    async (): Promise<ArrayBuffer> => {
      const cacheKey = [
        "provider",
        config.openAiCompatibleTtsBaseUrl,
        talk.model,
        talk.voice,
        talk.message,
      ].join("|");

      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const buffer = await synthesizeOpenAiCompatibleTts(
        talk.message,
        talk.model,
        talk.voice,
        {
          apiKey: config.openAiCompatibleTtsApiKey,
          baseUrl: config.openAiCompatibleTtsBaseUrl,
        }
      );
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const getFunctionToFetchComfyUiAudio =
    (talk: ComfyUiTtsTalk, config: SpeakRuntimeConfig) =>
    async (): Promise<ArrayBuffer> => {
      const cacheKey = [
        "comfyui",
        config.comfyUiBaseUrl,
        config.comfyUiWorkflowJson,
        talk.voice,
        talk.message,
      ].join("|");

      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const buffer = await synthesizeComfyUiTts(talk.message, talk.voice, {
        baseUrl: config.comfyUiBaseUrl,
        workflowJson: config.comfyUiWorkflowJson,
      });
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const getFunctionToFetchElevenLabsAudio =
    (talk: ElevenLabsTtsTalk, config: SpeakRuntimeConfig) =>
    async (): Promise<ArrayBuffer> => {
      const cacheKey = [
        "elevenlabs",
        talk.model,
        talk.voice,
        talk.message,
      ].join("|");

      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const buffer = await synthesizeElevenLabsTts(
        talk.message,
        talk.model,
        talk.voice,
        {
          apiKey: config.elevenLabsApiKey,
        }
      );
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const getFunctionToFetchSoVitsAudio =
    (talk: SoVitsTtsTalk, config: SpeakRuntimeConfig) =>
    async (): Promise<ArrayBuffer> => {
      const cacheKey = [
        "sovits",
        config.soVitsBaseUrl,
        talk.voice,
        talk.edgeVoice,
        talk.speed,
        talk.message,
      ].join("|");

      const cached = getAudioFromCache(cacheKey);
      if (cached) {
        return cached;
      }

      const buffer = await synthesizeSoVitsTts(talk.message, {
        baseUrl: config.soVitsBaseUrl,
        voice: talk.voice,
        edgeVoice: talk.edgeVoice,
        speed: talk.speed,
      });
      rememberAudio(cacheKey, buffer);
      return buffer.slice(0);
    };

  const load = async (voiceEngine: VoiceEngine): Promise<void> => {
    if (voiceEngine === "Kokoro TTS") {
      await kokoroTts.load();
    }
  };

  const speak = (
    screenplay: Screenplay,
    viewer: Viewer,
    config: SpeakRuntimeConfig,
    onStart?: () => void,
    onComplete?: () => void
  ) => {
    const talk = screenplay.talk;
    switch (talk.voiceEngine) {
      case "Koeiromap":
        continuousFetchAudio(
          screenplay,
          viewer,
          1000,
          getFunctionToFetchKoeiromapAudio(talk, config.koeiromapApiKey),
          onStart,
          onComplete
        );
        break;
      case "Kokoro TTS":
        continuousFetchAudio(
          screenplay,
          viewer,
          0,
          getFunctionToFetchKokoroTtsAudio(talk),
          onStart,
          onComplete
        );
        break;
      case "OpenAI Compatible TTS":
        continuousFetchAudio(
          screenplay,
          viewer,
          0,
          getFunctionToFetchProviderAudio(talk, config),
          onStart,
          onComplete
        );
        break;
      case "ComfyUI TTS":
        continuousFetchAudio(
          screenplay,
          viewer,
          0,
          getFunctionToFetchComfyUiAudio(talk, config),
          onStart,
          onComplete
        );
        break;
      case "ElevenLabs TTS":
        continuousFetchAudio(
          screenplay,
          viewer,
          0,
          getFunctionToFetchElevenLabsAudio(talk, config),
          onStart,
          onComplete
        );
        break;
      case "SoVITS TTS":
        continuousFetchAudio(
          screenplay,
          viewer,
          0,
          getFunctionToFetchSoVitsAudio(talk, config),
          onStart,
          onComplete
        );
        break;
      default:
        throw Error("Selected voice engine is not supported");
    }
  };

  return {
    load,
    speak,
  };
};

export const speakCharacter = createSpeakCharacter();
