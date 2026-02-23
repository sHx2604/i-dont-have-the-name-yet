import { useState, useCallback } from "react";
import { Link } from "./link";
import { ChatEngine } from "@/features/chat/chat";
import { VoiceEngine } from "@/features/messages/messages";
import { LoadingSpinnerIcon } from "./loadingSpinnerIcon";

type Props = {
  chatEngine: ChatEngine;
  lmStudioApiKey: string;
  lmStudioBaseUrl: string;
  lmStudioModel: string;
  whisperSttBaseUrl: string;
  whisperSttModel: string;
  voiceEngine: VoiceEngine;
  koeiroMapKey: string;
  onChangeLmStudioApiKey: (value: string) => void;
  onChangeLmStudioBaseUrl: (value: string) => void;
  onChangeLmStudioModel: (value: string) => void;
  onChangeWhisperSttBaseUrl: (value: string) => void;
  onChangeWhisperSttModel: (value: string) => void;
  onChangeKoeiromapKey: (koeiromapKey: string) => void;
  onLoad: () => Promise<void>;
};

export const Introduction = ({
  chatEngine,
  lmStudioApiKey,
  lmStudioBaseUrl,
  lmStudioModel,
  whisperSttBaseUrl,
  whisperSttModel,
  voiceEngine,
  koeiroMapKey,
  onChangeLmStudioApiKey,
  onChangeLmStudioBaseUrl,
  onChangeLmStudioModel,
  onChangeWhisperSttBaseUrl,
  onChangeWhisperSttModel,
  onChangeKoeiromapKey,
  onLoad,
}: Props) => {
  const [opened, setOpened] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleKoeiromapKeyChange = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onChangeKoeiromapKey(event.target.value);
    },
    [onChangeKoeiromapKey]
  );

  const onClickStartButton = useCallback(async () => {
    setLoading(true);
    await onLoad();
    setLoading(false);
    setOpened(false);
  }, [onLoad]);

  return opened ? (
    <div className="absolute z-40 w-full h-full px-24 py-40 bg-slate-950/70 font-M_PLUS_2 backdrop-blur-sm">
      <div className="mx-auto my-auto max-w-3xl max-h-full p-24 overflow-auto bg-slate-900/95 border border-slate-700 rounded-16 text-slate-100 shadow-2xl">
        <div className="my-24">
          <div className="my-8 font-bold typography-20 text-cyan-300">
            Professional VRM Chat Workspace
          </div>
          <div>
            Converse with your VRM character using text or microphone, powered
            by LM Studio running locally on your machine.
          </div>
        </div>

        <div className="my-24">
          <div className="my-8 font-bold typography-20 text-cyan-300">
            Technology
          </div>
          <div>
            Rendering uses `@pixiv/three-vrm`, conversation uses LM Studio via
            OpenAI-compatible API, and voice output uses Kokoro/Koeiromap.
          </div>
        </div>

        {chatEngine === "LM Studio" && (
          <div className="my-24 space-y-12">
            <div className="font-bold typography-20 text-cyan-300">
              LM Studio Configuration
            </div>
            <input
              type="text"
              placeholder="http://localhost:1234/v1"
              value={lmStudioBaseUrl}
              onChange={(event) => onChangeLmStudioBaseUrl(event.target.value)}
              className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
            ></input>
            <input
              type="text"
              placeholder="Loaded model id"
              value={lmStudioModel}
              onChange={(event) => onChangeLmStudioModel(event.target.value)}
              className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
            ></input>
            <input
              type="text"
              placeholder="API key (optional)"
              value={lmStudioApiKey}
              onChange={(event) => onChangeLmStudioApiKey(event.target.value)}
              className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
            ></input>
            <div>
              Run LM Studio locally and activate API mode.
              <Link
                url="https://lmstudio.ai/docs/app/api/endpoints/openai"
                label="Setup guide"
              />
            </div>
          </div>
        )}

        <div className="my-24 space-y-12">
          <div className="font-bold typography-20 text-cyan-300">
            Whisper STT (Offline)
          </div>
          <input
            type="text"
            placeholder="http://127.0.0.1:8000/v1"
            value={whisperSttBaseUrl}
            onChange={(event) => onChangeWhisperSttBaseUrl(event.target.value)}
            className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
          ></input>
          <input
            type="text"
            placeholder="small"
            value={whisperSttModel}
            onChange={(event) => onChangeWhisperSttModel(event.target.value)}
            className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
          ></input>
          <div>Pastikan server faster-whisper lokal sedang berjalan.</div>
        </div>

        {voiceEngine === "Koeiromap" && (
          <div className="my-24">
            <div className="my-8 font-bold typography-20 text-cyan-300">
              Koeiromap API Key
            </div>
            <input
              type="text"
              placeholder="XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"
              value={koeiroMapKey}
              onChange={handleKoeiromapKeyChange}
              className="my-4 px-16 py-8 w-full h-40 bg-slate-800 border border-slate-700 rounded-8 text-ellipsis"
            ></input>
            <div>
              Create your API key on rinna Developers.
              <Link
                url="https://developers.rinna.co.jp/product/#product=koeiromap-free"
                label="More info"
              />
            </div>
          </div>
        )}

        <div className="my-24">
          <button
            onClick={onClickStartButton}
            disabled={loading}
            className="font-bold bg-cyan-600 hover:bg-cyan-500 active:bg-cyan-700 disabled:bg-slate-700 text-white px-24 py-8 rounded-oval"
          >
            Start Session
          </button>
        </div>

        {loading && (
          <div className="my-16 flex font-bold">
            <div className="my-auto mr-8">
              <LoadingSpinnerIcon />
            </div>
            <div>Preparing chat services and audio pipeline.</div>
          </div>
        )}
      </div>
    </div>
  ) : null;
};

