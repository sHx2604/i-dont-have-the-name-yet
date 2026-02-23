export type ElevenLabsTtsConfig = {
  apiKey: string;
  baseUrl?: string;
};

const normalizeBaseUrl = (baseUrl?: string) => {
  const normalized = (baseUrl || "").trim().replace(/\/+$/, "");
  return normalized || "https://api.elevenlabs.io/v1";
};

export const synthesizeElevenLabsTts = async (
  input: string,
  model: string,
  voice: string,
  config: ElevenLabsTtsConfig
) => {
  const apiKey = config.apiKey.trim();
  if (!apiKey) {
    throw new Error("ElevenLabs API key is required");
  }

  const voiceId = voice.trim();
  if (!voiceId) {
    throw new Error("ElevenLabs voice ID is required");
  }

  const modelId = model.trim() || "eleven_multilingual_v2";
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const text = input.trim();
  if (!text) {
    throw new Error("ElevenLabs input text is empty");
  }

  const endpoint =
    `${baseUrl}/text-to-speech/${encodeURIComponent(voiceId)}/stream` +
    "?output_format=mp3_44100_128";
  const response = await fetch(
    endpoint,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      `ElevenLabs TTS failed (${response.status}): ${await response.text()}`
    );
  }

  return response.arrayBuffer();
};
