import React, { useCallback, useState } from "react";
import { IconButton } from "./iconButton";
import { TextButton } from "./textButton";
import {
  Message,
  SOVITS_EDGE_VOICE_OPTIONS,
  SOVITS_TTS_VOICE_OPTIONS,
  VoiceEngine,
} from "@/features/messages/messages";
import {
  KoeiroParam,
  PRESET_A,
  PRESET_B,
  PRESET_C,
  PRESET_D,
} from "@/features/constants/koeiroParam";
import { Link } from "./link";
import { ChatEngine } from "@/features/chat/chat";
import {
  TRANSCRIPTION_LANGUAGES,
  TranscriptionLanguage,
} from "@/features/transcription/transcription";
import {
  ANIMATION_STYLE_MODES,
  AnimationStyleMode,
} from "@/features/vrmViewer/animationContextConfig";

const CHARACTER_SETTINGS_DISABLED = import.meta.env
  .VITE_CHARACTER_SETTINGS_DISABLED;

type Props = {
  chatEngine: ChatEngine;
  lmStudioApiKey: string;
  lmStudioBaseUrl: string;
  lmStudioModel: string;
  whisperSttBaseUrl: string;
  whisperSttModel: string;
  systemPrompt: string;
  chatLog: Message[];
  voiceEngine: VoiceEngine;
  voiceEngines: readonly VoiceEngine[];
  kokoroVoiceName: string;
  koeiroParam: KoeiroParam;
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
  onClickClose: () => void;
  onClickClearSavedApiKeys: () => void;
  onChangeLmStudioApiKey: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeLmStudioBaseUrl: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeLmStudioModel: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeWhisperSttBaseUrl: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeWhisperSttModel: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeVoiceEngine: (voiceEngine: VoiceEngine) => void;
  onChangeTranscriptionLanguage: (language: TranscriptionLanguage) => void;
  onChangeAnimationStyleMode: (mode: AnimationStyleMode) => void;
  onChangeRememberApiKeys: (checked: boolean) => void;
  onChangeRagEnabled: (checked: boolean) => void;
  onChangeRagKnowledgeBase: (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => void;
  onChangeRagTopK: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeVisionEnabled: (checked: boolean) => void;
  onChangeToolCallingEnabled: (checked: boolean) => void;
  onChangeWebSearchEnabled: (checked: boolean) => void;
  onChangeWebSearchBaseUrl: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeKokoroVoiceName: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeSystemPrompt: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onChangeChatLog: (index: number, text: string) => void;
  onChangeKoeiroParam: (x: number, y: number) => void;
  onClickOpenVrmFile: () => void;
  onClickResetChatLog: () => void;
  onClickResetSystemPrompt: () => void;
  onChangeKoeiromapKey: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeProviderTtsApiKey: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeProviderTtsBaseUrl: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeProviderTtsModel: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeProviderTtsVoice: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeElevenLabsApiKey: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeElevenLabsModel: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeElevenLabsVoice: (
    event: React.ChangeEvent<HTMLInputElement>
  ) => void;
  onChangeComfyUiBaseUrl: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeComfyUiVoice: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeComfyUiWorkflowJson: (
    event: React.ChangeEvent<HTMLTextAreaElement>
  ) => void;
  onChangeSoVitsBaseUrl: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onChangeSoVitsVoice: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onChangeSoVitsEdgeVoice: (
    event: React.ChangeEvent<HTMLSelectElement>
  ) => void;
  onChangeSoVitsSpeed: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onLoad: () => Promise<void>;
  onClickOpenFullscreenViewer: () => void;
};

export const Settings = ({
  chatEngine,
  lmStudioApiKey,
  lmStudioBaseUrl,
  lmStudioModel,
  whisperSttBaseUrl,
  whisperSttModel,
  chatLog,
  systemPrompt,
  voiceEngine,
  voiceEngines,
  kokoroVoiceName,
  koeiroParam,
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
  onClickClose,
  onClickClearSavedApiKeys,
  onChangeSystemPrompt,
  onChangeLmStudioApiKey,
  onChangeLmStudioBaseUrl,
  onChangeLmStudioModel,
  onChangeWhisperSttBaseUrl,
  onChangeWhisperSttModel,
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
  onChangeChatLog,
  onChangeKoeiroParam,
  onClickOpenVrmFile,
  onClickResetChatLog,
  onClickResetSystemPrompt,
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
  onClickOpenFullscreenViewer,
}: Props) => {
  const [isLoading, setIsLoading] = useState(false);
  const handleClickCloseButton = useCallback(async () => {
    setIsLoading(true);
    await onLoad();
    onClickClose();
    setIsLoading(false);
  }, [onClickClose, onLoad]);

  return (
    <div className="absolute z-40 w-full h-full bg-slate-950/85 backdrop-blur-md">
      <div className="absolute m-24">
        <IconButton
          iconName="24/Close"
          isProcessing={false}
          onClick={handleClickCloseButton}
          disabled={isLoading}
        ></IconButton>
      </div>
      <div className="max-h-full overflow-auto">
        <div className="text-slate-100 max-w-3xl mx-auto px-24 py-64">
          <div className="my-24 typography-32 font-bold">Overview</div>
          <div className="my-16 typography-20 font-bold">About</div>
          <div className="space-y-8 text-slate-200">
            <p>
              Chat with VRM characters using LM Studio for local LLM inference
              over an OpenAI-compatible API.
            </p>
            <p>
              Character rendering runs with `@pixiv/three-vrm` directly in your
              browser.
            </p>
          </div>

          <div className="my-24 typography-32 font-bold">Settings</div>

          <div className="my-24 space-y-12">
            <div className="typography-20 font-bold">Voice Engine</div>
            <select
              value={voiceEngine}
              className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              onChange={(event) =>
                onChangeVoiceEngine(event.target.value as VoiceEngine)
              }
            >
              {voiceEngines.map((engine) => (
                <option key={engine} value={engine}>
                  {engine}
                </option>
              ))}
            </select>
          </div>

          <div className="my-24 space-y-12">
            <div className="typography-20 font-bold">Whisper STT</div>
            <input
              className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              type="text"
              placeholder="http://127.0.0.1:8000/v1"
              value={whisperSttBaseUrl}
              onChange={onChangeWhisperSttBaseUrl}
              disabled={isLoading}
            />
            <input
              className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              type="text"
              placeholder="small"
              value={whisperSttModel}
              onChange={onChangeWhisperSttModel}
              disabled={isLoading}
            />
            <div className="typography-16 font-bold">Whisper Language</div>
            <select
              value={transcriptionLanguage}
              className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              onChange={(event) =>
                onChangeTranscriptionLanguage(
                  event.target.value as TranscriptionLanguage
                )
              }
            >
              {TRANSCRIPTION_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
            <div className="text-slate-300">
              Endpoint harus kompatibel OpenAI `POST /audio/transcriptions`.
            </div>
          </div>

          <div className="my-24 space-y-12">
            <div className="typography-20 font-bold">Animation Style</div>
            <select
              value={animationStyleMode}
              className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              onChange={(event) =>
                onChangeAnimationStyleMode(
                  event.target.value as AnimationStyleMode
                )
              }
            >
              {ANIMATION_STYLE_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div className="my-24 space-y-8">
            <label className="inline-flex items-center gap-8 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={rememberApiKeys}
                onChange={(event) => onChangeRememberApiKeys(event.target.checked)}
                className="h-16 w-16"
              />
              <span className="typography-16 font-bold">
                Remember API keys on this browser
              </span>
            </label>
            <div className="text-slate-300">
              If disabled, API keys stay in memory for this tab only.
            </div>
            <TextButton onClick={onClickClearSavedApiKeys}>
              Clear saved API keys now
            </TextButton>
          </div>

          <div className="my-24 space-y-12">
            <div className="typography-20 font-bold">Advanced AI Features</div>
            <label className="inline-flex items-center gap-8 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={toolCallingEnabled}
                onChange={(event) =>
                  onChangeToolCallingEnabled(event.target.checked)
                }
                className="h-16 w-16"
              />
              <span>Enable Tool Calling</span>
            </label>
            <label className="inline-flex items-center gap-8 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={visionEnabled}
                onChange={(event) => onChangeVisionEnabled(event.target.checked)}
                className="h-16 w-16"
              />
              <span>Enable Vision (image input)</span>
            </label>
            <label className="inline-flex items-center gap-8 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={webSearchEnabled}
                onChange={(event) => onChangeWebSearchEnabled(event.target.checked)}
                className="h-16 w-16"
              />
              <span>Enable Web Search Tool</span>
            </label>
            <input
              className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              type="text"
              placeholder="Web search base URL (optional), ex: http://127.0.0.1:8080/search"
              value={webSearchBaseUrl}
              onChange={onChangeWebSearchBaseUrl}
              disabled={isLoading}
            />
            <label className="inline-flex items-center gap-8 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={ragEnabled}
                onChange={(event) => onChangeRagEnabled(event.target.checked)}
                className="h-16 w-16"
              />
              <span>Enable RAG Context</span>
            </label>
            <div className="text-slate-300">
              Paste knowledge base text below. RAG akan ambil bagian paling relevan
              untuk setiap pertanyaan user.
            </div>
            <input
              className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
              type="number"
              min={1}
              max={8}
              value={ragTopK}
              onChange={onChangeRagTopK}
              disabled={isLoading}
            />
            <textarea
              className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8 h-192"
              placeholder="Masukkan knowledge base untuk RAG..."
              value={ragKnowledgeBase}
              onChange={onChangeRagKnowledgeBase}
              disabled={isLoading}
            ></textarea>
          </div>

          {chatEngine === "LM Studio" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">LM Studio API</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="http://localhost:1234/v1"
                value={lmStudioBaseUrl}
                onChange={onChangeLmStudioBaseUrl}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="Loaded model id (e.g. llama-3.1-8b-instruct)"
                value={lmStudioModel}
                onChange={onChangeLmStudioModel}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="API key (optional)"
                value={lmStudioApiKey}
                onChange={onChangeLmStudioApiKey}
                disabled={isLoading}
              />
              <div>
                Default endpoint is local LM Studio. Open LM Studio first and
                enable Developer API mode.
                <Link
                  url="https://lmstudio.ai/docs/app/api/endpoints/openai"
                  label="LM Studio API docs"
                />
              </div>
            </div>
          )}

          {voiceEngine === "Kokoro TTS" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">Local TTS Model</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="af_heart"
                value={kokoroVoiceName}
                onChange={onChangeKokoroVoiceName}
                disabled={isLoading}
              />
              <div className="text-slate-300">
                Runs fully local in browser with Kokoro TTS worker.
              </div>
            </div>
          )}

          {voiceEngine === "OpenAI Compatible TTS" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">Provider TTS</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="http://localhost:1234/v1"
                value={providerTtsBaseUrl}
                onChange={onChangeProviderTtsBaseUrl}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="tts-1"
                value={providerTtsModel}
                onChange={onChangeProviderTtsModel}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="alloy"
                value={providerTtsVoice}
                onChange={onChangeProviderTtsVoice}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="API key (optional)"
                value={providerTtsApiKey}
                onChange={onChangeProviderTtsApiKey}
                disabled={isLoading}
              />
            </div>
          )}

          {voiceEngine === "ComfyUI TTS" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">ComfyUI TTS</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="http://127.0.0.1:8188"
                value={comfyUiBaseUrl}
                onChange={onChangeComfyUiBaseUrl}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="default"
                value={comfyUiVoice}
                onChange={onChangeComfyUiVoice}
                disabled={isLoading}
              />
              <textarea
                className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8 h-192"
                placeholder='Workflow JSON. Gunakan placeholder {{text}} dan {{voice}}.'
                value={comfyUiWorkflowJson}
                onChange={onChangeComfyUiWorkflowJson}
                disabled={isLoading}
              ></textarea>
              <div className="text-slate-300">
                Pastikan workflow menghasilkan output audio dan dapat diakses
                lewat endpoint `history`/`view` ComfyUI.
              </div>
            </div>
          )}

          {voiceEngine === "ElevenLabs TTS" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">ElevenLabs TTS</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="eleven_flash_v2_5"
                value={elevenLabsModel}
                onChange={onChangeElevenLabsModel}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="fUesUKVrbYRcEnWoLXet"
                value={elevenLabsVoice}
                onChange={onChangeElevenLabsVoice}
                disabled={isLoading}
              />
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="API key"
                value={elevenLabsApiKey}
                onChange={onChangeElevenLabsApiKey}
                disabled={isLoading}
              />
            </div>
          )}

          {voiceEngine === "SoVITS TTS" && (
            <div className="my-24 space-y-12">
              <div className="typography-20 font-bold">SoVITS TTS</div>
              <input
                className="text-ellipsis px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                type="text"
                placeholder="http://127.0.0.1:7860"
                value={soVitsBaseUrl}
                onChange={onChangeSoVitsBaseUrl}
                disabled={isLoading}
              />
              <select
                className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                value={soVitsVoice}
                onChange={onChangeSoVitsVoice}
                disabled={isLoading}
              >
                {SOVITS_TTS_VOICE_OPTIONS.map((voice) => (
                  <option key={voice} value={voice}>
                    {voice}
                  </option>
                ))}
              </select>
              <select
                className="px-16 py-8 w-full bg-slate-800 border border-slate-700 rounded-8"
                value={soVitsEdgeVoice}
                onChange={onChangeSoVitsEdgeVoice}
                disabled={isLoading}
              >
                {SOVITS_EDGE_VOICE_OPTIONS.map((voice) => (
                  <option key={voice} value={voice}>
                    {voice}
                  </option>
                ))}
              </select>
              <div className="text-slate-300">
                Kecepatan bicara: <span className="font-bold">{soVitsSpeed}%</span>
              </div>
              <input
                className="input-range"
                type="range"
                min={-50}
                max={50}
                step={5}
                value={soVitsSpeed}
                onChange={onChangeSoVitsSpeed}
                disabled={isLoading}
              />
              <div className="text-slate-300">
                Default bahasa Indonesia aktif lewat voice Edge `id-ID-*`.
              </div>
            </div>
          )}

          <div className="my-40">
            <div className="my-16 typography-20 font-bold">3D model</div>
            <div className="my-8 flex flex-wrap gap-8">
              <TextButton
                onClick={onClickOpenVrmFile}
                disabled={CHARACTER_SETTINGS_DISABLED}
              >
                Open VRM File
              </TextButton>
              <TextButton onClick={onClickOpenFullscreenViewer}>
                Fullscreen in New Tab
              </TextButton>
            </div>
          </div>

          <div className="my-40">
            <div className="my-8">
              <div className="my-16 typography-20 font-bold">
                Character Settings (System Prompt)
              </div>
              <TextButton
                onClick={onClickResetSystemPrompt}
                disabled={CHARACTER_SETTINGS_DISABLED}
              >
                Reset Character Settings
              </TextButton>
            </div>

            <textarea
              value={systemPrompt}
              onChange={onChangeSystemPrompt}
              className="px-16 py-8 bg-slate-800 border border-slate-700 h-168 rounded-8 w-full"
              disabled={CHARACTER_SETTINGS_DISABLED || isLoading}
            ></textarea>
          </div>

          {voiceEngine === "Koeiromap" && (
            <div className="my-40">
              <div className="my-16 typography-20 font-bold">
                Voice Adjustment
              </div>
              <div>
                This application uses the Koeiromap API provided by Koemotion.
                <Link
                  url="https://koemotion.rinna.co.jp"
                  label="https://koemotion.rinna.co.jp"
                />
              </div>
              <div className="mt-16 font-bold">API Key</div>
              <div className="mt-8">
                <input
                  className="text-ellipsis px-16 py-8 w-col-span-2 bg-slate-800 border border-slate-700 rounded-8"
                  type="text"
                  placeholder="..."
                  value={koeiromapKey}
                  onChange={onChangeKoeiromapKey}
                />
              </div>

              <div className="mt-16 font-bold">Presets</div>
              <div className="my-8 grid grid-cols-2 gap-[8px]">
                <TextButton
                  onClick={() =>
                    onChangeKoeiroParam(PRESET_A.speakerX, PRESET_A.speakerY)
                  }
                >
                  Cute
                </TextButton>
                <TextButton
                  onClick={() =>
                    onChangeKoeiroParam(PRESET_B.speakerX, PRESET_B.speakerY)
                  }
                >
                  Energetic
                </TextButton>
                <TextButton
                  onClick={() =>
                    onChangeKoeiroParam(PRESET_C.speakerX, PRESET_C.speakerY)
                  }
                >
                  Cool
                </TextButton>
                <TextButton
                  onClick={() =>
                    onChangeKoeiroParam(PRESET_D.speakerX, PRESET_D.speakerY)
                  }
                >
                  Deep
                </TextButton>
              </div>
              <div className="my-24">
                <div className="select-none">x : {koeiroParam.speakerX}</div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={0.001}
                  value={koeiroParam.speakerX}
                  className="mt-8 mb-16 input-range"
                  onChange={(e) => {
                    onChangeKoeiroParam(
                      Number(e.target.value),
                      koeiroParam.speakerY
                    );
                  }}
                ></input>
                <div className="select-none">y : {koeiroParam.speakerY}</div>
                <input
                  type="range"
                  min={-10}
                  max={10}
                  step={0.001}
                  value={koeiroParam.speakerY}
                  className="mt-8 mb-16 input-range"
                  onChange={(e) => {
                    onChangeKoeiroParam(
                      koeiroParam.speakerX,
                      Number(e.target.value)
                    );
                  }}
                ></input>
              </div>
            </div>
          )}

          {chatLog.length > 0 && (
            <div className="my-40">
              <div className="my-8 grid-cols-2">
                <div className="my-16 typography-20 font-bold">Chat History</div>
                <TextButton onClick={onClickResetChatLog}>
                  Reset Chat History
                </TextButton>
              </div>
              <div className="my-8">
                {chatLog.map((value, index) => {
                  return (
                    <div
                      key={index}
                      className="my-8 grid grid-flow-col grid-cols-[min-content_1fr] gap-x-fixed"
                    >
                      <div className="w-[64px] py-8">
                        {value.role === "assistant" ? "Character" : "You"}
                      </div>
                      <input
                        key={index}
                        className="bg-slate-800 border border-slate-700 rounded-8 w-full px-16 py-8"
                        type="text"
                        value={value.content}
                        onChange={(event) => {
                          onChangeChatLog(index, event.target.value);
                        }}
                      ></input>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
