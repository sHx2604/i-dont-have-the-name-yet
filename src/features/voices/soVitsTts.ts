type SoVitsTtsConfig = {
  baseUrl: string;
  voice: string;
  edgeVoice: string;
  speed: number;
  f0UpKey?: number;
  f0Method?: "pm" | "rmvpe";
  indexRate?: number;
  protect?: number;
};

const normalizeBaseUrl = (baseUrl: string) => {
  const normalized = baseUrl.trim().replace(/\/+$/, "");
  return normalized || "http://127.0.0.1:7860";
};

const isHttpUrl = (value: string) => /^https?:\/\//i.test(value);

const resolveAudioUrlCandidates = (baseUrl: string, audioRef: string) => {
  if (isHttpUrl(audioRef)) {
    return [audioRef];
  }

  const cleanRef = audioRef.trim();
  const withoutLeadingSlash = cleanRef.replace(/^\/+/, "");
  const encodedRef = encodeURIComponent(cleanRef);

  return [
    `${baseUrl}/${withoutLeadingSlash}`,
    `${baseUrl}/file=${cleanRef}`,
    `${baseUrl}/file/${withoutLeadingSlash}`,
    `${baseUrl}/gradio_api/file=${cleanRef}`,
    `${baseUrl}/file=${encodedRef}`,
    `${baseUrl}/gradio_api/file=${encodedRef}`,
  ];
};

const extractAudioRef = (value: unknown): string | null => {
  if (typeof value === "string") {
    return value;
  }

  if (!value || typeof value !== "object") {
    return null;
  }

  const asRecord = value as Record<string, unknown>;
  if (typeof asRecord.url === "string") {
    return asRecord.url;
  }
  if (typeof asRecord.name === "string") {
    return asRecord.name;
  }
  if (
    asRecord.path &&
    typeof asRecord.path === "object" &&
    typeof (asRecord.path as Record<string, unknown>).url === "string"
  ) {
    return (asRecord.path as Record<string, string>).url;
  }

  return null;
};

const runPredict = async (url: string, body: Record<string, unknown>) => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
};

export const synthesizeSoVitsTts = async (text: string, config: SoVitsTtsConfig) => {
  const baseUrl = normalizeBaseUrl(config.baseUrl);
  const requestData = [
    config.voice,
    config.speed,
    text,
    config.edgeVoice,
    config.f0UpKey ?? 2,
    config.f0Method ?? "rmvpe",
    config.indexRate ?? 0.5,
    config.protect ?? 0.33,
  ];

  let payload: any = null;
  try {
    payload = await runPredict(`${baseUrl}/run/predict`, {
      fn_index: 0,
      data: requestData,
    });
  } catch {
    payload = await runPredict(`${baseUrl}/api/predict`, {
      fn_index: 0,
      data: requestData,
    });
  }

  const data = payload?.data;
  if (!Array.isArray(data) || data.length < 3) {
    throw new Error("Output SoVITS tidak valid");
  }

  const audioRef = extractAudioRef(data[2]);
  if (!audioRef) {
    throw new Error("SoVITS tidak mengembalikan audio hasil konversi");
  }

  const candidates = resolveAudioUrlCandidates(baseUrl, audioRef);
  for (const candidateUrl of candidates) {
    const audioResponse = await fetch(candidateUrl).catch(() => null);
    if (audioResponse && audioResponse.ok) {
      return audioResponse.arrayBuffer();
    }
  }

  throw new Error("Gagal mengambil audio hasil SoVITS");
};
