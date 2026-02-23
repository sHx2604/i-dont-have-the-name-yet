import { useCallback } from "react";
import { Message } from "../messages/messages";
import { LmStudioConfig, useLmStudioChat } from "./lmStudioChat";

export const CHAT_ENGINES = ["LM Studio"] as const;

export type ChatEngine = (typeof CHAT_ENGINES)[number];

export const DEFAULT_CHAT_ENGINE: ChatEngine = "LM Studio";

export const useChat = () => {
  const { load: lmStudioLoad, getChatResponseStream: lmStudioStream } =
    useLmStudioChat();

  const load = useCallback(
    async (chatEngine: ChatEngine, systemPrompt: string) => {
      switch (chatEngine) {
        case "LM Studio":
          return await lmStudioLoad(systemPrompt);
        default:
          throw Error("Selected chat engine is not supported");
      }
    },
    [lmStudioLoad]
  );

  const getChatResponseStream = useCallback(
    async (
      chatEngine: ChatEngine,
      messageLog: Message[],
      lmStudioConfig: LmStudioConfig
    ) => {
      switch (chatEngine) {
        case "LM Studio":
          return await lmStudioStream(messageLog, lmStudioConfig);
        default:
          throw Error("Selected chat engine is not supported");
      }
    },
    [lmStudioStream]
  );

  return { load, getChatResponseStream };
};
