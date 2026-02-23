import { IconButton } from "./iconButton";
import { Message, VoiceEngine } from "@/features/messages/messages";
import { KoeiroParam } from "@/features/constants/koeiroParam";
import { ChatLog } from "./chatLog";
import React, { useCallback, useContext, useRef, useState } from "react";
import { Settings } from "./settings";
import { ViewerContext } from "@/features/vrmViewer/viewerContext";
import { AssistantText } from "./assistantText";
import { ChatEngine } from "@/features/chat/chat";
import { voiceEngines } from "@/features/messages/messages";
import { TranscriptionLanguage } from "@/features/transcription/transcription";
import { AnimationStyleMode } from "@/features/vrmViewer/animationContextConfig";

type Props = {
  chatEngine: ChatEngine;
  lmStudioApiKey: string;
  lmStudioBaseUrl: string;
  lmStudioModel: string;
  whisperSttBaseUrl: string;
  whisperSttModel: string;
  systemPrompt: string;
  chatLog: Message[];
  koeiroParam: KoeiroParam;
  assistantMessage: string;
  voiceEngine: VoiceEngine;
  kokoroVoiceName: string;
  koeiromapKey: string;
  providerTtsApiKey: string;
  providerTtsBaseUrl: string;
  providerTtsModel: string;
  providerTtsVoice: string;
  elevenLabsApiKey: string;
  elevenLabsModel: string;
  elevenLabsVoice: string;
  comfyUiBaseUrl: string;
  comfyUiWorkflowJson: string;
  comfyUiVoice: string;
  soVitsBaseUrl: string;
  soVitsVoice: string;
  soVitsEdgeVoice: string;
  soVitsSpeed: number;
  transcriptionLanguage: TranscriptionLanguage;
  animationStyleMode: AnimationStyleMode;
  rememberApiKeys: boolean;
  ragEnabled: boolean;
  ragKnowledgeBase: string;
  ragTopK: number;
  visionEnabled: boolean;
  toolCallingEnabled: boolean;
  webSearchEnabled: boolean;
  webSearchBaseUrl: string;
  onChangeSystemPrompt: (systemPrompt: string) => void;
  onChangeVoiceEngine: (voiceEngine: VoiceEngine) => void;
  onChangeTranscriptionLanguage: (language: TranscriptionLanguage) => void;
  onChangeAnimationStyleMode: (mode: AnimationStyleMode) => void;
  onChangeRememberApiKeys: (checked: boolean) => void;
  onChangeRagEnabled: (checked: boolean) => void;
  onChangeRagKnowledgeBase: (value: string) => void;
  onChangeRagTopK: (value: number) => void;
  onChangeVisionEnabled: (checked: boolean) => void;
  onChangeToolCallingEnabled: (checked: boolean) => void;
  onChangeWebSearchEnabled: (checked: boolean) => void;
  onChangeWebSearchBaseUrl: (value: string) => void;
  onChangeKokoroVoiceName: (voiceName: string) => void;
  onChangeLmStudioApiKey: (key: string) => void;
  onChangeLmStudioBaseUrl: (url: string) => void;
  onChangeLmStudioModel: (model: string) => void;
  onChangeWhisperSttBaseUrl: (value: string) => void;
  onChangeWhisperSttModel: (value: string) => void;
  onChangeChatLog: (index: number, text: string) => void;
  onChangeKoeiromapParam: (param: KoeiroParam) => void;
  handleClickResetChatLog: () => void;
  handleClickResetSystemPrompt: () => void;
  onChangeKoeiromapKey: (key: string) => void;
  onChangeProviderTtsApiKey: (value: string) => void;
  onChangeProviderTtsBaseUrl: (value: string) => void;
  onChangeProviderTtsModel: (value: string) => void;
  onChangeProviderTtsVoice: (value: string) => void;
  onChangeElevenLabsApiKey: (value: string) => void;
  onChangeElevenLabsModel: (value: string) => void;
  onChangeElevenLabsVoice: (value: string) => void;
  onChangeComfyUiBaseUrl: (value: string) => void;
  onChangeComfyUiVoice: (value: string) => void;
  onChangeComfyUiWorkflowJson: (value: string) => void;
  onChangeSoVitsBaseUrl: (value: string) => void;
  onChangeSoVitsVoice: (value: string) => void;
  onChangeSoVitsEdgeVoice: (value: string) => void;
  onChangeSoVitsSpeed: (value: number) => void;
  onLoad: () => Promise<void>;
  onOpenFullscreenViewer: () => void;
  onModelChange: (url: string) => void;
  onClickClearSavedApiKeys: () => void;
};

export const Menu = ({
  chatEngine,
  lmStudioApiKey,
  lmStudioBaseUrl,
  lmStudioModel,
  whisperSttBaseUrl,
  whisperSttModel,
  systemPrompt,
  chatLog,
  koeiroParam,
  assistantMessage,
  voiceEngine,
  kokoroVoiceName,
  koeiromapKey,
  providerTtsApiKey,
  providerTtsBaseUrl,
  providerTtsModel,
  providerTtsVoice,
  elevenLabsApiKey,
  elevenLabsModel,
  elevenLabsVoice,
  comfyUiBaseUrl,
  comfyUiWorkflowJson,
  comfyUiVoice,
  soVitsBaseUrl,
  soVitsVoice,
  soVitsEdgeVoice,
  soVitsSpeed,
  transcriptionLanguage,
  animationStyleMode,
  rememberApiKeys,
  ragEnabled,
  ragKnowledgeBase,
  ragTopK,
  visionEnabled,
  toolCallingEnabled,
  webSearchEnabled,
  webSearchBaseUrl,
  onChangeSystemPrompt,
  onChangeVoiceEngine,
  onChangeTranscriptionLanguage,
  onChangeAnimationStyleMode,
  onChangeRememberApiKeys,
  onChangeRagEnabled,
  onChangeRagKnowledgeBase,
  onChangeRagTopK,
  onChangeVisionEnabled,
  onChangeToolCallingEnabled,
  onChangeWebSearchEnabled,
  onChangeWebSearchBaseUrl,
  onChangeKokoroVoiceName,
  onChangeLmStudioApiKey,
  onChangeLmStudioBaseUrl,
  onChangeLmStudioModel,
  onChangeWhisperSttBaseUrl,
  onChangeWhisperSttModel,
  onChangeChatLog,
  onChangeKoeiromapParam,
  handleClickResetChatLog,
  handleClickResetSystemPrompt,
  onChangeKoeiromapKey,
  onChangeProviderTtsApiKey,
  onChangeProviderTtsBaseUrl,
  onChangeProviderTtsModel,
  onChangeProviderTtsVoice,
  onChangeElevenLabsApiKey,
  onChangeElevenLabsModel,
  onChangeElevenLabsVoice,
  onChangeComfyUiBaseUrl,
  onChangeComfyUiVoice,
  onChangeComfyUiWorkflowJson,
  onChangeSoVitsBaseUrl,
  onChangeSoVitsVoice,
  onChangeSoVitsEdgeVoice,
  onChangeSoVitsSpeed,
  onLoad,
  onOpenFullscreenViewer,
  onModelChange,
  onClickClearSavedApiKeys,
}: Props) => {
  const [showSettings, setShowSettings] = useState(false);
  const [showChatLog, setShowChatLog] = useState(false);
  const { viewer } = useContext(ViewerContext);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChangeSystemPrompt = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChangeSystemPrompt(event.target.value);
    },
    [onChangeSystemPrompt]
  );

  const handleLmStudioApiKey = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeLmStudioApiKey(event.target.value);
    },
    [onChangeLmStudioApiKey]
  );

  const handleLmStudioBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeLmStudioBaseUrl(event.target.value);
    },
    [onChangeLmStudioBaseUrl]
  );

  const handleLmStudioModel = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeLmStudioModel(event.target.value);
    },
    [onChangeLmStudioModel]
  );

  const handleWhisperSttBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeWhisperSttBaseUrl(event.target.value);
    },
    [onChangeWhisperSttBaseUrl]
  );

  const handleWhisperSttModel = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeWhisperSttModel(event.target.value);
    },
    [onChangeWhisperSttModel]
  );

  const handleChangeKoeiromapKey = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeKoeiromapKey(event.target.value);
    },
    [onChangeKoeiromapKey]
  );

  const handleChangeKokoroVoiceName = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeKokoroVoiceName(event.target.value);
    },
    [onChangeKokoroVoiceName]
  );

  const handleChangeProviderTtsApiKey = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeProviderTtsApiKey(event.target.value);
    },
    [onChangeProviderTtsApiKey]
  );

  const handleChangeProviderTtsBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeProviderTtsBaseUrl(event.target.value);
    },
    [onChangeProviderTtsBaseUrl]
  );

  const handleChangeProviderTtsModel = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeProviderTtsModel(event.target.value);
    },
    [onChangeProviderTtsModel]
  );

  const handleChangeProviderTtsVoice = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeProviderTtsVoice(event.target.value);
    },
    [onChangeProviderTtsVoice]
  );

  const handleChangeElevenLabsApiKey = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeElevenLabsApiKey(event.target.value);
    },
    [onChangeElevenLabsApiKey]
  );

  const handleChangeElevenLabsModel = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeElevenLabsModel(event.target.value);
    },
    [onChangeElevenLabsModel]
  );

  const handleChangeElevenLabsVoice = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeElevenLabsVoice(event.target.value);
    },
    [onChangeElevenLabsVoice]
  );

  const handleChangeComfyUiBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeComfyUiBaseUrl(event.target.value);
    },
    [onChangeComfyUiBaseUrl]
  );

  const handleChangeComfyUiVoice = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeComfyUiVoice(event.target.value);
    },
    [onChangeComfyUiVoice]
  );

  const handleChangeComfyUiWorkflowJson = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChangeComfyUiWorkflowJson(event.target.value);
    },
    [onChangeComfyUiWorkflowJson]
  );

  const handleChangeSoVitsBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeSoVitsBaseUrl(event.target.value);
    },
    [onChangeSoVitsBaseUrl]
  );

  const handleChangeSoVitsVoice = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      onChangeSoVitsVoice(event.target.value);
    },
    [onChangeSoVitsVoice]
  );

  const handleChangeSoVitsEdgeVoice = useCallback(
    (event: React.ChangeEvent<HTMLSelectElement>) => {
      onChangeSoVitsEdgeVoice(event.target.value);
    },
    [onChangeSoVitsEdgeVoice]
  );

  const handleChangeSoVitsSpeed = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeSoVitsSpeed(Number(event.target.value));
    },
    [onChangeSoVitsSpeed]
  );

  const handleChangeKoeiroParam = useCallback(
    (x: number, y: number) => {
      onChangeKoeiromapParam({
        speakerX: x,
        speakerY: y,
      });
    },
    [onChangeKoeiromapParam]
  );

  const handleChangeRagKnowledgeBase = useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChangeRagKnowledgeBase(event.target.value);
    },
    [onChangeRagKnowledgeBase]
  );

  const handleChangeRagTopK = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeRagTopK(Number(event.target.value));
    },
    [onChangeRagTopK]
  );

  const handleChangeWebSearchBaseUrl = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeWebSearchBaseUrl(event.target.value);
    },
    [onChangeWebSearchBaseUrl]
  );

  const handleClickOpenVrmFile = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleChangeVrmFile = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) {
        return;
      }

      const file = files[0];
      const fileType = file.name.split(".").pop();

      if (fileType === "vrm") {
        const blob = new Blob([file], { type: "application/octet-stream" });
        const url = window.URL.createObjectURL(blob);
        viewer.loadVrm(url);
        onModelChange(url);
      }

      event.target.value = "";
    },
    [onModelChange, viewer]
  );

  return (
    <>
      <div className="absolute z-10 m-24">
        <div className="grid grid-flow-col gap-[8px]">
          <IconButton
            iconName="24/Menu"
            label="Settings"
            isProcessing={false}
            onClick={() => setShowSettings(true)}
          ></IconButton>
          <button
            onClick={onOpenFullscreenViewer}
            className="px-16 py-8 rounded-16 border border-white/25 bg-slate-900/70 text-slate-100 font-bold hover:bg-slate-800"
            type="button"
          >
            Open Viewer Tab
          </button>
          {showChatLog ? (
            <IconButton
              iconName="24/CommentOutline"
              label="Chat Log"
              isProcessing={false}
              onClick={() => setShowChatLog(false)}
            />
          ) : (
            <IconButton
              iconName="24/CommentFill"
              label="Chat Log"
              isProcessing={false}
              disabled={chatLog.length <= 0}
              onClick={() => setShowChatLog(true)}
            />
          )}
        </div>
      </div>
      {showChatLog && <ChatLog messages={chatLog} />}
      {showSettings && (
        <Settings
          chatEngine={chatEngine}
          lmStudioApiKey={lmStudioApiKey}
          lmStudioBaseUrl={lmStudioBaseUrl}
          lmStudioModel={lmStudioModel}
          whisperSttBaseUrl={whisperSttBaseUrl}
          whisperSttModel={whisperSttModel}
          chatLog={chatLog}
          systemPrompt={systemPrompt}
          voiceEngine={voiceEngine}
          voiceEngines={voiceEngines}
          kokoroVoiceName={kokoroVoiceName}
          koeiroParam={koeiroParam}
          koeiromapKey={koeiromapKey}
          providerTtsApiKey={providerTtsApiKey}
          providerTtsBaseUrl={providerTtsBaseUrl}
          providerTtsModel={providerTtsModel}
          providerTtsVoice={providerTtsVoice}
          elevenLabsApiKey={elevenLabsApiKey}
          elevenLabsModel={elevenLabsModel}
          elevenLabsVoice={elevenLabsVoice}
          comfyUiBaseUrl={comfyUiBaseUrl}
          comfyUiWorkflowJson={comfyUiWorkflowJson}
          comfyUiVoice={comfyUiVoice}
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
          onClickClose={() => {
            setShowSettings(false);
          }}
          onChangeLmStudioApiKey={handleLmStudioApiKey}
          onChangeLmStudioBaseUrl={handleLmStudioBaseUrl}
          onChangeLmStudioModel={handleLmStudioModel}
          onChangeWhisperSttBaseUrl={handleWhisperSttBaseUrl}
          onChangeWhisperSttModel={handleWhisperSttModel}
          onChangeVoiceEngine={onChangeVoiceEngine}
          onChangeTranscriptionLanguage={onChangeTranscriptionLanguage}
          onChangeAnimationStyleMode={onChangeAnimationStyleMode}
          onChangeRememberApiKeys={onChangeRememberApiKeys}
          onChangeRagEnabled={onChangeRagEnabled}
          onChangeRagKnowledgeBase={handleChangeRagKnowledgeBase}
          onChangeRagTopK={handleChangeRagTopK}
          onChangeVisionEnabled={onChangeVisionEnabled}
          onChangeToolCallingEnabled={onChangeToolCallingEnabled}
          onChangeWebSearchEnabled={onChangeWebSearchEnabled}
          onChangeWebSearchBaseUrl={handleChangeWebSearchBaseUrl}
          onChangeKokoroVoiceName={handleChangeKokoroVoiceName}
          onChangeSystemPrompt={handleChangeSystemPrompt}
          onChangeChatLog={onChangeChatLog}
          onChangeKoeiroParam={handleChangeKoeiroParam}
          onClickOpenVrmFile={handleClickOpenVrmFile}
          onClickResetChatLog={handleClickResetChatLog}
          onClickResetSystemPrompt={handleClickResetSystemPrompt}
          onChangeKoeiromapKey={handleChangeKoeiromapKey}
          onChangeProviderTtsApiKey={handleChangeProviderTtsApiKey}
          onChangeProviderTtsBaseUrl={handleChangeProviderTtsBaseUrl}
          onChangeProviderTtsModel={handleChangeProviderTtsModel}
          onChangeProviderTtsVoice={handleChangeProviderTtsVoice}
          onChangeElevenLabsApiKey={handleChangeElevenLabsApiKey}
          onChangeElevenLabsModel={handleChangeElevenLabsModel}
          onChangeElevenLabsVoice={handleChangeElevenLabsVoice}
          onChangeComfyUiBaseUrl={handleChangeComfyUiBaseUrl}
          onChangeComfyUiVoice={handleChangeComfyUiVoice}
          onChangeComfyUiWorkflowJson={handleChangeComfyUiWorkflowJson}
          onChangeSoVitsBaseUrl={handleChangeSoVitsBaseUrl}
          onChangeSoVitsVoice={handleChangeSoVitsVoice}
          onChangeSoVitsEdgeVoice={handleChangeSoVitsEdgeVoice}
          onChangeSoVitsSpeed={handleChangeSoVitsSpeed}
          onLoad={onLoad}
          onClickOpenFullscreenViewer={onOpenFullscreenViewer}
          onClickClearSavedApiKeys={onClickClearSavedApiKeys}
        />
      )}
      {!showChatLog && assistantMessage && (
        <AssistantText message={assistantMessage} />
      )}
      <input
        type="file"
        className="hidden"
        accept=".vrm"
        ref={fileInputRef}
        onChange={handleChangeVrmFile}
      />
    </>
  );
};

