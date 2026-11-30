/// <reference lib="webworker" />
import { MLCEngine, prebuiltAppConfig } from "@mlc-ai/web-llm";

const MODEL = "gemma3-1b-it-q4f16_1-MLC";
const record = prebuiltAppConfig.model_list.find((m) => m.model_id === MODEL)!;
let cacheOnly = true;
const networkFetch = self.fetch.bind(self);
// Even an unexpected library cache miss must not contact the network during questions.
self.fetch = async (input, init) => {
  if (!cacheOnly) return networkFetch(input, init);
  const cached = await caches.match(input);
  if (cached) return cached;
  throw new Error(
    "An AI asset is missing from this browser's cache. Reconnect and prepare Gemma again.",
  );
};
const engine = new MLCEngine({
  appConfig: { model_list: [record] },
  initProgressCallback: (p) => self.postMessage({ progress: p }),
});
let queue = Promise.resolve();
self.onmessage = ({ data }) => {
  queue = queue.then(async () => {
    const { id, action, payload } = data;
    try {
      let result: unknown;
      if (action === "load") {
        cacheOnly = !payload.download;
        await engine.reload(MODEL, {
          context_window_size: 4096,
          temperature: 0,
        });
        cacheOnly = true;
        // Compile/warm generation as well as loading weights. A fresh cache-only worker
        // repeats this before the UI labels the assistant ready.
        const smoke = await engine.chat.completions.create({
          messages: [{ role: "user", content: "Reply with the word Ready." }],
          max_tokens: 8,
          temperature: 0,
        });
        if (!smoke.choices[0]?.message.content?.trim())
          throw new Error("Gemma loaded but produced no text.");
        await engine.resetChat();
        result = true;
      } else if (action === "generate") {
        cacheOnly = true;
        await engine.resetChat();
        const response = await engine.chat.completions.create({
          messages: [{ role: "user", content: payload.prompt }],
          temperature: 0,
          max_tokens: payload.schema ? 100 : 220,
          ...(payload.schema
            ? {
                response_format: {
                  type: "json_object" as const,
                  schema: JSON.stringify(payload.schema),
                },
              }
            : {}),
        });
        if (response.choices[0]?.finish_reason === "length")
          throw new Error(
            "Gemma reached its response limit. Try a shorter question.",
          );
        result = response.choices[0]?.message.content || "";
      } else throw new Error("Unknown AI operation");
      self.postMessage({ id, result });
    } catch (e) {
      cacheOnly = true;
      self.postMessage({
        id,
        error: e instanceof Error ? e.message : String(e),
      });
    }
  });
};
