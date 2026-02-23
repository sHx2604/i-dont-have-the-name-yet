import { useCallback, useState } from "react";
import { Message } from "../messages/messages";
import {
  AdvancedChatConfig,
  ChatImageAttachment,
} from "./advancedFeatures";

export type LmStudioConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
  advanced: AdvancedChatConfig;
  attachments?: ChatImageAttachment[];
};

const normalizeBaseUrl = (baseUrl: string) => {
  const trimmed = baseUrl.trim().replace(/\/+$/, "");
  return trimmed || "http://localhost:1234/v1";
};

export const useLmStudioChat = () => {
  const [systemPrompt, setSystemPrompt] = useState("");

  const load = useCallback(async (nextSystemPrompt: string) => {
    setSystemPrompt(nextSystemPrompt);
  }, []);

  const streamFromText = (text: string) => {
    return new ReadableStream({
      start(controller: ReadableStreamDefaultController<string>) {
        if (text) {
          controller.enqueue(text);
        }
        controller.close();
      },
    });
  };

  const parseToolArguments = (json: string): Record<string, unknown> => {
    try {
      const parsed = JSON.parse(json);
      return parsed && typeof parsed === "object"
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  };

  const runWebSearch = async (
    query: string,
    advanced: AdvancedChatConfig
  ): Promise<string> => {
    const normalizedQuery = query.trim();
    if (!normalizedQuery) {
      return "Query kosong.";
    }

    try {
      const customBase = advanced.webSearchBaseUrl.trim().replace(/\/+$/, "");
      if (customBase) {
        const url = `${customBase}?q=${encodeURIComponent(normalizedQuery)}`;
        const response = await fetch(url);
        if (!response.ok) {
          return `Web search gagal (${response.status}).`;
        }
        const payload = await response.json().catch(() => null);
        if (!payload) {
          return "Respons web search kosong.";
        }
        if (Array.isArray(payload)) {
          return payload
            .slice(0, 5)
            .map((item, index) => `[${index + 1}] ${JSON.stringify(item)}`)
            .join("\n");
        }
        if (typeof payload === "object" && Array.isArray(payload.results)) {
          return payload.results
            .slice(0, 5)
            .map((item: Record<string, unknown>, index: number) => {
              const title = String(item.title ?? "Tanpa judul");
              const snippet = String(item.snippet ?? "");
              const link = String(item.url ?? "");
              return `[${index + 1}] ${title}\n${snippet}\n${link}`;
            })
            .join("\n\n");
        }
        return JSON.stringify(payload).slice(0, 3000);
      }

      const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(
        normalizedQuery
      )}&format=json&no_html=1&skip_disambig=1`;
      const response = await fetch(ddgUrl);
      if (!response.ok) {
        return `Web search gagal (${response.status}).`;
      }
      const payload = (await response.json().catch(() => null)) as
        | {
            AbstractText?: string;
            AbstractURL?: string;
            RelatedTopics?: Array<{ Text?: string; FirstURL?: string }>;
          }
        | null;
      if (!payload) {
        return "Respons web search kosong.";
      }

      const blocks: string[] = [];
      if (payload.AbstractText) {
        blocks.push(
          `Ringkasan: ${payload.AbstractText}\nSumber: ${payload.AbstractURL ?? "-"}`
        );
      }
      if (Array.isArray(payload.RelatedTopics)) {
        const related = payload.RelatedTopics.slice(0, 5);
        for (const topic of related) {
          if (!topic?.Text) {
            continue;
          }
          blocks.push(`- ${topic.Text} (${topic.FirstURL ?? "-"})`);
        }
      }
      return blocks.length > 0
        ? blocks.join("\n")
        : "Tidak ada hasil web search yang bisa dirangkum.";
    } catch (error) {
      console.error("[Tool] web_search failed", error);
      return "Web search gagal dijalankan. Coba pakai Web Search Base URL (proxy).";
    }
  };

  const runTool = async (
    toolName: string,
    argsText: string,
    advanced: AdvancedChatConfig
  ): Promise<string> => {
    const args = parseToolArguments(argsText);

    if (toolName === "get_time") {
      return JSON.stringify({
        iso: new Date().toISOString(),
        locale: Intl.DateTimeFormat().resolvedOptions().locale,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
    }

    if (toolName === "calculate") {
      const expression = String(args.expression ?? "").trim();
      if (!expression) {
        return "Argumen expression kosong.";
      }
      if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
        return "Ekspresi mengandung karakter yang tidak diizinkan.";
      }
      try {
        const value = Function(`"use strict"; return (${expression});`)();
        return JSON.stringify({ expression, value });
      } catch {
        return "Gagal menghitung expression.";
      }
    }

    if (toolName === "web_search") {
      if (!advanced.webSearchEnabled) {
        return "Web search sedang dinonaktifkan di settings.";
      }
      const query = String(args.query ?? "");
      return await runWebSearch(query, advanced);
    }

    return `Tool "${toolName}" tidak dikenali.`;
  };

  const getChatResponseStream = useCallback(
    async (messageLog: Message[], config: LmStudioConfig) => {
      const model = config.model.trim() || "local-model";
      const baseUrl = normalizeBaseUrl(config.baseUrl);
      const messages = [{ role: "system", content: systemPrompt }, ...messageLog];

      const attachments = config.attachments ?? [];
      const withVision =
        config.advanced.visionEnabled &&
        attachments.length > 0 &&
        messages.length > 0
          ? messages.map((message, index) => {
              const isLastUser =
                message.role === "user" && index === messages.length - 1;
              if (!isLastUser) {
                return message;
              }
              return {
                role: message.role,
                content: [
                  { type: "text", text: message.content },
                  ...attachments.map((image) => ({
                    type: "image_url",
                    image_url: { url: image.dataUrl },
                  })),
                ],
              };
            })
          : messages;

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (config.apiKey.trim()) {
        headers.Authorization = `Bearer ${config.apiKey.trim()}`;
      }

      const toolSpecs = [
        {
          type: "function",
          function: {
            name: "get_time",
            description: "Mendapatkan waktu saat ini dari sistem lokal user.",
            parameters: { type: "object", properties: {}, required: [] },
          },
        },
        {
          type: "function",
          function: {
            name: "calculate",
            description: "Menghitung ekspresi matematika sederhana.",
            parameters: {
              type: "object",
              properties: {
                expression: {
                  type: "string",
                  description: "Ekspresi matematika, contoh: (10+2)*3",
                },
              },
              required: ["expression"],
            },
          },
        },
        {
          type: "function",
          function: {
            name: "web_search",
            description: "Mencari info terbaru dari web.",
            parameters: {
              type: "object",
              properties: {
                query: { type: "string", description: "Kata kunci pencarian." },
              },
              required: ["query"],
            },
          },
        },
      ];

      if (config.advanced.toolCallingEnabled) {
        const firstResponse = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model,
            messages: withVision,
            stream: false,
            temperature: 0.7,
            tools: toolSpecs,
            tool_choice: "auto",
          }),
        });

        if (!firstResponse.ok) {
          const reason = await firstResponse.text();
          throw new Error(
            `LM Studio request failed (${firstResponse.status}): ${reason || "No response body"}`
          );
        }

        const firstPayload = (await firstResponse.json().catch(() => null)) as
          | {
              choices?: Array<{
                message?: {
                  content?: string | null;
                  tool_calls?: Array<{
                    id?: string;
                    type?: string;
                    function?: { name?: string; arguments?: string };
                  }>;
                };
              }>;
            }
          | null;
        const firstMessage = firstPayload?.choices?.[0]?.message;
        const toolCalls = firstMessage?.tool_calls ?? [];

        if (toolCalls.length === 0) {
          return streamFromText(firstMessage?.content ?? "");
        }

        const toolMessages: Array<{ role: "tool"; tool_call_id: string; content: string }> =
          [];
        for (const call of toolCalls) {
          const toolName = call.function?.name ?? "";
          const result = await runTool(
            toolName,
            call.function?.arguments ?? "{}",
            config.advanced
          );
          toolMessages.push({
            role: "tool",
            tool_call_id: call.id ?? `${toolName}-${toolMessages.length}`,
            content: result,
          });
        }

        const secondResponse = await fetch(`${baseUrl}/chat/completions`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            model,
            messages: [
              ...withVision,
              {
                role: "assistant",
                content: firstMessage?.content ?? "",
                tool_calls: toolCalls,
              },
              ...toolMessages,
            ],
            stream: true,
            temperature: 0.7,
          }),
        });

        const secondReader = secondResponse.body?.getReader();
        if (!secondResponse.ok || !secondReader) {
          const reason = await secondResponse.text();
          throw new Error(
            `LM Studio request failed (${secondResponse.status}): ${reason || "No response body"}`
          );
        }

        const secondStream = new ReadableStream({
          async start(controller: ReadableStreamDefaultController<string>) {
            const decoder = new TextDecoder("utf-8");
            let buffer = "";
            let isClosed = false;

            try {
              while (true) {
                const { done, value } = await secondReader.read();
                if (done) {
                  break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split("\n");
                buffer = lines.pop() ?? "";

                for (const rawLine of lines) {
                  const line = rawLine.trim();
                  if (!line || !line.startsWith("data:")) {
                    continue;
                  }

                  const payload = line.slice(5).trim();
                  if (payload === "[DONE]") {
                    if (!isClosed) {
                      controller.close();
                      isClosed = true;
                    }
                    return;
                  }

                  const json = JSON.parse(payload);
                  const content = json.choices?.[0]?.delta?.content;
                  if (content) {
                    controller.enqueue(content);
                  }
                }
              }
            } catch (error) {
              controller.error(error);
            } finally {
              secondReader.releaseLock();
              if (!isClosed) {
                controller.close();
              }
            }
          },
        });

        return secondStream;
      }

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          model,
          messages: withVision,
          stream: true,
          temperature: 0.7,
        }),
      });

      const reader = response.body?.getReader();
      if (!response.ok || !reader) {
        const reason = await response.text();
        throw new Error(
          `LM Studio request failed (${response.status}): ${reason || "No response body"}`
        );
      }

      const stream = new ReadableStream({
        async start(controller: ReadableStreamDefaultController<string>) {
          const decoder = new TextDecoder("utf-8");
          let buffer = "";
          let isClosed = false;

          try {
            while (true) {
              const { done, value } = await reader.read();
              if (done) {
                break;
              }

              buffer += decoder.decode(value, { stream: true });
              const lines = buffer.split("\n");
              buffer = lines.pop() ?? "";

              for (const rawLine of lines) {
                const line = rawLine.trim();
                if (!line || !line.startsWith("data:")) {
                  continue;
                }

                const payload = line.slice(5).trim();
                if (payload === "[DONE]") {
                  if (!isClosed) {
                    controller.close();
                    isClosed = true;
                  }
                  return;
                }

                const json = JSON.parse(payload);
                const content = json.choices?.[0]?.delta?.content;
                if (content) {
                  controller.enqueue(content);
                }
              }
            }
          } catch (error) {
            controller.error(error);
          } finally {
            reader.releaseLock();
            if (!isClosed) {
              controller.close();
            }
          }
        },
      });

      return stream;
    },
    [systemPrompt]
  );

  return { load, getChatResponseStream };
};
