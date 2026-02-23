import { Message } from "../messages/messages";

export type ChatImageAttachment = {
  name: string;
  dataUrl: string;
};

export type AdvancedChatConfig = {
  ragEnabled: boolean;
  ragKnowledgeBase: string;
  ragTopK: number;
  visionEnabled: boolean;
  toolCallingEnabled: boolean;
  webSearchEnabled: boolean;
  webSearchBaseUrl: string;
};

type RankedChunk = {
  text: string;
  score: number;
};

const STOP_WORDS = new Set([
  "yang",
  "dan",
  "di",
  "ke",
  "dari",
  "untuk",
  "dengan",
  "atau",
  "the",
  "a",
  "an",
  "to",
  "of",
  "in",
  "on",
  "is",
  "are",
  "be",
  "this",
  "that",
  "it",
]);

const tokenize = (text: string): string[] => {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word));
};

const splitKnowledgeBase = (knowledgeBase: string): string[] => {
  const paragraphs = knowledgeBase
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const paragraph of paragraphs) {
    if (paragraph.length <= 700) {
      chunks.push(paragraph);
      continue;
    }

    const sentences = paragraph
      .split(/(?<=[.!?。！？])\s+/)
      .map((line) => line.trim())
      .filter(Boolean);
    let buffer = "";

    for (const sentence of sentences) {
      if ((buffer + " " + sentence).trim().length > 700) {
        if (buffer.trim()) {
          chunks.push(buffer.trim());
        }
        buffer = sentence;
      } else {
        buffer = `${buffer} ${sentence}`.trim();
      }
    }

    if (buffer.trim()) {
      chunks.push(buffer.trim());
    }
  }

  return chunks;
};

export const buildRagContext = (
  userText: string,
  config: Pick<AdvancedChatConfig, "ragEnabled" | "ragKnowledgeBase" | "ragTopK">
): string => {
  if (!config.ragEnabled) {
    return "";
  }

  const knowledgeBase = config.ragKnowledgeBase.trim();
  if (!knowledgeBase) {
    return "";
  }

  const chunks = splitKnowledgeBase(knowledgeBase);
  if (chunks.length === 0) {
    return "";
  }

  const queryTokens = tokenize(userText);
  if (queryTokens.length === 0) {
    return "";
  }

  const ranked: RankedChunk[] = chunks
    .map((chunk) => {
      const chunkTokens = tokenize(chunk);
      const uniqueChunkTokens = new Set(chunkTokens);
      const overlap = queryTokens.reduce((count, token) => {
        return count + (uniqueChunkTokens.has(token) ? 1 : 0);
      }, 0);
      return {
        text: chunk,
        score: overlap,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return "";
  }

  const topK = Math.max(1, Math.min(config.ragTopK, 8));
  const selected = ranked.slice(0, topK);

  return selected
    .map((chunk, index) => `[RAG ${index + 1}] ${chunk.text}`)
    .join("\n");
};

export const buildMessageLogWithRag = (
  messageLog: Message[],
  ragContext: string
): Message[] => {
  if (!ragContext.trim()) {
    return messageLog;
  }

  return [
    ...messageLog,
    {
      role: "system",
      content:
        "Gunakan konteks berikut jika relevan. Jika tidak relevan, abaikan.\n" +
        ragContext,
    },
  ];
};

