import { IconButton } from "./iconButton";

type Props = {
  userMessage: string;
  isMicRecording: boolean;
  isChatProcessing: boolean;
  visionEnabled: boolean;
  selectedImageNames: string[];
  statusMessage?: string;
  onChangeUserMessage: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  onClickSendButton: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onClickAttachImage: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onClickClearImages: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onPointerDownMicButton: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onPointerUpMicButton: (event: React.MouseEvent<HTMLButtonElement>) => void;
};

export const MessageInput = ({
  userMessage,
  isMicRecording,
  isChatProcessing,
  visionEnabled,
  selectedImageNames,
  statusMessage,
  onChangeUserMessage,
  onPointerDownMicButton,
  onPointerUpMicButton,
  onClickSendButton,
  onClickAttachImage,
  onClickClearImages,
}: Props) => {
  const hasImages = selectedImageNames.length > 0;

  return (
    <div className="absolute bottom-0 z-20 w-screen">
      <div className="border-t border-white/15 bg-slate-900/85 text-slate-100 backdrop-blur-md">
        <div className="mx-auto max-w-4xl p-16">
          <div className="grid grid-flow-col gap-[8px] grid-cols-[min-content_min-content_1fr_min-content]">
            <IconButton
              iconName="24/Microphone"
              className="bg-cyan-700 hover:bg-cyan-600 active:bg-cyan-800 disabled:bg-slate-700"
              isProcessing={isMicRecording}
              disabled={isChatProcessing}
              onPointerDown={onPointerDownMicButton}
              onPointerUp={onPointerUpMicButton}
            />
            <button
              type="button"
              onClick={onClickAttachImage}
              disabled={isChatProcessing || !visionEnabled}
              className="px-12 rounded-16 border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-50"
              title={visionEnabled ? "Attach image" : "Enable vision in Settings"}
            >
              IMG
            </button>
            <input
              type="text"
              placeholder="Ketik pesan ke karakter..."
              onChange={onChangeUserMessage}
              disabled={isChatProcessing}
              className="w-full rounded-16 border border-slate-700 bg-slate-800 px-16 text-slate-100 typography-16 font-bold focus:border-cyan-400 disabled:opacity-60"
              value={userMessage}
            ></input>

            <IconButton
              iconName="24/Send"
              className="bg-cyan-700 hover:bg-cyan-600 active:bg-cyan-800 disabled:bg-slate-700"
              isProcessing={isChatProcessing}
              disabled={isChatProcessing || (!userMessage && !hasImages)}
              onClick={onClickSendButton}
            />
          </div>
          {hasImages && (
            <div className="mt-8 flex items-center gap-8 text-xs text-slate-300">
              <span>{selectedImageNames.join(", ")}</span>
              <button
                type="button"
                onClick={onClickClearImages}
                className="px-8 py-2 rounded-8 border border-slate-600 bg-slate-800 hover:bg-slate-700"
              >
                Clear
              </button>
            </div>
          )}
          {statusMessage && (
            <div className="mt-8 px-8 text-xs text-amber-300">{statusMessage}</div>
          )}
        </div>
        <div className="py-4 bg-slate-950 text-center text-slate-300 font-Montserrat text-xs tracking-widest">
          LM STUDIO + VRM WORKSPACE
        </div>
      </div>
    </div>
  );
};
