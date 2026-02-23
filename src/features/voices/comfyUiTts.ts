type ComfyUiTtsConfig = {
  baseUrl: string;
  workflowJson: string;
  pollIntervalMs?: number;
  timeoutMs?: number;
};

const normalizeBaseUrl = (baseUrl: string) => {
  const normalized = baseUrl.trim().replace(/\/+$/, "");
  return normalized || "http://127.0.0.1:8188";
};

const replacePlaceholders = (
  value: unknown,
  replacements: Record<string, string>
): unknown => {
  if (typeof value === "string") {
    let result = value;
    for (const [key, replacement] of Object.entries(replacements)) {
      result = result.replaceAll(`{{${key}}}`, replacement);
    }
    return result;
  }

  if (Array.isArray(value)) {
    return value.map((item) => replacePlaceholders(item, replacements));
  }

  if (value && typeof value === "object") {
    const output: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      output[k] = replacePlaceholders(v, replacements);
    }
    return output;
  }

  return value;
};

const findAudioOutput = (history: any) => {
  const outputs = history?.outputs;
  if (!outputs || typeof outputs !== "object") {
    return null;
  }

  for (const nodeOutput of Object.values(outputs)) {
    if (!nodeOutput || typeof nodeOutput !== "object") {
      continue;
    }

    const audioList = (nodeOutput as any).audio;
    if (Array.isArray(audioList) && audioList.length > 0) {
      const first = audioList[0];
      if (first?.filename) {
        return {
          filename: String(first.filename),
          subfolder: String(first.subfolder || ""),
          type: String(first.type || "output"),
        };
      }
    }
  }

  return null;
};

export const synthesizeComfyUiTts = async (
  text: string,
  voice: string,
  config: ComfyUiTtsConfig
) => {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const pollIntervalMs = config.pollIntervalMs ?? 750;
  const timeoutMs = config.timeoutMs ?? 60000;

  let workflow: unknown;
  try {
    workflow = JSON.parse(config.workflowJson);
  } catch {
    throw new Error("ComfyUI workflow JSON tidak valid");
  }

  const prompt = replacePlaceholders(workflow, {
    text,
    voice,
  });

  const promptResponse = await fetch(`${baseUrl}/prompt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt }),
  });

  if (!promptResponse.ok) {
    throw new Error(
      `ComfyUI prompt request failed (${promptResponse.status}): ${await promptResponse.text()}`
    );
  }

  const promptJson = await promptResponse.json();
  const promptId = promptJson?.prompt_id;
  if (!promptId) {
    throw new Error("ComfyUI tidak mengembalikan prompt_id");
  }

  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const historyResponse = await fetch(`${baseUrl}/history/${promptId}`);
    if (historyResponse.ok) {
      const historyJson = await historyResponse.json();
      const runHistory = historyJson?.[promptId];
      const audio = findAudioOutput(runHistory);
      if (audio) {
        const viewUrl = new URL(`${baseUrl}/view`);
        viewUrl.searchParams.set("filename", audio.filename);
        viewUrl.searchParams.set("subfolder", audio.subfolder);
        viewUrl.searchParams.set("type", audio.type);

        const audioResponse = await fetch(viewUrl.toString());
        if (!audioResponse.ok) {
          throw new Error("Gagal mengambil audio output dari ComfyUI");
        }

        return audioResponse.arrayBuffer();
      }
    }

    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }

  throw new Error("Timeout menunggu output audio dari ComfyUI");
};
