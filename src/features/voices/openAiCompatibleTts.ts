export type OpenAiCompatibleTtsConfig = {
  baseUrl: string;
  apiKey: string;
};

const normalizeBaseUrl = (baseUrl: string) => {
  const normalized = baseUrl.trim().replace(/\/+$/, "");
  return normalized || "http://localhost:1234/v1";
};

export const synthesizeOpenAiCompatibleTts = async (
  input: string,
  model: string,
  voice: string,
  config: OpenAiCompatibleTtsConfig
) => {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (config.apiKey.trim()) {
    headers.Authorization = `Bearer ${config.apiKey.trim()}`;
  }

  const response = await fetch(`${baseUrl}/audio/speech`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: model.trim() || "tts-1",
      voice: voice.trim() || "alloy",
      input,
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    throw new Error(
      `OpenAI compatible TTS failed (${response.status}): ${await response.text()}`
    );
  }

  return response.arrayBuffer();
};
