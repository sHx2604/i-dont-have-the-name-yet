import { VRMExpressionPresetName } from "@pixiv/three-vrm";
import { KoeiroParam } from "../constants/koeiroParam";

export type Message = {
  role: "assistant" | "system" | "user";
  content: string;
};

export const voiceEngines = [
  "SoVITS TTS",
  "Kokoro TTS",
  "Koeiromap",
  "OpenAI Compatible TTS",
  "ElevenLabs TTS",
  "ComfyUI TTS",
] as const;

export type VoiceEngine = (typeof voiceEngines)[number];
export const DEFAULT_VOICE_ENGINE: VoiceEngine = "SoVITS TTS";

export const DEFAULT_KOKORO_TTS_VOICE_NAME = "af_heart";
export const DEFAULT_PROVIDER_TTS_MODEL = "tts-1";
export const DEFAULT_PROVIDER_TTS_VOICE = "alloy";
export const DEFAULT_ELEVENLABS_TTS_MODEL = "eleven_flash_v2_5";
export const DEFAULT_ELEVENLABS_TTS_VOICE = "fUesUKVrbYRcEnWoLXet";
export const DEFAULT_COMFYUI_TTS_VOICE = "default";
export const DEFAULT_SOVITS_TTS_VOICE = "jokowi";
export const DEFAULT_SOVITS_EDGE_VOICE = "id-ID-ArdiNeural-Male";
export const DEFAULT_SOVITS_SPEED = 0;
export const SOVITS_TTS_VOICE_OPTIONS = ["jokowi", "prabowo"] as const;
export const SOVITS_EDGE_VOICE_OPTIONS = [
  "id-ID-ArdiNeural-Male",
  "id-ID-GadisNeural-Female",
] as const;

const _koeiromapTalkStyles = [
  "talk",
  "happy",
  "sad",
  "angry",
  "fear",
  "surprised",
] as const;
export type KoeiromapTalkStyle = (typeof _koeiromapTalkStyles)[number];

export type KoeiromapTalk = {
  voiceEngine: "Koeiromap";
  style: KoeiromapTalkStyle;
  speakerX: number;
  speakerY: number;
  message: string;
};

export type KokoroTtsTalk = {
  voiceEngine: "Kokoro TTS";
  voiceName: string;
  message: string;
};

export type OpenAiCompatibleTtsTalk = {
  voiceEngine: "OpenAI Compatible TTS";
  model: string;
  voice: string;
  message: string;
};

export type ComfyUiTtsTalk = {
  voiceEngine: "ComfyUI TTS";
  voice: string;
  message: string;
};

export type ElevenLabsTtsTalk = {
  voiceEngine: "ElevenLabs TTS";
  model: string;
  voice: string;
  message: string;
};

export type SoVitsTtsTalk = {
  voiceEngine: "SoVITS TTS";
  voice: string;
  edgeVoice: string;
  speed: number;
  message: string;
};

export type Talk =
  | KoeiromapTalk
  | KokoroTtsTalk
  | OpenAiCompatibleTtsTalk
  | ElevenLabsTtsTalk
  | ComfyUiTtsTalk
  | SoVitsTtsTalk;

const emotions = ["neutral", "happy", "angry", "sad", "relaxed"] as const;
type EmotionType = (typeof emotions)[number] & VRMExpressionPresetName;

export type Screenplay = {
  expression: EmotionType;
  talk: Talk;
};

export type ScreenplayOptions = {
  kokoroVoiceName?: string;
  providerTtsModel?: string;
  providerTtsVoice?: string;
  elevenLabsTtsModel?: string;
  elevenLabsTtsVoice?: string;
  comfyUiVoice?: string;
  soVitsVoice?: string;
  soVitsEdgeVoice?: string;
  soVitsSpeed?: number;
};

export const splitSentence = (text: string): string[] => {
  const splitMessages = text.split(/(?<=[。．！？\n])/g);
  return splitMessages.filter((msg) => msg !== "");
};

export const textsToScreenplay = (
  voiceEngine: VoiceEngine,
  texts: string[],
  koeiroParam: KoeiroParam,
  options: ScreenplayOptions = {}
): Screenplay[] => {
  const screenplays: Screenplay[] = [];
  let prevExpression: EmotionType = "neutral";

  for (const text of texts) {
    const match = text.match(/\[(.*?)\]/);
    const tag = (match && match[1]) || prevExpression;
    const message = text.replace(/\[(.*?)\]/g, "");

    let expression: EmotionType = prevExpression;
    if (emotions.includes(tag as EmotionType)) {
      expression = tag as EmotionType;
      prevExpression = expression;
    }

    switch (voiceEngine) {
      case "SoVITS TTS":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            voice: options.soVitsVoice || DEFAULT_SOVITS_TTS_VOICE,
            edgeVoice: options.soVitsEdgeVoice || DEFAULT_SOVITS_EDGE_VOICE,
            speed: options.soVitsSpeed ?? DEFAULT_SOVITS_SPEED,
            message,
          },
        });
        break;
      case "Koeiromap":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            style: emotionToTalkStyle(expression),
            speakerX: koeiroParam.speakerX,
            speakerY: koeiroParam.speakerY,
            message,
          },
        });
        break;
      case "Kokoro TTS":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            voiceName: options.kokoroVoiceName || DEFAULT_KOKORO_TTS_VOICE_NAME,
            message,
          },
        });
        break;
      case "OpenAI Compatible TTS":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            model: options.providerTtsModel || DEFAULT_PROVIDER_TTS_MODEL,
            voice: options.providerTtsVoice || DEFAULT_PROVIDER_TTS_VOICE,
            message,
          },
        });
        break;
      case "ElevenLabs TTS":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            model:
              options.elevenLabsTtsModel || DEFAULT_ELEVENLABS_TTS_MODEL,
            voice:
              options.elevenLabsTtsVoice || DEFAULT_ELEVENLABS_TTS_VOICE,
            message,
          },
        });
        break;
      case "ComfyUI TTS":
        screenplays.push({
          expression,
          talk: {
            voiceEngine,
            voice: options.comfyUiVoice || DEFAULT_COMFYUI_TTS_VOICE,
            message,
          },
        });
        break;
      default:
        throw Error("Selected voice engine is not supported");
    }
  }

  return screenplays;
};

const emotionToTalkStyle = (emotion: EmotionType): KoeiromapTalkStyle => {
  switch (emotion) {
    case "angry":
      return "angry";
    case "happy":
      return "happy";
    case "sad":
      return "sad";
    default:
      return "talk";
  }
};
