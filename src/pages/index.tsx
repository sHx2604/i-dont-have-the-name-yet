import { useCallback, useContext, useEffect, useRef, useState } from "react";
import VrmViewer from "@/components/vrmViewer";
import { ViewerContext } from "@/features/vrmViewer/viewerContext";
import {
  Message,
  textsToScreenplay,
  DEFAULT_VOICE_ENGINE,
  Screenplay,
  VoiceEngine,
  DEFAULT_KOKORO_TTS_VOICE_NAME,
  DEFAULT_PROVIDER_TTS_MODEL,
  DEFAULT_PROVIDER_TTS_VOICE,
  DEFAULT_COMFYUI_TTS_VOICE,
  DEFAULT_ELEVENLABS_TTS_MODEL,
  DEFAULT_ELEVENLABS_TTS_VOICE,
  DEFAULT_SOVITS_EDGE_VOICE,
  DEFAULT_SOVITS_SPEED,
  DEFAULT_SOVITS_TTS_VOICE,
} from "@/features/messages/messages";
import { speakCharacter } from "@/features/messages/speakCharacter";
import { MessageInputContainer } from "@/components/messageInputContainer";
import {
  SYSTEM_PROMPT,
  SYSTEM_PROMPT_VERSION,
} from "@/features/constants/systemPromptConstants";
import { KoeiroParam, DEFAULT_PARAM } from "@/features/constants/koeiroParam";
import { Introduction } from "@/components/introduction";
import { Menu } from "@/components/menu";
import { GitHubLink } from "@/components/githubLink";
import { Meta } from "@/components/meta";
import { DEFAULT_CHAT_ENGINE, useChat } from "@/features/chat/chat";
import {
  DEFAULT_TRANSCRIPTION_BASE_URL,
  DEFAULT_TRANSCRIPTION_LANGUAGE,
  DEFAULT_TRANSCRIPTION_MODEL,
  TRANSCRIPTION_LANGUAGES,
  TranscriptionLanguage,
  useTranscription,
} from "@/features/transcription/transcription";
import { sanitizeAssistantOutput } from "@/utils/sanitizeAssistantOutput";
import {
  ANIMATION_STYLE_MODES,
  AnimationStyleMode,
  DEFAULT_ANIMATION_STYLE_MODE,
} from "@/features/vrmViewer/animationContextConfig";
import {
  AdvancedChatConfig,
  buildMessageLogWithRag,
  buildRagContext,
  ChatImageAttachment,
} from "@/features/chat/advancedFeatures";

const DEFAULT_LM_STUDIO_BASE_URL = "http://localhost:1234/v1";
const DEFAULT_LM_STUDIO_MODEL = "local-model";
const DEFAULT_VRM_MODEL = "./AvatarSample_B.vrm";
const DEFAULT_PROVIDER_TTS_BASE_URL = "http://localhost:1234/v1";
const DEFAULT_COMFYUI_BASE_URL = "http://127.0.0.1:8188";
const DEFAULT_SOVITS_BASE_URL = "http://127.0.0.1:7860";
const DEFAULT_RAG_TOP_K = 3;
const DEFAULT_COMFYUI_WORKFLOW_JSON = JSON.stringify(
  {
    // Replace this with your own ComfyUI TTS workflow and keep placeholders.
    // "{{text}}" and "{{voice}}" will be replaced at runtime.
  },
  null,
  2
);

const extractYoutubeUrlFromPrompt = (text: string): string | null => {
  const normalized = text.trim();
  if (!normalized) {
    return null;
  }

  if (!/(youtube|youtu\.be)/i.test(normalized)) {
    return null;
  }

  const queryPatterns = [
    /(?:putar(?:kan)?|play)\s+(?:video\s+)?(.+)/i,
    /(?:cari(?:kan)?|search)\s+(.+?)\s+(?:di\s+)?youtube/i,
    /youtube\s+(?:tentang|about)\s+(.+)/i,
  ];

  for (const pattern of queryPatterns) {
    const match = normalized.match(pattern);
    const query = match?.[1]?.trim();
    if (query) {
      return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
    }
  }

  return "https://www.youtube.com";
};

export default function Home() {
  const { viewer } = useContext(ViewerContext);

  const [loadingRequired, setLoadingRequired] = useState(true);
  const [whisperSttBaseUrl, setWhisperSttBaseUrl] = useState(
    DEFAULT_TRANSCRIPTION_BASE_URL
  );
  const [whisperSttModel, setWhisperSttModel] = useState(
    DEFAULT_TRANSCRIPTION_MODEL
  );
  const [transcriptionLanguage, setTranscriptionLanguage] =
    useState<TranscriptionLanguage>(DEFAULT_TRANSCRIPTION_LANGUAGE);
  const [animationStyleMode, setAnimationStyleMode] = useState<AnimationStyleMode>(
    DEFAULT_ANIMATION_STYLE_MODE
  );
  const [rememberApiKeys, setRememberApiKeys] = useState(false);
  const [ragEnabled, setRagEnabled] = useState(false);
  const [ragKnowledgeBase, setRagKnowledgeBase] = useState("");
  const [ragTopK, setRagTopK] = useState(DEFAULT_RAG_TOP_K);
  const [visionEnabled, setVisionEnabled] = useState(false);
  const [toolCallingEnabled, setToolCallingEnabled] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(false);
  const [webSearchBaseUrl, setWebSearchBaseUrl] = useState("");
  const [chatEngine] = useState(DEFAULT_CHAT_ENGINE);
  const [voiceEngine, setVoiceEngine] = useState<VoiceEngine>(
    DEFAULT_VOICE_ENGINE
  );
  const [kokoroVoiceName, setKokoroVoiceName] = useState(
    DEFAULT_KOKORO_TTS_VOICE_NAME
  );
  const [systemPrompt, setSystemPrompt] = useState(SYSTEM_PROMPT);
  const [lmStudioApiKey, setLmStudioApiKey] = useState("");
  const [lmStudioBaseUrl, setLmStudioBaseUrl] = useState(
    DEFAULT_LM_STUDIO_BASE_URL
  );
  const [lmStudioModel, setLmStudioModel] = useState(DEFAULT_LM_STUDIO_MODEL);
  const [koeiromapKey, setKoeiromapKey] = useState("");
  const [providerTtsApiKey, setProviderTtsApiKey] = useState("");
  const [providerTtsBaseUrl, setProviderTtsBaseUrl] = useState(
    DEFAULT_PROVIDER_TTS_BASE_URL
  );
  const [providerTtsModel, setProviderTtsModel] = useState(
    DEFAULT_PROVIDER_TTS_MODEL
  );
  const [providerTtsVoice, setProviderTtsVoice] = useState(
    DEFAULT_PROVIDER_TTS_VOICE
  );
  const [elevenLabsApiKey, setElevenLabsApiKey] = useState("");
  const [elevenLabsModel, setElevenLabsModel] = useState(
    DEFAULT_ELEVENLABS_TTS_MODEL
  );
  const [elevenLabsVoice, setElevenLabsVoice] = useState(
    DEFAULT_ELEVENLABS_TTS_VOICE
  );
  const [comfyUiBaseUrl, setComfyUiBaseUrl] = useState(
    DEFAULT_COMFYUI_BASE_URL
  );
  const [comfyUiVoice, setComfyUiVoice] = useState(DEFAULT_COMFYUI_TTS_VOICE);
  const [comfyUiWorkflowJson, setComfyUiWorkflowJson] = useState(
    DEFAULT_COMFYUI_WORKFLOW_JSON
  );
  const [soVitsBaseUrl, setSoVitsBaseUrl] = useState(DEFAULT_SOVITS_BASE_URL);
  const [soVitsVoice, setSoVitsVoice] = useState(DEFAULT_SOVITS_TTS_VOICE);
  const [soVitsEdgeVoice, setSoVitsEdgeVoice] = useState(
    DEFAULT_SOVITS_EDGE_VOICE
  );
  const [soVitsSpeed, setSoVitsSpeed] = useState(DEFAULT_SOVITS_SPEED);
  const [koeiroParam, setKoeiroParam] = useState<KoeiroParam>(DEFAULT_PARAM);
  const [chatProcessing, setChatProcessing] = useState(false);
  const [chatLog, setChatLog] = useState<Message[]>([]);
  const [assistantMessage, setAssistantMessage] = useState("");
  const [currentModelUrl, setCurrentModelUrl] = useState(DEFAULT_VRM_MODEL);
  const previousModelUrlRef = useRef<string | null>(null);

  const { load: loadChatModel, getChatResponseStream } = useChat();
  const {
    load: loadTranscriptionModel,
    transcribe,
    stopTranscribing,
    updateConfig,
  } = useTranscription();

  useEffect(() => {
    if (window.localStorage.getItem("chatVRMParams")) {
      const params = JSON.parse(
        window.localStorage.getItem("chatVRMParams") as string
      );
      const shouldRememberApiKeys = Boolean(params.rememberApiKeys);
      const savedPromptVersion = Number(params.systemPromptVersion ?? 0);
      setSystemPrompt(
        savedPromptVersion >= SYSTEM_PROMPT_VERSION
          ? params.systemPrompt ?? SYSTEM_PROMPT
          : SYSTEM_PROMPT
      );
      setKoeiroParam(params.koeiroParam ?? DEFAULT_PARAM);
      setChatLog(params.chatLog ?? []);
      setRememberApiKeys(shouldRememberApiKeys);
      setLmStudioApiKey(shouldRememberApiKeys ? params.lmStudioApiKey ?? "" : "");
      setLmStudioBaseUrl(
        params.lmStudioBaseUrl ?? DEFAULT_LM_STUDIO_BASE_URL
      );
      setLmStudioModel(params.lmStudioModel ?? DEFAULT_LM_STUDIO_MODEL);
      setWhisperSttBaseUrl(
        params.whisperSttBaseUrl ?? DEFAULT_TRANSCRIPTION_BASE_URL
      );
      setWhisperSttModel(
        params.whisperSttModel ?? DEFAULT_TRANSCRIPTION_MODEL
      );
      setVoiceEngine(params.voiceEngine ?? DEFAULT_VOICE_ENGINE);
      setKokoroVoiceName(
        params.kokoroVoiceName ?? DEFAULT_KOKORO_TTS_VOICE_NAME
      );
      setKoeiromapKey(shouldRememberApiKeys ? params.koeiromapKey ?? "" : "");
      setProviderTtsApiKey(
        shouldRememberApiKeys ? params.providerTtsApiKey ?? "" : ""
      );
      setProviderTtsBaseUrl(
        params.providerTtsBaseUrl ?? DEFAULT_PROVIDER_TTS_BASE_URL
      );
      setProviderTtsModel(params.providerTtsModel ?? DEFAULT_PROVIDER_TTS_MODEL);
      setProviderTtsVoice(params.providerTtsVoice ?? DEFAULT_PROVIDER_TTS_VOICE);
      setElevenLabsApiKey(
        shouldRememberApiKeys ? params.elevenLabsApiKey ?? "" : ""
      );
      setElevenLabsModel(
        params.elevenLabsModel ?? DEFAULT_ELEVENLABS_TTS_MODEL
      );
      setElevenLabsVoice(
        params.elevenLabsVoice ?? DEFAULT_ELEVENLABS_TTS_VOICE
      );
      setComfyUiBaseUrl(params.comfyUiBaseUrl ?? DEFAULT_COMFYUI_BASE_URL);
      setComfyUiVoice(params.comfyUiVoice ?? DEFAULT_COMFYUI_TTS_VOICE);
      setComfyUiWorkflowJson(
        params.comfyUiWorkflowJson ?? DEFAULT_COMFYUI_WORKFLOW_JSON
      );
      setSoVitsBaseUrl(params.soVitsBaseUrl ?? DEFAULT_SOVITS_BASE_URL);
      setSoVitsVoice(params.soVitsVoice ?? DEFAULT_SOVITS_TTS_VOICE);
      setSoVitsEdgeVoice(params.soVitsEdgeVoice ?? DEFAULT_SOVITS_EDGE_VOICE);
      setSoVitsSpeed(params.soVitsSpeed ?? DEFAULT_SOVITS_SPEED);
      setCurrentModelUrl(params.currentModelUrl ?? DEFAULT_VRM_MODEL);
      setRagEnabled(Boolean(params.ragEnabled));
      setRagKnowledgeBase(params.ragKnowledgeBase ?? "");
      setRagTopK(
        Number.isFinite(params.ragTopK)
          ? Math.max(1, Math.min(8, Number(params.ragTopK)))
          : DEFAULT_RAG_TOP_K
      );
      setVisionEnabled(Boolean(params.visionEnabled));
      setToolCallingEnabled(Boolean(params.toolCallingEnabled));
      setWebSearchEnabled(Boolean(params.webSearchEnabled));
      setWebSearchBaseUrl(params.webSearchBaseUrl ?? "");
      setTranscriptionLanguage(
        TRANSCRIPTION_LANGUAGES.includes(params.transcriptionLanguage)
          ? params.transcriptionLanguage
          : DEFAULT_TRANSCRIPTION_LANGUAGE
      );
      setAnimationStyleMode(
        ANIMATION_STYLE_MODES.includes(params.animationStyleMode)
          ? params.animationStyleMode
          : DEFAULT_ANIMATION_STYLE_MODE
      );
    }
  }, []);

  useEffect(() => {
    const previousModelUrl = previousModelUrlRef.current;
    if (
      previousModelUrl &&
      previousModelUrl !== currentModelUrl &&
      previousModelUrl.startsWith("blob:")
    ) {
      URL.revokeObjectURL(previousModelUrl);
    }

    previousModelUrlRef.current = currentModelUrl;
  }, [currentModelUrl]);

  useEffect(() => {
    return () => {
      const lastModelUrl = previousModelUrlRef.current;
      if (lastModelUrl && lastModelUrl.startsWith("blob:")) {
        URL.revokeObjectURL(lastModelUrl);
      }
    };
  }, []);

  useEffect(() => {
    const persistedApiKeys = rememberApiKeys
      ? {
          lmStudioApiKey,
          koeiromapKey,
          providerTtsApiKey,
          elevenLabsApiKey,
        }
      : {};

    window.localStorage.setItem(
      "chatVRMParams",
      JSON.stringify({
        systemPrompt,
        systemPromptVersion: SYSTEM_PROMPT_VERSION,
        koeiroParam,
        chatLog,
        lmStudioBaseUrl,
        lmStudioModel,
        whisperSttBaseUrl,
        whisperSttModel,
        voiceEngine,
        kokoroVoiceName,
        providerTtsBaseUrl,
        providerTtsModel,
        providerTtsVoice,
        elevenLabsModel,
        elevenLabsVoice,
        comfyUiBaseUrl,
        comfyUiVoice,
        comfyUiWorkflowJson,
        soVitsBaseUrl,
        soVitsVoice,
        soVitsEdgeVoice,
        soVitsSpeed,
        currentModelUrl,
        ragEnabled,
        ragKnowledgeBase,
        ragTopK,
        visionEnabled,
        toolCallingEnabled,
        webSearchEnabled,
        webSearchBaseUrl,
        transcriptionLanguage,
        animationStyleMode,
        rememberApiKeys,
        ...persistedApiKeys,
      })
    );
  }, [
    systemPrompt,
    koeiroParam,
    chatLog,
    lmStudioApiKey,
    lmStudioBaseUrl,
    lmStudioModel,
    whisperSttBaseUrl,
    whisperSttModel,
    voiceEngine,
    kokoroVoiceName,
    providerTtsApiKey,
    providerTtsBaseUrl,
    providerTtsModel,
    providerTtsVoice,
    elevenLabsApiKey,
    elevenLabsModel,
    elevenLabsVoice,
    comfyUiBaseUrl,
    comfyUiVoice,
    comfyUiWorkflowJson,
    soVitsBaseUrl,
    soVitsVoice,
    soVitsEdgeVoice,
    soVitsSpeed,
    currentModelUrl,
    ragEnabled,
    ragKnowledgeBase,
    ragTopK,
    visionEnabled,
    toolCallingEnabled,
    webSearchEnabled,
    webSearchBaseUrl,
    transcriptionLanguage,
    animationStyleMode,
    rememberApiKeys,
    koeiromapKey,
  ]);

  useEffect(() => {
    updateConfig({
      baseUrl: whisperSttBaseUrl,
      model: whisperSttModel,
      language: transcriptionLanguage,
    });
  }, [whisperSttBaseUrl, whisperSttModel, transcriptionLanguage, updateConfig]);

  const handleChangeSystemPrompt = useCallback(
    async (newSystemPrompt: string) => {
      if (newSystemPrompt === systemPrompt) {
        return;
      }
      setSystemPrompt(newSystemPrompt);
      setLoadingRequired(true);
    },
    [systemPrompt]
  );

  const handleChangeChatLog = useCallback(
    (targetIndex: number, text: string) => {
      const newChatLog = chatLog.map((v: Message, i) => {
        return i === targetIndex ? { role: v.role, content: text } : v;
      });

      setChatLog(newChatLog);
    },
    [chatLog]
  );

  const handleResetChatLog = useCallback(async () => {
    setChatLog([]);
    setLoadingRequired(true);
  }, []);

  const handleClearSavedApiKeys = useCallback(() => {
    setLmStudioApiKey("");
    setKoeiromapKey("");
    setProviderTtsApiKey("");
    setElevenLabsApiKey("");

    const raw = window.localStorage.getItem("chatVRMParams");
    if (!raw) {
      return;
    }

    try {
      const params = JSON.parse(raw) as Record<string, unknown>;
      delete params.lmStudioApiKey;
      delete params.koeiromapKey;
      delete params.providerTtsApiKey;
      delete params.elevenLabsApiKey;
      window.localStorage.setItem("chatVRMParams", JSON.stringify(params));
    } catch {
      // ignore malformed storage value
    }
  }, []);

  const handleLoading = useCallback(async () => {
    if (!loadingRequired) {
      return;
    }

    await Promise.all([
      loadTranscriptionModel(),
      loadChatModel(chatEngine, systemPrompt),
      speakCharacter.load(voiceEngine),
    ]);
    setLoadingRequired(false);
  }, [
    chatEngine,
    voiceEngine,
    loadChatModel,
    loadingRequired,
    loadTranscriptionModel,
    systemPrompt,
  ]);

  const handleSpeakAi = useCallback(
    async (
      screenplay: Screenplay,
      onStart?: () => void,
      onEnd?: () => void
    ) => {
      viewer.model?.setAnimationStyleMode(animationStyleMode);
      speakCharacter.speak(
        screenplay,
        viewer,
        {
          koeiromapApiKey: koeiromapKey,
          openAiCompatibleTtsApiKey: providerTtsApiKey,
          openAiCompatibleTtsBaseUrl: providerTtsBaseUrl,
          elevenLabsApiKey,
          comfyUiBaseUrl,
          comfyUiWorkflowJson,
          soVitsBaseUrl,
        },
        onStart,
        onEnd
      );
    },
    [
      viewer,
      koeiromapKey,
      providerTtsApiKey,
      providerTtsBaseUrl,
      elevenLabsApiKey,
      comfyUiBaseUrl,
      comfyUiWorkflowJson,
      soVitsBaseUrl,
      animationStyleMode,
    ]
  );

  const handleStopTranscribing = useCallback(() => {
    stopTranscribing();
    setChatProcessing(true);
  }, [stopTranscribing]);

  const handleOpenFullscreenViewer = useCallback(() => {
    const url = new URL("/viewer", window.location.origin);
    url.searchParams.set("model", currentModelUrl);
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }, [currentModelUrl]);

  const handleSendChat = useCallback(
    async (text: string, attachments: ChatImageAttachment[] = []) => {
      if (text === "") {
        return;
      }

      const shouldTryOpenYoutube =
        webSearchEnabled &&
        /(buka|open|putar|play|cari|search)/i.test(text) &&
        /(youtube|youtu\.be)/i.test(text);
      if (shouldTryOpenYoutube) {
        const youtubeUrl = extractYoutubeUrlFromPrompt(text);
        if (youtubeUrl) {
          const opened = window.open(youtubeUrl, "_blank", "noopener,noreferrer");
          if (!opened) {
            setAssistantMessage(
              "Tab YouTube gagal dibuka. Izinkan pop-up untuk situs ini lalu coba lagi."
            );
          } else {
            setAssistantMessage("Membuka YouTube di tab baru...");
          }
          return;
        }
      }

      setChatProcessing(true);
      let pendingSpeechCount = 0;
      let streamCompleted = false;

      const tryResetToIdle = () => {
        if (streamCompleted && pendingSpeechCount === 0) {
          viewer.model?.playAnimation("idle");
        }
      };

      if (!lmStudioBaseUrl.trim()) {
        setAssistantMessage("LM Studio base URL belum diisi.");
        setChatProcessing(false);
        return;
      }

      const uiMessageLog: Message[] = [...chatLog, { role: "user", content: text }];
      setChatLog(uiMessageLog);

      const ragContext = buildRagContext(text, {
        ragEnabled,
        ragKnowledgeBase,
        ragTopK,
      });
      const modelMessageLog = buildMessageLogWithRag(uiMessageLog, ragContext);

      const advancedConfig: AdvancedChatConfig = {
        ragEnabled,
        ragKnowledgeBase,
        ragTopK,
        visionEnabled,
        toolCallingEnabled,
        webSearchEnabled,
        webSearchBaseUrl,
      };

      const stream = await getChatResponseStream(chatEngine, modelMessageLog, {
        apiKey: lmStudioApiKey,
        baseUrl: lmStudioBaseUrl,
        model: lmStudioModel,
        advanced: advancedConfig,
        attachments,
      }).catch((e) => {
        console.error(e);
        setAssistantMessage(
          "Gagal terhubung ke LM Studio. Pastikan server API aktif."
        );
        return null;
      });
      if (stream == null) {
        setChatProcessing(false);
        return;
      }

      const reader = stream.getReader();
      let receivedMessage = "";
      let aiTextLog = "";
      let tag = "";
      const sentences = new Array<string>();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }

          receivedMessage += value;

          while (receivedMessage) {
            const tagMatch = receivedMessage.match(/^\[(.*?)\]/);
            if (tagMatch && tagMatch[0]) {
              tag = tagMatch[0];
              receivedMessage = receivedMessage.slice(tag.length);
            }

            const sentenceMatch = receivedMessage.match(
              /^(.+[\u3002\uFF0E\uFF01\uFF1F.!?\n]|.{10,}[\u3001,])/
            );
            if (!sentenceMatch || !sentenceMatch[0]) {
              break;
            }

            const sentence = sentenceMatch[0];
            const sanitizedSentence = sanitizeAssistantOutput(sentence);
            receivedMessage = receivedMessage.slice(sentence.length).trimStart();

            const normalized = sanitizedSentence.replace(
              /[\s[\](){}\u300C\u300D\u300E\u300F\u3010\u3011]+/g,
              ""
            );
            if (!normalized) {
              continue;
            }

            sentences.push(sanitizedSentence);

            const aiText = `${tag} ${sanitizedSentence}`;
            const aiTalks = textsToScreenplay(
              voiceEngine,
              [aiText],
              koeiroParam,
              {
                kokoroVoiceName,
                providerTtsModel,
                providerTtsVoice,
                elevenLabsTtsModel: elevenLabsModel,
                elevenLabsTtsVoice: elevenLabsVoice,
                comfyUiVoice,
                soVitsVoice,
                soVitsEdgeVoice,
                soVitsSpeed,
              }
            );
            aiTextLog += aiText;

            const currentAssistantMessage = sentences.join(" ");
            pendingSpeechCount += 1;
            handleSpeakAi(aiTalks[0], () => {
              setAssistantMessage(currentAssistantMessage);
            }, () => {
              pendingSpeechCount = Math.max(0, pendingSpeechCount - 1);
              tryResetToIdle();
            });
          }
        }
      } catch (e) {
        setChatProcessing(false);
        console.error(e);
      } finally {
        streamCompleted = true;
        tryResetToIdle();
        reader.releaseLock();
      }

      const messageLogAssistant: Message[] = [
        ...uiMessageLog,
        { role: "assistant", content: aiTextLog },
      ];

      setChatLog(messageLogAssistant);
      setChatProcessing(false);
    },
    [
      lmStudioApiKey,
      lmStudioBaseUrl,
      lmStudioModel,
      chatLog,
      ragEnabled,
      ragKnowledgeBase,
      ragTopK,
      visionEnabled,
      toolCallingEnabled,
      webSearchEnabled,
      webSearchBaseUrl,
      getChatResponseStream,
      chatEngine,
      voiceEngine,
      koeiroParam,
      kokoroVoiceName,
      providerTtsModel,
      providerTtsVoice,
      elevenLabsModel,
      elevenLabsVoice,
      comfyUiVoice,
      soVitsVoice,
      soVitsEdgeVoice,
      soVitsSpeed,
      handleSpeakAi,
      viewer,
    ]
  );

  return (
    <div className="font-M_PLUS_2 min-h-[100svh] bg-slate-950 text-slate-100">
      <Meta />
      <Introduction
        chatEngine={chatEngine}
        lmStudioApiKey={lmStudioApiKey}
        lmStudioBaseUrl={lmStudioBaseUrl}
        lmStudioModel={lmStudioModel}
        whisperSttBaseUrl={whisperSttBaseUrl}
        whisperSttModel={whisperSttModel}
        voiceEngine={voiceEngine}
        koeiroMapKey={koeiromapKey}
        onChangeLmStudioApiKey={(value) => {
          setLmStudioApiKey(value);
          setLoadingRequired(true);
        }}
        onChangeLmStudioBaseUrl={(value) => {
          setLmStudioBaseUrl(value);
          setLoadingRequired(true);
        }}
        onChangeLmStudioModel={(value) => {
          setLmStudioModel(value);
          setLoadingRequired(true);
        }}
        onChangeWhisperSttBaseUrl={(value) => {
          setWhisperSttBaseUrl(value);
        }}
        onChangeWhisperSttModel={(value) => {
          setWhisperSttModel(value);
        }}
        onChangeKoeiromapKey={setKoeiromapKey}
        onLoad={handleLoading}
      />

      <VrmViewer
        initialModelUrl={currentModelUrl}
        onModelChange={setCurrentModelUrl}
      />

      <MessageInputContainer
        transcribe={transcribe}
        stopTranscribing={handleStopTranscribing}
        isChatProcessing={chatProcessing}
        visionEnabled={visionEnabled}
        onChatProcessStart={handleSendChat}
      />

      <Menu
        chatEngine={chatEngine}
        lmStudioApiKey={lmStudioApiKey}
        lmStudioBaseUrl={lmStudioBaseUrl}
        lmStudioModel={lmStudioModel}
        whisperSttBaseUrl={whisperSttBaseUrl}
        whisperSttModel={whisperSttModel}
        systemPrompt={systemPrompt}
        chatLog={chatLog}
        koeiroParam={koeiroParam}
        assistantMessage={assistantMessage}
        voiceEngine={voiceEngine}
        kokoroVoiceName={kokoroVoiceName}
        koeiromapKey={koeiromapKey}
        providerTtsApiKey={providerTtsApiKey}
        providerTtsBaseUrl={providerTtsBaseUrl}
        providerTtsModel={providerTtsModel}
        providerTtsVoice={providerTtsVoice}
        elevenLabsApiKey={elevenLabsApiKey}
        elevenLabsModel={elevenLabsModel}
        elevenLabsVoice={elevenLabsVoice}
        comfyUiBaseUrl={comfyUiBaseUrl}
        comfyUiVoice={comfyUiVoice}
        comfyUiWorkflowJson={comfyUiWorkflowJson}
        soVitsBaseUrl={soVitsBaseUrl}
        soVitsVoice={soVitsVoice}
        soVitsEdgeVoice={soVitsEdgeVoice}
        soVitsSpeed={soVitsSpeed}
        transcriptionLanguage={transcriptionLanguage}
        animationStyleMode={animationStyleMode}
        rememberApiKeys={rememberApiKeys}
        ragEnabled={ragEnabled}
        ragKnowledgeBase={ragKnowledgeBase}
        ragTopK={ragTopK}
        visionEnabled={visionEnabled}
        toolCallingEnabled={toolCallingEnabled}
        webSearchEnabled={webSearchEnabled}
        webSearchBaseUrl={webSearchBaseUrl}
        onChangeVoiceEngine={(value) => {
          setVoiceEngine(value);
          setLoadingRequired(true);
        }}
        onChangeTranscriptionLanguage={(value) => {
          setTranscriptionLanguage(value);
        }}
        onChangeAnimationStyleMode={(value) => {
          setAnimationStyleMode(value);
        }}
        onChangeRememberApiKeys={(checked) => {
          setRememberApiKeys(checked);
        }}
        onChangeRagEnabled={setRagEnabled}
        onChangeRagKnowledgeBase={setRagKnowledgeBase}
        onChangeRagTopK={setRagTopK}
        onChangeVisionEnabled={setVisionEnabled}
        onChangeToolCallingEnabled={setToolCallingEnabled}
        onChangeWebSearchEnabled={setWebSearchEnabled}
        onChangeWebSearchBaseUrl={setWebSearchBaseUrl}
        onChangeKokoroVoiceName={(value) => {
          setKokoroVoiceName(value);
          setLoadingRequired(true);
        }}
        onChangeLmStudioApiKey={(value) => {
          setLmStudioApiKey(value);
          setLoadingRequired(true);
        }}
        onChangeLmStudioBaseUrl={(value) => {
          setLmStudioBaseUrl(value);
          setLoadingRequired(true);
        }}
        onChangeLmStudioModel={(value) => {
          setLmStudioModel(value);
          setLoadingRequired(true);
        }}
        onChangeWhisperSttBaseUrl={(value) => {
          setWhisperSttBaseUrl(value);
        }}
        onChangeWhisperSttModel={(value) => {
          setWhisperSttModel(value);
        }}
        onChangeSystemPrompt={handleChangeSystemPrompt}
        onChangeChatLog={handleChangeChatLog}
        onChangeKoeiromapParam={setKoeiroParam}
        handleClickResetChatLog={handleResetChatLog}
        handleClickResetSystemPrompt={() =>
          handleChangeSystemPrompt(SYSTEM_PROMPT)
        }
        onChangeKoeiromapKey={setKoeiromapKey}
        onChangeProviderTtsApiKey={(value) => {
          setProviderTtsApiKey(value);
          setLoadingRequired(true);
        }}
        onChangeProviderTtsBaseUrl={(value) => {
          setProviderTtsBaseUrl(value);
          setLoadingRequired(true);
        }}
        onChangeProviderTtsModel={(value) => {
          setProviderTtsModel(value);
          setLoadingRequired(true);
        }}
        onChangeProviderTtsVoice={(value) => {
          setProviderTtsVoice(value);
          setLoadingRequired(true);
        }}
        onChangeElevenLabsApiKey={(value) => {
          setElevenLabsApiKey(value);
          setLoadingRequired(true);
        }}
        onChangeElevenLabsModel={(value) => {
          setElevenLabsModel(value);
          setLoadingRequired(true);
        }}
        onChangeElevenLabsVoice={(value) => {
          setElevenLabsVoice(value);
          setLoadingRequired(true);
        }}
        onChangeComfyUiBaseUrl={(value) => {
          setComfyUiBaseUrl(value);
          setLoadingRequired(true);
        }}
        onChangeComfyUiVoice={(value) => {
          setComfyUiVoice(value);
          setLoadingRequired(true);
        }}
        onChangeComfyUiWorkflowJson={(value) => {
          setComfyUiWorkflowJson(value);
          setLoadingRequired(true);
        }}
        onChangeSoVitsBaseUrl={(value) => {
          setSoVitsBaseUrl(value);
          setLoadingRequired(true);
        }}
        onChangeSoVitsVoice={(value) => {
          setSoVitsVoice(value);
          setLoadingRequired(true);
        }}
        onChangeSoVitsEdgeVoice={(value) => {
          setSoVitsEdgeVoice(value);
          setLoadingRequired(true);
        }}
        onChangeSoVitsSpeed={(value) => {
          setSoVitsSpeed(value);
          setLoadingRequired(true);
        }}
        onLoad={handleLoading}
        onOpenFullscreenViewer={handleOpenFullscreenViewer}
        onModelChange={setCurrentModelUrl}
        onClickClearSavedApiKeys={handleClearSavedApiKeys}
      />

      <GitHubLink />
    </div>
  );
}


