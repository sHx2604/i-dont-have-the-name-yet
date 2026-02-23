import { MessageInput } from "@/components/messageInput";
import { useState, useEffect, useCallback, useRef } from "react";
import { TranscriptionError } from "@/features/transcription/transcriptionByWhisper";
import { ChatImageAttachment } from "@/features/chat/advancedFeatures";

type Props = {
  transcribe: () => Promise<string>;
  stopTranscribing: () => void;
  isChatProcessing: boolean;
  visionEnabled: boolean;
  onChatProcessStart: (text: string, attachments?: ChatImageAttachment[]) => void;
};

/**
 * テキスト入力と音声入力を提供する
 *
 * 音声認識の完了時は自動で送信し、返答文の生成中は入力を無効化する
 *
 */
export const MessageInputContainer = ({
  transcribe,
  stopTranscribing,
  isChatProcessing,
  visionEnabled,
  onChatProcessStart,
}: Props) => {
  const [userMessage, setUserMessage] = useState("");
  const [isMicRecording, setIsMicRecording] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [selectedImages, setSelectedImages] = useState<ChatImageAttachment[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const handlePointerDownMicButton = useCallback(async () => {
    setStatusMessage("");
    setIsMicRecording(true);
    try {
      const transcription = await transcribe();
      setUserMessage(transcription);
      onChatProcessStart(transcription);
    } catch (error) {
      console.error("[Transcription] Failed to transcribe microphone input", error);
      if (error instanceof TranscriptionError) {
        switch (error.code) {
          case "unsupported":
            setStatusMessage("Browser tidak mendukung perekaman audio (MediaRecorder).");
            break;
          case "permission-denied":
            setStatusMessage("Izin mikrofon ditolak. Aktifkan izin mic di browser.");
            break;
          case "audio-capture":
            setStatusMessage("Mikrofon tidak terdeteksi.");
            break;
          case "request-failed":
            setStatusMessage("Gagal terhubung ke server Whisper lokal.");
            break;
          default:
            setStatusMessage("Gagal memproses input mikrofon.");
        }
      } else {
        setStatusMessage("Gagal memproses input mikrofon.");
      }
    } finally {
      setIsMicRecording(false);
    }
  }, [onChatProcessStart, transcribe]);

  const handlePointerUpMicButton = useCallback(() => {
    if (isMicRecording) {
      stopTranscribing();
      setIsMicRecording(false);
    }
  }, [isMicRecording, stopTranscribing]);

  const handleClickSendButton = useCallback(() => {
    setStatusMessage("");
    onChatProcessStart(userMessage, selectedImages);
    setSelectedImages([]);
  }, [onChatProcessStart, selectedImages, userMessage]);

  const handleClickAttachImage = useCallback(() => {
    imageInputRef.current?.click();
  }, []);

  const handleChangeImage = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) {
        return;
      }

      const imageFiles = Array.from(files).filter((file) =>
        file.type.startsWith("image/")
      );
      if (imageFiles.length === 0) {
        setStatusMessage("File bukan gambar.");
        return;
      }

      Promise.all(
        imageFiles.map(
          (file) =>
            new Promise<ChatImageAttachment>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result !== "string") {
                  reject(new Error("Gagal membaca gambar."));
                  return;
                }
                resolve({ name: file.name, dataUrl: reader.result });
              };
              reader.onerror = () => reject(reader.error);
              reader.readAsDataURL(file);
            })
        )
      )
        .then((images) => {
          setSelectedImages(images.slice(0, 3));
          setStatusMessage("");
        })
        .catch(() => {
          setStatusMessage("Gagal memproses gambar.");
        })
        .finally(() => {
          event.target.value = "";
        });
    },
    []
  );

  const handleClearImages = useCallback(() => {
    setSelectedImages([]);
  }, []);

  useEffect(() => {
    if (isChatProcessing) {
      setIsMicRecording(false);
    } else {
      setUserMessage("");
    }
  }, [isChatProcessing, isMicRecording]);

  return (
    <>
      <MessageInput
        userMessage={userMessage}
        isChatProcessing={isChatProcessing}
        isMicRecording={isMicRecording}
        visionEnabled={visionEnabled}
        selectedImageNames={selectedImages.map((image) => image.name)}
        statusMessage={statusMessage}
        onChangeUserMessage={(e) => setUserMessage(e.target.value)}
        onClickAttachImage={handleClickAttachImage}
        onClickClearImages={handleClearImages}
        onPointerDownMicButton={handlePointerDownMicButton}
        onPointerUpMicButton={handlePointerUpMicButton}
        onClickSendButton={handleClickSendButton}
      />
      <input
        ref={imageInputRef}
        type="file"
        className="hidden"
        multiple
        accept="image/*"
        onChange={handleChangeImage}
      />
    </>
  );
};
