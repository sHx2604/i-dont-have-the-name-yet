import { KokoroTtsTalk } from "../messages/messages";

type WorkerMessage =
  | { status: "device"; device: string }
  | { status: "ready" }
  | { status: "error"; error: string; requestId?: number }
  | { status: "complete"; requestId: number; audio: Blob };

const createKokoroTts = () => {
  const kokoroWorker = new Worker(
    new URL("./kokoroTtsWorker.ts", import.meta.url),
    { type: "module" }
  );

  let loadPromise: Promise<void> | null = null;
  let nextRequestId = 1;
  const pending = new Map<
    number,
    { resolve: (value: ArrayBuffer) => void; reject: (error: Error) => void }
  >();

  const onMessage = (event: MessageEvent<WorkerMessage>) => {
    const data = event.data;
    switch (data.status) {
      case "device":
      case "ready":
        return;
      case "error": {
        if (typeof data.requestId === "number" && pending.has(data.requestId)) {
          pending.get(data.requestId)?.reject(new Error(data.error));
          pending.delete(data.requestId);
        } else {
          console.error(data.error);
        }
        return;
      }
      case "complete": {
        const resolver = pending.get(data.requestId);
        if (!resolver) {
          return;
        }

        data.audio.arrayBuffer().then(resolver.resolve).catch(resolver.reject);
        pending.delete(data.requestId);
        return;
      }
      default:
        return;
    }
  };

  const onError = (event: ErrorEvent) => {
    console.error("Kokoro TTS Worker error:", event);
  };

  kokoroWorker.addEventListener("message", onMessage);
  kokoroWorker.addEventListener("error", onError);

  return {
    load: () => {
      if (loadPromise) {
        return loadPromise;
      }

      loadPromise = new Promise<void>((resolve, reject) => {
        const readyListener = (event: MessageEvent<WorkerMessage>) => {
          const data = event.data;
          if (data.status === "ready") {
            kokoroWorker.removeEventListener("message", readyListener);
            resolve();
            return;
          }
          if (data.status === "error") {
            kokoroWorker.removeEventListener("message", readyListener);
            reject(new Error(data.error));
          }
        };

        kokoroWorker.addEventListener("message", readyListener);
        kokoroWorker.postMessage({ type: "load" });
      });

      return loadPromise;
    },
    generate: async (talk: KokoroTtsTalk): Promise<ArrayBuffer> => {
      await (loadPromise ?? Promise.resolve());

      return new Promise<ArrayBuffer>((resolve, reject) => {
        const requestId = nextRequestId++;
        pending.set(requestId, { resolve, reject });
        kokoroWorker.postMessage({
          type: "generate",
          requestId,
          text: talk.message,
          voice: talk.voiceName,
          speed: 1,
        });
      });
    },
  };
};

export const kokoroTts = createKokoroTts();
